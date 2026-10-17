import { saveInquiry } from "./store.js";
import { assessStored, contractSurface, createAsset, getAsset, listAssets, recordRepayment, tokenizeAsset, verifyAsset } from "./ledger.js";

export async function dispatch(method, url, body = {}) {
  const path = url.split("?")[0];

  if (method === "POST" && path === "/api/contact") {
    return { body: saveInquiry(body) };
  }

  if (method === "GET" && path === "/api/contracts") {
    return { body: contractSurface() };
  }

  if (method === "GET" && path === "/api/assets") {
    return { body: { assets: listAssets() } };
  }

  if (method === "POST" && path === "/api/assets") {
    return { status: 201, body: createAsset(body) };
  }

  const match = path.match(/^\/api\/assets\/([a-z0-9_]+)(?:\/(verify|assess|tokenize|repay))?$/);
  if (!match) {
    const error = new Error("Not found.");
    error.status = 404;
    throw error;
  }

  const [, id, action] = match;
  if (method === "GET" && !action) return { body: getAsset(id) };
  if (method !== "POST") {
    const error = new Error("Not found.");
    error.status = 404;
    throw error;
  }
  if (action === "verify") return { body: verifyAsset(id) };
  if (action === "assess") return { body: assessStored(id) };
  if (action === "tokenize") return { body: tokenizeAsset(id) };
  if (action === "repay") return { body: recordRepayment(id, body) };

  const error = new Error("Not found.");
  error.status = 404;
  throw error;
}
