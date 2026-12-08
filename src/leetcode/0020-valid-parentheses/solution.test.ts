import { describe, expect, test } from "bun:test";
import { isValid } from "./solution";

describe("Valid Parentheses", () => {
	test("single unclosed bracket is invalid", () => {
		expect(isValid("[")).toBe(false);
	});

	test("single matching pair is valid", () => {
		expect(isValid("()")).toBe(true);
	});

	test("consecutive pairs of different types are valid", () => {
		expect(isValid("()[]{}")).toBe(true);
	});

	test("mismatched bracket types are invalid", () => {
		expect(isValid("(]")).toBe(false);
	});

	test("properly nested pairs are valid", () => {
		expect(isValid("([])")).toBe(true);
	});

	test("interleaved pairs closed in the wrong order are invalid", () => {
		expect(isValid("([)]")).toBe(false);
	});
});
