import assert from "node:assert/strict";
import { test } from "node:test";
import { addressGreeting, addressSuffix, gendered, youPronoun } from "../src/index.js";

test("gendered picks the form for the gender", () => {
  const forms = { male: "أنت", female: "أنتِ" };
  assert.equal(gendered("male", forms), "أنت");
  assert.equal(gendered("female", forms), "أنتِ");
  assert.equal(gendered("neutral", forms), "أنت");
  assert.equal(gendered(undefined, forms), "أنت");
});

test("gendered prefers the neutral form when there is one", () => {
  const forms = { male: "ذكر", female: "أنثى", neutral: "محايد" };
  assert.equal(gendered("neutral", forms), "محايد");
  assert.equal(gendered(undefined, forms), "محايد");
});

test("address helpers follow the gender", () => {
  assert.equal(addressSuffix("male"), "بك");
  assert.equal(addressSuffix("female"), "بكِ");
  assert.equal(addressSuffix("neutral"), "بك");
  assert.equal(youPronoun("female"), "أنتِ");
  assert.equal(youPronoun("male"), "أنت");
});

test("addressGreeting puts the name after the greeting", () => {
  assert.equal(addressGreeting("مريم", "female"), "أهلاً بكِ يا مريم");
  assert.equal(addressGreeting("معتز", "male"), "أهلاً بك يا معتز");
  assert.equal(addressGreeting(undefined, "female"), "أهلاً بكِ");
  assert.equal(addressGreeting("  ", "male"), "أهلاً بك");
});
