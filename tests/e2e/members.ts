import { readMember } from "../../scripts/hosted-settings.mjs";

function member(which: "a" | "b") {
  const target = process.env.APP_TARGET ?? "local";
  if (target !== "local" && target !== "staging")
    throw Error("Choose local or staging for journey tests.");
  return readMember(target, which);
}

export const memberA = () => member("a");
export const memberB = () => member("b");
