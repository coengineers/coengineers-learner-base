import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

export function signedStripeEvent(
  event: object,
  timestamp = Math.floor(Date.now() / 1000),
) {
  const secret = parseEnv(
    readFileSync(".dev.vars", "utf8"),
  ).STRIPE_WEBHOOK_SECRET;
  if (!secret?.startsWith("whsec_"))
    throw Error("Run the local Stripe listener to save the signing secret.");
  const body = JSON.stringify(event);
  const signature = createHmac("sha256", secret)
    .update(timestamp + "." + body)
    .digest("hex");
  return {
    data: body,
    headers: {
      "Content-Type": "application/json",
      "Stripe-Signature": "t=" + timestamp + ",v1=" + signature,
    },
  };
}
