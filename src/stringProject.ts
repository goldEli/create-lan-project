export interface StringProjectInit {
  name: string;
  account: string;
  password: string;
  accessUrl: string;
}

export class StringProject {
  private readonly name: string;
  private readonly account: string;
  private readonly password: string;
  private readonly accessUrl: URL;

  constructor(init: StringProjectInit) {
    if (!init.name || !init.name.trim()) {
      throw new Error("name is required");
    }
    if (!init.account || !init.account.trim()) {
      throw new Error("account is required");
    }
    if (!init.password) {
      throw new Error("password is required");
    }
    try {
      this.accessUrl = new URL(init.accessUrl);
    } catch (e) {
      throw new Error(`invalid accessUrl: ${init.accessUrl}`);
    }
    this.name = init.name.trim();
    this.account = init.account.trim();
    this.password = init.password;
  }

  getName(): string {
    return this.name;
  }

  getAccount(): string {
    return this.account;
  }

  getAccessUrl(): URL {
    return this.accessUrl;
  }

  getMaskedPassword(maskChar: string = "*"): string {
    return maskChar.repeat(Math.max(4, this.password.length));
  }

  toJSON(opts: { includeSensitive?: boolean } = {}): Record<string, unknown> {
    const includeSensitive = Boolean(opts.includeSensitive);
    return {
      name: this.name,
      account: this.account,
      accessUrl: this.accessUrl.toString(),
      password: includeSensitive ? this.password : this.getMaskedPassword(),
    };
  }

  withUpdatedCredentials(account: string, password: string): StringProject {
    return new StringProject({
      name: this.name,
      account,
      password,
      accessUrl: this.accessUrl.toString(),
    });
  }

  withAccessUrl(accessUrl: string): StringProject {
    return new StringProject({
      name: this.name,
      account: this.account,
      password: this.password,
      accessUrl,
    });
  }

  static fromEnv(prefix: string = "STRING_PROJECT"): StringProject {
    const name = process.env[`${prefix}_NAME`] ?? "";
    const account = process.env[`${prefix}_ACCOUNT`] ?? "";
    const password = process.env[`${prefix}_PASSWORD`] ?? "";
    const accessUrl = process.env[`${prefix}_ACCESS_URL`] ?? "";
    return new StringProject({ name, account, password, accessUrl });
  }
}