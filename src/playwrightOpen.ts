import prompts from "prompts";
import path from "path";
import { BrowserManager } from "./browserManager";

export async function openAndWait(url: string): Promise<void> {
  const manager = new BrowserManager({
    authFilePath: path.resolve(process.cwd(), "auth.json"),
    headless: false,
  });
  await manager.init();
  await manager.goto(url);

  const { proceed } = await prompts({
    type: "toggle",
    name: "proceed",
    message: `窗口已打开：${url}。完成登录后继续？`,
    initial: true,
    active: "继续",
    inactive: "退出",
  });

  if (!proceed) {
    await manager.close();
    throw new Error("用户取消继续");
  }

  // 保存当前登录状态到 auth.json
  await manager.saveAuthState();
  await manager.close();
}

if (require.main === module) {
  const targetUrl = process.argv[2] ?? "https://example.com";
  openAndWait(targetUrl)
    .catch((err) => {
      console.error("Playwright open failed:", err);
      process.exit(1);
    });
}