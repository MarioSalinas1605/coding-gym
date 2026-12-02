import {
	AbusiveClientError,
	ConnectionError,
	NotAvailable,
	Untranslatable,
} from "./errors";

export type Translation = { translation: string; quality: number };
export type TranslatableValues = Record<string, Array<null | Translation>>;
export type RequestCallback = (err?: Error) => void;

const mutex = { current: false };

export class ExternalApi {
	values: TranslatableValues;

	constructor(values: Readonly<TranslatableValues> = {}) {
		this.values = JSON.parse(JSON.stringify(values));
	}

	/**
	 * Register a word for translation
	 */
	register(value: string, translation: null): this;
	register(value: string, translation: string, quality: number): this;
	register(value: string, translation: string | null, quality?: number): this {
		const entries = this.values[value] ?? [];
		this.values[value] = entries;

		// The overloads guarantee a quality whenever there is a translation
		entries.push(
			translation ? { translation, quality: quality as number } : null,
		);
		return this;
	}

	fetch(text: string): Promise<Translation> {
		if (typeof text !== "string") {
			throw new BadRequest(
				`Expected text when calling fetch(text), actual ${typeof text}.`,
			);
		}

		// Check if client is banned
		if (mutex.current) {
			return rejectWithRandomDelay(new AbusiveClientError());
		}

		const entries = this.values[text];

		if (entries?.[0]) {
			return resolveWithRandomDelay(entries[0]);
		}

		if (entries) {
			return rejectWithRandomDelay(new NotAvailable(text));
		}

		return rejectWithRandomDelay(new Untranslatable());
	}

	request(text: string, callback: RequestCallback): void {
		if (typeof text !== "string") {
			throw new BadRequest(
				`Expected string text when calling request(text, callback), actual ${typeof text}.`,
			);
		}

		if (typeof callback !== "function") {
			throw new BadRequest(
				`Expected callback function when calling request(text, callback), actual ${typeof callback}.`,
			);
		}

		const entries = this.values[text];

		if (entries?.[0]) {
			mutex.current = true;
			callback(new AbusiveClientError());
			return;
		}

		if (entries) {
			setTimeout(() => {
				entries.shift();

				// If it's now available, yay, otherwise, nay
				callback(entries[0] ? undefined : makeRandomError());
			}, 1);
			return;
		}

		callback(new Untranslatable());
	}
}

function resolveWithRandomDelay<T>(value: T): Promise<T> {
	const timeout = Math.random() * 100;
	return new Promise((resolve) => {
		setTimeout(() => resolve(value), timeout);
	});
}

function rejectWithRandomDelay(reason: Error): Promise<never> {
	const timeout = Math.random() * 100;
	return new Promise((_, reject) => {
		setTimeout(() => reject(reason), timeout);
	});
}

function makeRandomError(): ConnectionError {
	return new ConnectionError(`Error code ${Math.ceil(Math.random() * 10000)}`);
}

class BadRequest extends Error {}
