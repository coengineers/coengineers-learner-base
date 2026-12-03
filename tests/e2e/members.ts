import { readFileSync } from "node:fs";

type Member = { email: string; password: string };

function member(which: "a" | "b"): Member {
  const target = process.env.APP_TARGET ?? "local";
  if (target === "staging") {
    return JSON.parse(
      readFileSync(".local/hosted-staging-members.json", "utf8"),
    )[which];
  }
  if (target !== "local")
    throw Error("Choose local or staging for journey tests.");
  const name = which === "a" ? "reviewer" : "member-b";
  return JSON.parse(readFileSync(".local/" + name + ".json", "utf8"));
}

export const memberA = () => member("a");
export const memberB = () => member("b");
