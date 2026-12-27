import test from "node:test";
import assert from "node:assert/strict";
import { indianMobileDigits, normalizePhone } from "../src/utils/phone.js";

test("accepts a ten-digit Indian mobile number", () => {
  assert.equal(indianMobileDigits("9876543210"), "9876543210");
  assert.equal(normalizePhone("9876543210"), "919876543210");
});

test("normalizes common country-code and leading-zero formats", () => {
  assert.equal(indianMobileDigits("+91 98765 43210"), "9876543210");
  assert.equal(indianMobileDigits("09876543210"), "9876543210");
  assert.equal(normalizePhone("+91-98765-43210"), "919876543210");
});

test("rejects incomplete and overlong numbers", () => {
  assert.equal(indianMobileDigits("987654321"), "");
  assert.equal(indianMobileDigits("1234567890123"), "");
  assert.equal(normalizePhone(""), "");
});
