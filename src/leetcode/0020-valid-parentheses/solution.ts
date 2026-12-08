const PAIR_CHARACTERS = [
	{
		openCharacter: "(",
		closeCharacter: ")",
	},
	{
		openCharacter: "{",
		closeCharacter: "}",
	},
	{
		openCharacter: "[",
		closeCharacter: "]",
	},
];

export function isValid(s: string): boolean {
	const stackElements: Array<string> = [];
	let isValid = true;
	for (let index = 0; index < s.length; index++) {
		const element = s.charAt(index);
		const currentPair = PAIR_CHARACTERS.find(
			(pair) =>
				pair.openCharacter === element || pair.closeCharacter === element,
		);
		const isCloseCharacter = Boolean(currentPair?.closeCharacter === element);

		if (isCloseCharacter) {
			const lastStackElement = stackElements.pop();
			if (currentPair?.openCharacter !== lastStackElement) {
				isValid = false;
				break;
			}
		} else {
			stackElements.push(element);
		}
	}

	return isValid && stackElements.length === 0;
}
