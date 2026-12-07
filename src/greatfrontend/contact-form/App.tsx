import submitForm from "./submit-form";

const SUBMIT_URL =
	"https://questions.greatfrontend.com/api/questions/contact-form";

export default function App() {
	return (
		<form
			// Ignore the onSubmit prop, it's used by GFE to
			// intercept the form submit event to check your solution.
			onSubmit={submitForm}
			action={SUBMIT_URL}
			method="POST"
		>
			<label htmlFor="name">Name</label>
			<input
				id="name"
				name="name"
				type="text"
				placeholder="Jane Doe"
				autoComplete="name"
			/>
			<br />
			<label htmlFor="email">Email</label>
			<input
				id="email"
				name="email"
				type="email"
				placeholder="jane@example.com"
				autoComplete="email"
			/>
			<br />
			<label htmlFor="message">Message</label>
			<textarea
				id="message"
				name="message"
				placeholder="How can we help you?"
			></textarea>
			<br />
			<button type="submit">Send</button>
		</form>
	);
}
