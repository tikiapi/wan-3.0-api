// Get the result without asking for it: a small server that receives TikiAPI webhooks and checks their signature.
//
// 1. Save your public https address at https://tikiapi.com/dashboard/webhooks and copy the signing secret.
// 2. TIKIAPI_WEBHOOK_SECRET=... node webhook.mjs

import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

/** X-TikiAPI-Signature is `t=<unix time>,v1=<HMAC-SHA256 of "<t>.<raw body>">`. Older than 5 minutes is refused. */
export function isSigned(secret, header, body, now = Date.now() / 1000) {
  const { t, v1 } = Object.fromEntries((header ?? "").split(",").map((part) => part.split("=")));
  if (!/^\d+$/.test(t ?? "") || Math.abs(now - Number(t)) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.`).update(body).digest("hex"));
  const sent = Buffer.from(v1 ?? "");
  return sent.length === expected.length && timingSafeEqual(sent, expected);
}

const server = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks);
  if (request.method !== "POST" || !isSigned(process.env.TIKIAPI_WEBHOOK_SECRET, request.headers["x-tikiapi-signature"], body)) {
    response.writeHead(400).end();
    return;
  }
  // Answer first, work later: a slow answer counts as a failed delivery and is sent again.
  response.writeHead(200).end();
  const { type, data: order } = JSON.parse(body);
  if (type === "generation.succeeded") console.log("Ready:", order.outputs[0].url);
  if (type === "generation.failed") console.log("Failed, nothing charged:", order.error.code);
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) server.listen(process.env.PORT ?? 8000);
