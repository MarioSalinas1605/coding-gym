import { describe, expect, test } from "bun:test";
import { romanToInt } from "./solution";

describe("Roman to Integer", () => {
	test("Only I's", () => {
		const roman = "III";
		expect(romanToInt(roman)).toBe(3);
	});
	test("Converting elements without substraction", () => {
		const roman = "LVIII";
		expect(romanToInt(roman)).toBe(58);
	});
	test("Converting elements with 1 substraction", () => {
		const roman = "IV";
		expect(romanToInt(roman)).toBe(4);
	});
	test("Converting elements with many substraction", () => {
		const roman = "MCMXCIV";
		expect(romanToInt(roman)).toBe(1994);
	});
});
