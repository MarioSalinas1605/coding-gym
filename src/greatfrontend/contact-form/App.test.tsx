import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const SUBMIT_URL =
	"https://questions.greatfrontend.com/api/questions/contact-form";

let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, "fetch">>;
let alertSpy: ReturnType<typeof spyOn<typeof globalThis, "alert">>;

beforeEach(() => {
	// Never hit the real API, and never block on Bun's interactive alert().
	fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(new Response("OK"));
	alertSpy = spyOn(globalThis, "alert").mockImplementation(() => {});
});

afterEach(() => {
	cleanup();
	fetchSpy.mockRestore();
	alertSpy.mockRestore();
});

function getForm() {
	const form = screen.getByRole("button", { name: "Send" }).closest("form");
	if (!form) throw new Error("The Send button is not inside a <form>");
	return form;
}

describe("Contact Form", () => {
	describe("fields", () => {
		test("has a Name field labelled 'Name' with name='name'", () => {
			render(<App />);
			const input = screen.getByLabelText("Name");
			expect(input.tagName).toBe("INPUT");
			expect(input.getAttribute("name")).toBe("name");
		});

		test("has an Email field labelled 'Email' with name='email'", () => {
			render(<App />);
			const input = screen.getByLabelText("Email");
			expect(input.tagName).toBe("INPUT");
			expect(input.getAttribute("name")).toBe("email");
		});

		test("has a Message <textarea> labelled 'Message' with name='message'", () => {
			render(<App />);
			const textarea = screen.getByLabelText("Message");
			expect(textarea.tagName).toBe("TEXTAREA");
			expect(textarea.getAttribute("name")).toBe("message");
		});

		test("fields are inside the form", () => {
			render(<App />);
			const form = getForm();
			for (const label of ["Name", "Email", "Message"]) {
				expect(form.contains(screen.getByLabelText(label))).toBe(true);
			}
		});
	});

	describe("submit button", () => {
		test("has the text 'Send'", () => {
			render(<App />);
			expect(screen.getByRole("button").textContent).toBe("Send");
		});

		test("is a submit button", () => {
			render(<App />);
			const button = screen.getByRole("button", { name: "Send" });
			// A <button> inside a form defaults to type="submit".
			expect(button.getAttribute("type") ?? "submit").toBe("submit");
		});
	});

	describe("form attributes", () => {
		test("action points to the submission API", () => {
			render(<App />);
			expect(getForm().action).toBe(SUBMIT_URL);
		});

		test("method is POST", () => {
			render(<App />);
			expect(getForm().method.toLowerCase()).toBe("post");
		});
	});

	describe("submission", () => {
		test("clicking Send POSTs the fields as JSON to the API", async () => {
			const user = userEvent.setup();
			render(<App />);

			await user.type(screen.getByLabelText("Name"), "Jane Doe");
			await user.type(screen.getByLabelText("Email"), "jane@example.com");
			await user.type(screen.getByLabelText("Message"), "Hello there!");
			await user.click(screen.getByRole("button", { name: "Send" }));

			expect(fetchSpy).toHaveBeenCalledTimes(1);
			const [url, init] = fetchSpy.mock.calls[0] ?? [];
			expect(url).toBe(SUBMIT_URL);
			expect(init?.method).toBe("POST");
			expect(JSON.parse(String(init?.body))).toEqual({
				name: "Jane Doe",
				email: "jane@example.com",
				message: "Hello there!",
			});
		});

		test("pressing Enter in a field submits the form", async () => {
			const user = userEvent.setup();
			render(<App />);

			await user.type(screen.getByLabelText("Name"), "Jane{Enter}");

			expect(fetchSpy).toHaveBeenCalledTimes(1);
		});

		test("alerts the response text", async () => {
			const user = userEvent.setup();
			render(<App />);

			await user.click(screen.getByRole("button", { name: "Send" }));

			await waitFor(() => expect(alertSpy).toHaveBeenCalledTimes(1));
			expect(alertSpy).toHaveBeenCalledWith("OK");
		});

		test("alerts an error when the request fails", async () => {
			fetchSpy.mockRejectedValue(new Error("Network error"));
			const user = userEvent.setup();
			render(<App />);

			await user.click(screen.getByRole("button", { name: "Send" }));

			await waitFor(() => expect(alertSpy).toHaveBeenCalledTimes(1));
			expect(alertSpy).toHaveBeenCalledWith("Error submitting form!");
		});
	});
});
