import type { ExternalApi } from "./api";

export class TranslationService {
	readonly api: ExternalApi;

	/**
	 * Creates a new service
	 * @param api the original api
	 */
	constructor(api: ExternalApi) {
		this.api = api;
	}

	/**
	 * Attempts to retrieve the translation for the given text.
	 *
	 * - Returns whichever translation can be retrieved, regardless the quality
	 * - Forwards any error from the translation api
	 */
	async free(text: string): Promise<string> {
		const { translation } = await this.api.fetch(text);
		return translation;
	}

	/**
	 * Batch translates the given texts using the free service.
	 *
	 * - Resolves all the translations (in the same order), if they all succeed
	 * - Rejects with the first error that is encountered
	 * - Rejects with a BatchIsEmpty error if no texts are given
	 */
	async batch(texts: string[]): Promise<string[]> {
		if (texts.length === 0) {
			throw new BatchIsEmpty();
		}
		const requests = texts.map((text) => this.api.fetch(text));
		const translationResults = await Promise.all(requests);
		const translations = translationResults.map(
			({ translation }) => translation,
		);
		return translations;
	}

	async requestWithPromise(text: string) {
		await new Promise((resolve, reject) => {
			this.api.request(text, (error) => {
				if (error) {
					reject(error);
				}
				resolve(undefined);
			});
		});
	}

	/**
	 * Requests the service for some text to be translated.
	 *
	 * Note: the request service is flaky, and it may take up to three times for
	 *       it to accept the request.
	 */
	async request(text: string): Promise<void> {
		let availableRetries = 3;
		let error = null;
		while (availableRetries > 0) {
			try {
				await this.requestWithPromise(text);
				return;
			} catch (e) {
				error = e;
				availableRetries--;
			}
		}
		throw error;
	}

	/**
	 * Retrieves the translation for the given text
	 *
	 * - Rejects with an error if the quality can not be met
	 * - Requests a translation if the translation is not available, then retries
	 */
	async premium(text: string, minimumQuality: number) {
		let result = null;
		try {
			result = await this.api.fetch(text);
		} catch (_e) {
			await this.requestWithPromise(text);
			result = await this.api.fetch(text);
		}

		if (result?.quality < minimumQuality) {
			throw new QualityThresholdNotMet(text);
		}
		return result?.translation;
	}
}

/**
 * This error is used to indicate a translation was found, but its quality does
 * not meet a certain threshold. Do not change the name of this error.
 */
export class QualityThresholdNotMet extends Error {
	readonly text: string;

	constructor(text: string) {
		super(
			`The translation of ${text} does not meet the requested quality threshold.`,
		);

		this.text = text;
	}
}

/**
 * This error is used to indicate the batch service was called without any
 * texts to translate (it was empty). Do not change the name of this error.
 */
export class BatchIsEmpty extends Error {
	constructor() {
		super(
			"Requested a batch translation, but there are no texts in the batch.",
		);
	}
}
