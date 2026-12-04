import assert from "node:assert/strict";
import { isHiddenCategory, isHiddenProduct, displayCategories } from "../src/lib/display-taxonomy.ts";

export { isHiddenCategory, isHiddenProduct, displayCategories };

const REDIRECTS = [301, 302, 303, 307, 308];

export function isRedirectStatus(status) {
  return REDIRECTS.includes(status);
}

export function pickVisibleCategory(preferred = ["filters", "shocks", "spark-plugs", "fluids"]) {
  const id = preferred.find((c) => !isHiddenCategory(c)) || displayCategories[0]?.id;
  assert.ok(id && !isHiddenCategory(id), "need a visible category for the storefront check");
  return id;
}

export function categoryFromPath(path) {
  return new URL(path, "http://local.invalid").searchParams.get("category") || undefined;
}

export function skuFromPath(path) {
  const m = String(path).match(/^\/product\/([^/?#]+)/);
  return m?.[1];
}

export async function fetchManual(app, path, origin = "http://local.invalid") {
  return app.fetch(new Request(new URL(path, origin), { redirect: "manual" }));
}

export async function assertHiddenCategoryRedirect(app, path, origin = "http://local.invalid") {
  const r = await fetchManual(app, path, origin);
  assert.ok(isRedirectStatus(r.status), `${path} hidden category should redirect, got ${r.status}`);
  console.log("SKIP hidden category", path, r.status);
  return r;
}

export async function assertHiddenProductNotFound(app, sku, origin = "http://local.invalid") {
  const path = String(sku).startsWith("/product/") ? sku : "/product/" + sku;
  const r = await fetchManual(app, path, origin);
  assert.equal(r.status, 404, path);
  console.log("SKIP hidden product", path, r.status);
  return r;
}
