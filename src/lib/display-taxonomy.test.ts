import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import hiddenCategoriesConfig from "../../public/catalog/hidden-categories.json" with { type: "json" };
import { getPublicOverlay, setPublicOverlay } from "./admin/public-overlay.ts";
import { getDisplayCategories, getVisibleCategories, isHiddenCategory } from "./display-taxonomy.ts";

const bundled = (hiddenCategoriesConfig.hiddenCategories as string[] | undefined) || [];

afterEach(() => {
  setPublicOverlay({});
});

test("bundled hidden categories are excluded from storefront category lists", () => {
  assert.ok(bundled.length, "bundled hidden list should not be empty");
  for (const id of bundled) {
    assert.equal(isHiddenCategory(id), true, id);
    assert.equal(getDisplayCategories().some((c) => c.id === id), false, `display ${id}`);
    assert.equal(getVisibleCategories().some((c) => c.id === id), false, `visible ${id}`);
  }
  assert.ok(getVisibleCategories().some((c) => c.id === "filters"));
  assert.equal(getVisibleCategories().some((c) => c.id === "workshop-packs"), false);
  assert.equal(getVisibleCategories().some((c) => c.id === "general"), false);
});

test("a runtime overlay hide removes the category from the same lists used by chips and rails", () => {
  assert.equal(isHiddenCategory("clutch"), false);
  assert.ok(getVisibleCategories().some((c) => c.id === "clutch"));
  assert.ok(getDisplayCategories().some((c) => c.id === "clutch"));

  const prev = getPublicOverlay();
  setPublicOverlay({ ...prev, hiddenCategories: [...bundled, "clutch"] });

  assert.equal(isHiddenCategory("clutch"), true);
  assert.equal(isHiddenCategory("filters"), false);
  assert.equal(getDisplayCategories().some((c) => c.id === "clutch"), false);
  assert.equal(getVisibleCategories().some((c) => c.id === "clutch"), false);
  assert.ok(getVisibleCategories().some((c) => c.id === "filters"));
  for (const id of bundled) {
    assert.equal(isHiddenCategory(id), true, id);
    assert.equal(getVisibleCategories().some((c) => c.id === id), false, id);
  }
});

test("storefront lists follow isHiddenCategory when the overlay replaces the bundled list", () => {
  setPublicOverlay({ hiddenCategories: ["lights", "small-engine"] });
  assert.equal(isHiddenCategory("lights"), true);
  assert.equal(isHiddenCategory("brakes"), false);
  assert.equal(getVisibleCategories().some((c) => c.id === "lights"), false);
  assert.ok(getVisibleCategories().some((c) => c.id === "brakes"));
});
