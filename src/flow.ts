import { spawn } from "child_process";
import dotenv from "dotenv";
import prompts from "prompts";
import chalk from "chalk";
import { Step, ScriptCommand } from "./types";
import { steps } from "./steps";

async function confirm(message: string): Promise<boolean> {
  const { proceed } = await prompts({
    type: "toggle",
    name: "proceed",
    message: `${message}`,
    initial: true,
    active: "继续",
    inactive: "退出",
  });
  return Boolean(proceed);
}

async function runScriptCommand(command: ScriptCommand): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn(command.cmd, command.args ?? [], {
      cwd: command.cwd ?? process.cwd(),
      stdio: "inherit",
      shell: process.platform === "win32" ? true : false,
    });
    child.on("close", (code) => resolve(code ?? 0));
  });
}

async function runStep(step: Step): Promise<boolean> {
  console.log(`\n${chalk.bgBlue.white(" 开始环节 ")} ${chalk.bold(step.title)} ${chalk.gray(`(${step.kind})`)}`);
  if (step.kind === "manual") {
    if (step.instructions && step.instructions.length > 0) {
      console.log(chalk.cyan("请按以下说明进行手动操作："));
      for (const line of step.instructions) {
        console.log(chalk.white(`- ${line}`));
      }
    } else {
      console.log(chalk.cyan("该环节为手动操作，请完成后继续。"));
    }
  } else if (step.kind === "script") {
    if (!step.command) {
      console.error(chalk.red("未提供脚本命令，跳过该脚本环节。"));
    } else {
      const code = await runScriptCommand(step.command);
      if (code !== 0) {
        console.error(chalk.red(`脚本执行失败，退出码：${code}`));
        return false;
      }
    }
  }

  const ok = await confirm("已完成该环节吗？");
  if (!ok) {
    console.log(chalk.yellow("用户选择退出流程。"));
    return false;
  }
  console.log(chalk.green(`环节完成：${step.title}`));
  return true;
}

async function main() {
  // Load environment variables from .env if present
  dotenv.config();
  console.log(chalk.magenta("流程开始：每个环节结束后需要手动确认继续\n"));


  for (const step of steps) {
    const ok = await runStep(step);
    if (!ok) {
      console.log(chalk.yellow("流程被中止。"));
      process.exitCode = 1;
      return;
    }
  }

  console.log(chalk.green("\n流程全部完成！"));
}

main().catch((err) => {
  console.error(chalk.red("流程运行出错："), err);
  process.exitCode = 1;
});