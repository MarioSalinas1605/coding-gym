type RomanNumber = "I" | "V" | "X" | "L" | "C" | "D" | "M";

const ROMAN_TO_INTEGER: Record<RomanNumber, number> = {
	I: 1,
	V: 5,
	X: 10,
	L: 50,
	C: 100,
	D: 500,
	M: 1000,
};

export function romanToInt(s: string): number {
	let total = 0;
	for (let i = 0; i < s.length; i++) {
		const current = ROMAN_TO_INTEGER[s.charAt(i) as RomanNumber] ?? 0;
		const next = ROMAN_TO_INTEGER[s.charAt(i + 1) as RomanNumber] ?? 0;
		total += current < next ? -current : current;
	}
	return total;
}
