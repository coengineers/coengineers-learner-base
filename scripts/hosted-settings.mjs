import { readFileSync } from "node:fs";

export function hostedSettings() {
  try {
    return JSON.parse(readFileSync("hosted.json", "utf8"));
  } catch {
    throw Error("Could not read hosted.json. Check the file and try again.");
  }
}

export function httpsAddress(value) {
  const url = typeof value === "string" && URL.parse(value);
  if (
    !url ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.href !== url.origin + "/" ||
    !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*$/i.test(
      url.hostname,
    ) ||
    /\.(?:localhost|local|internal)$/i.test(url.hostname)
  ) {
    throw Error("Use a hosted HTTPS address with no page path.");
  }
  return url.origin;
}

export function stagingAddress() {
  return httpsAddress(hostedSettings().staging?.address);
}

export function readMember(target, which) {
  const read = (file) => JSON.parse(readFileSync(".local/" + file, "utf8"));
  try {
    const member =
      target === "staging"
        ? read("hosted-staging-members.json")[which]
        : read(which === "a" ? "reviewer.json" : "member-b.json");
    if (
      !member?.email?.endsWith?.("@example.test") ||
      typeof member.password !== "string" ||
      member.password.length < 12
    )
      throw Error();
    return member;
  } catch {
    throw Error(
      target === "staging"
        ? "Prepare both staging members with the hosted members step."
        : "Start the app to prepare both local members.",
    );
  }
}

export function readMembers(target) {
  const a = readMember(target, "a");
  const b = readMember(target, "b");
  if (a.email === b.email) throw Error("Use two separate practice accounts.");
  return { a, b };
}
