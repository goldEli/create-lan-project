# 流程脚本框架（TypeScript + pnpm）

该脚本用于编排一系列环节，环节可以是脚本执行或手动操作。每个环节结束都需要人工确认后才会进入下一步。

## 快速开始

- 开发运行：`pnpm dev`
- 构建：`pnpm build`
- 生产运行：`pnpm start:prod`

## 自定义环节

编辑 `src/flow.ts` 中的 `steps` 数组，新增或调整环节：

- 脚本环节：
  ```ts
  { id: "example", title: "执行示例脚本", kind: "script", command: { cmd: "echo", args: ["Hello"] } }
  ```
- 手动环节：
  ```ts
  { id: "manual-1", title: "手动检查配置", kind: "manual", instructions: ["打开控制台", "核对环境变量"] }
  ```

所有环节结束后，脚本会提示进行手动确认（输入 `y` 继续，`n` 退出）。

## 结构说明

- `Step` 接口定义了环节的基本结构，支持 `script` 与 `manual` 两种类型。
- `runStep` 会在环节结束后统一请求人工确认。
- 脚本执行使用 Node 的 `child_process.spawn`，继承标准输入输出，适合串行可观察的任务。

## 后续扩展建议

- 从外部 `json/yaml` 加载环节定义。
- 增加并行/条件环节、失败重试策略。
- 美化交互（颜色、进度、记录日志）。
 
## 环境变量（StringProject）

- 复制 `.env.example` 为 `.env` 并填写真实值：
  - `STRING_PROJECT_NAME`
  - `STRING_PROJECT_ACCOUNT`
  - `STRING_PROJECT_PASSWORD`
  - `STRING_PROJECT_ACCESS_URL`
- 运行时会自动加载 `.env`（通过 `dotenv`），系统环境变量可覆盖同名值。