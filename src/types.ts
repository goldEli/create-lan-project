export type StepKind = "script" | "manual";

export interface ScriptCommand {
  cmd: string;
  args?: string[];
  cwd?: string;
}

export interface Step {
  title: string;
  kind: StepKind;
  instructions?: string[]; // for manual steps
  command?: ScriptCommand; // for script steps
}