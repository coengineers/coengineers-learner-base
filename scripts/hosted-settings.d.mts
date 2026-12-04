export function stagingAddress(): string;
export function readMember(
  target: "local" | "staging",
  which: "a" | "b",
): { email: string; password: string };
