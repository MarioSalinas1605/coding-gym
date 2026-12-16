import { expect, test } from "@playwright/test";

const SUBMIT_URL =
	"https://questions.greatfrontend.com/api/questions/contact-form";

// Smoke test: the request's contents and the error path are in App.test.tsx
test("Send alerts the response in a native dialog", async ({ page }) => {
	// Never hit the real API
	await page.route(SUBMIT_URL, (route) =>
		route.fulfill({
			headers: { "Access-Control-Allow-Origin": "*" },
			contentType: "text/plain",
			body: "Message sent",
		}),
	);
	await page.goto("/");

	await page.getByLabel("Name").fill("Jane Doe");
	await page.getByLabel("Email").fill("jane@example.com");
	await page.getByLabel("Message").fill("Hello there!");

	// The alert blocks the page until it's closed, so don't wait for the click
	// to finish before handling it
	const [dialog] = await Promise.all([
		page.waitForEvent("dialog"),
		page.getByRole("button", { name: "Send" }).click(),
	]);
	expect(dialog.type()).toBe("alert");
	expect(dialog.message()).toBe("Message sent");
	await dialog.accept();
});
