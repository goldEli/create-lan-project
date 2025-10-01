import { chromium, Browser, BrowserContext, Page } from "playwright";
import fs from "fs";
import path from "path";

export interface BrowserManagerOptions {
  authFilePath?: string; // 登录状态保存路径
  headless?: boolean;
}

export class BrowserManager {
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;
  private readonly authFilePath: string;
  private readonly headless: boolean;

  constructor(opts: BrowserManagerOptions = {}) {
    this.authFilePath = opts.authFilePath ?? path.resolve(process.cwd(), "auth.json");
    this.headless = opts.headless ?? false;
  }

  async init(): Promise<void> {
    const storageState = await this.loadAuthState();
    this.browser = await chromium.launch({ headless: this.headless });
    this.context = await this.browser.newContext(storageState ? { storageState } : {});
    this.page = await this.context.newPage();
  }

  async goto(url: string): Promise<void> {
    if (!this.page) throw new Error("BrowserManager is not initialized");
    await this.page.goto(url);
    await this.page.waitForLoadState("networkidle");
  }

  getPage(): Page {
    if (!this.page) throw new Error("BrowserManager is not initialized");
    return this.page;
  }

  async saveAuthState(): Promise<void> {
    if (!this.context) throw new Error("BrowserManager is not initialized");
    const state = await this.context.storageState();
    await fs.promises.writeFile(this.authFilePath, JSON.stringify(state, null, 2), "utf-8");
  }

  async loadAuthState(): Promise<string | undefined> {
    try {
      const data = await fs.promises.readFile(this.authFilePath, "utf-8");
      // 返回文件路径给 Playwright newContext({ storageState: path }) 亦可；这里直接返回 JSON 内容
      return JSON.parse(data);
    } catch {
      return undefined;
    }
  }

  async close(): Promise<void> {
    await this.browser?.close();
    this.browser = undefined;
    this.context = undefined;
    this.page = undefined;
  }
}