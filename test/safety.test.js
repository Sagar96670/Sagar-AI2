import test from "node:test";
import assert from "node:assert/strict";
import { isNegatedCallPhrase } from "../src/services/safety.js";

test("blocks English negated call instructions", () => {
  for (const phrase of ["don't call", "do not call me", "call mat lagao", "call nahi karna", "never dial this number"]) {
    assert.equal(isNegatedCallPhrase(phrase), true, phrase);
  }
});

test("blocks Hindi negated call instructions", () => {
  for (const phrase of ["कॉल मत लगाओ", "मुझे फोन नहीं करना", "फोन ना करो"]) {
    assert.equal(isNegatedCallPhrase(phrase), true, phrase);
  }
});

test("does not treat a positive call request as negated", () => {
  for (const phrase of ["please call my friend", "call this number", "फोन लगाओ"]) {
    assert.equal(isNegatedCallPhrase(phrase), false, phrase);
  }
});
