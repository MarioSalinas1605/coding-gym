const PAIR_CHARACTERS: Record<string, string> = {
	"(": ")",
	"[": "]",
	"{": "}",
};

export function isValid(s: string): boolean {
	if (s.length % 2 !== 0) return false;

	const expectedElements: Array<string> = [];
	for (let index = 0; index < s.length; index++) {
		const element = s.charAt(index);
		const closingCharacter = PAIR_CHARACTERS[element];
		const isElementOpenCharacter = closingCharacter !== undefined;

		if (isElementOpenCharacter) {
			expectedElements.push(closingCharacter);
			if (expectedElements.length > s.length - index - 1) {
				return false;
			}
		} else {
			const expectedCharacter = expectedElements.pop();
			if (expectedCharacter !== element) {
				return false;
			}
		}
	}

	return expectedElements.length === 0;
}
