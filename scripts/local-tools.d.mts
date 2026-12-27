type Command = [file: string, ...args: string[]];
type Announce = (message: string) => void;

export function commandOutput(
  command: Command,
  ...args: string[]
): string | null;
export function pnpmCommand(announce?: Announce): Command;
export function supabaseCommand(announce?: Announce): Command;
export function portProblem(
  port: number,
  code?: string,
  platform?: NodeJS.Platform,
): string;
