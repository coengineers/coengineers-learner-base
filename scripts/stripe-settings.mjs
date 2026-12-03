import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const stripeEvents = [
  "checkout.session.completed",
  "invoice.paid",
  "customer.subscription.deleted",
  "checkout.session.expired",
  "charge.refunded",
];

export const stripeId = (value, prefix) =>
  typeof value === "string" &&
  value.startsWith(prefix) &&
  /^[a-zA-Z0-9_]+$/.test(value);

export function readPayment() {
  let payment;
  try {
    payment = JSON.parse(readFileSync("payments.json", "utf8"));
  } catch {
    throw Error("Could not read the price in payments.json.");
  }
  if (
    typeof payment?.name !== "string" ||
    !payment.name.trim() ||
    payment.name.length > 200 ||
    !Number.isSafeInteger(payment.amount) ||
    payment.amount < 1 ||
    payment.amount > 99_999_999 ||
    !/^[a-z]{3}$/.test(payment.currency) ||
    !["month", "year", null].includes(payment.interval)
  )
    throw Error(
      "Check the name, amount, currency and payment interval in payments.json.",
    );
  const zeroDecimal =
    /^(bif|clp|djf|gnf|jpy|kmf|krw|mga|pyg|rwf|ugx|vnd|vuv|xaf|xof|xpf)$/.test(
      payment.currency,
    );
  const label = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: payment.currency,
    minimumFractionDigits: zeroDecimal ? 0 : 2,
    maximumFractionDigits: zeroDecimal ? 0 : 2,
  }).format(payment.amount / (zeroDecimal ? 1 : 100));
  const period = payment.interval ? " a " + payment.interval : " once";
  return { ...payment, label: label + period };
}

export function stripeRequest(key) {
  return async (path, form, { idempotencyKey, allowMissing } = {}) => {
    try {
      const response = await fetch("https://api.stripe.com/v1/" + path, {
        method: form ? "POST" : "GET",
        body: form ? new URLSearchParams(form) : undefined,
        headers: {
          Authorization: "Bearer " + key,
          ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
        },
        redirect: "error",
        signal: AbortSignal.timeout(20_000),
      });
      if (allowMissing && response.status === 404) return null;
      if (response.ok) return await response.json();
    } catch {
      // Keep Stripe's reply out of the terminal.
    }
    throw Error(
      "Stripe could not finish this step. Check the key and the Stripe account.",
    );
  };
}

export async function stripePrice(request, payment, appName) {
  const { name, amount, currency, interval } = payment;
  const digest = (fields) =>
    createHash("sha256")
      .update(JSON.stringify(fields))
      .digest("hex")
      .slice(0, 32);
  const product = "app_" + digest([appName, name]);
  const lookup = "app_" + digest([product, amount, currency, interval]);
  const found = await request("prices?active=true&lookup_keys%5B%5D=" + lookup);
  const existing = found.data?.[0];
  if (existing) {
    if (
      !stripeId(existing.id, "price_") ||
      existing.unit_amount !== amount ||
      existing.currency !== currency ||
      (existing.recurring?.interval ?? null) !== interval
    ) {
      throw Error(
        "Stripe already has a price with these details that could not be used.",
      );
    }
    return existing.id;
  }
  if (
    !(await request("products/" + product, undefined, { allowMissing: true }))
  ) {
    await request(
      "products",
      { name, id: product },
      { idempotencyKey: product },
    );
  }
  const created = await request(
    "prices",
    {
      product,
      unit_amount: String(amount),
      currency,
      lookup_key: lookup,
      ...(interval ? { "recurring[interval]": interval } : {}),
    },
    { idempotencyKey: lookup },
  );
  if (!stripeId(created.id, "price_"))
    throw Error("Stripe did not return a price.");
  return created.id;
}
