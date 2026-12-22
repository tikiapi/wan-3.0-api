// A tiny TikiAPI client: price an order, place it, wait for the result, save the file.
// Everything the examples need, in one file you can copy into your project. Node 18 or newer, no dependencies.

import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const API = process.env.TIKIAPI_BASE ?? "https://api.tikiapi.com/v1";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** An error answer of the API: `code` is the one to act on, `retryable` says whether trying again can help. */
export class TikiError extends Error {
  constructor({ code, message, retryable = false }) {
    super(`${code}: ${message}`);
    this.code = code;
    this.retryable = retryable;
  }
}

/** One request to the API; `body` is an object (sent as JSON) or a form with a file. */
export async function call(method, path, body, headers = {}) {
  const key = process.env.TIKIAPI_KEY;
  if (!key) {
    console.error("Set TIKIAPI_KEY first. Create one at https://tikiapi.com/dashboard/keys (a tk_test_ key is free).");
    process.exit(1);
  }
  const form = body instanceof FormData;
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, ...(body && !form && { "Content-Type": "application/json" }), ...headers },
    body: form ? body : body && JSON.stringify(body),
  });
  const json = response.headers.get("content-type")?.includes("json");
  const answer = await (json ? response.json() : response.text()).catch(() => null);
  if (!response.ok) throw new TikiError(answer?.error ?? { code: String(response.status), message: response.statusText });
  return answer;
}

/** What the order would cost, in US dollars. Nothing is made and nothing is charged. */
export const estimate = async (order) => (await call("POST", "/generations/estimate", order)).price;

async function place(path, body) {
  // The same Idempotency-Key never makes, or charges for, a second order: safe to repeat after a lost connection.
  const headers = { "Idempotency-Key": randomUUID() };
  for (let attempt = 1; ; attempt++) {
    try {
      return await call("POST", path, body, headers);
    } catch (error) {
      if (error instanceof TikiError || attempt === 3) throw error;
      await sleep(2000);
    }
  }
}

/** Ask every few seconds until the order is finished. With webhooks you don't need this: see webhook.mjs. */
export async function wait(generation) {
  while (generation.status === "queued" || generation.status === "running") {
    await sleep(3000);
    generation = await call("GET", `/generations/${generation.id}`);
  }
  if (generation.status !== "succeeded") throw new TikiError(generation.error ?? { code: generation.status, message: "The order was not finished." });
  return generation;
}

/** Place the order and wait until it is ready. Returns the finished generation. */
export const generate = async (order) => wait(await place("/generations", order));

/** Place up to 100 orders in one call. Returns one item per order, in the order sent: a generation or an error. */
export const batch = async (orders) => (await place("/generations/batch", { orders })).data;

/** Save a result next to where you run the script. Links are temporary: keep the file, not the link. */
export async function download(url, path) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The file answered ${response.status}`);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(path));
  return path;
}

/** Download everything the order made (a music order gives two songs). Returns the files' names. */
export async function save(generation, name) {
  const kinds = { jpeg: "jpg", mpeg: "mp3" };
  const names = [];
  for (const [i, output] of generation.outputs.entries()) {
    const kind = output.content_type.split("/").at(-1);
    names.push(await download(output.url, `${name}${i ? `-${i + 1}` : ""}.${kinds[kind] ?? kind}`));
  }
  return names.join(", ");
}

/** What every example does: show the price, place the order, save the result. */
export async function make(name, order) {
  try {
    console.log(`${order.model}: this order costs $${await estimate(order)}`);
    const generation = await generate(order);
    console.log(`Saved ${await save(generation, name)} (charged $${generation.charged})`);
  } catch (error) {
    if (!(error instanceof TikiError)) throw error;
    console.error(`Not made. ${error.message}`);
    process.exitCode = 1;
  }
}
