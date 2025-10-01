import { Step } from "./types";


export const steps: Step[] = [
  {
    title: "Open StringProject URL and login manually",
    kind: "script",
    command: { cmd: "pnpm", args: ["tsx", "src/playwrightOpen.ts", "https://eu.phrase.com/"] },
  },
  {
    title: "检查基础环境",
    kind: "manual",
    instructions: [
      "确认已安装 Node.js 与 pnpm",
      "准备好后续环节所需的文档与账号",
    ],
  },
  {
    title: "示例脚本：打印 Hello",
    kind: "script",
    command: { cmd: "echo", args: ["Hello, Flow!"] },
  },
];