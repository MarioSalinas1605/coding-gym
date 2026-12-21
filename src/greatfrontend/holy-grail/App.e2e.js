import { expect, test } from "@playwright/test";

const VIEWPORT = { width: 1280, height: 720 };

test.use({ viewport: VIEWPORT });

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

/** Position and size of every region, in CSS pixels from the top of the page. */
async function measure(page) {
	const box = async (role) => {
		const rect = await page.getByRole(role).boundingBox();
		if (!rect) throw new Error(`The ${role} region is not visible`);
		return rect;
	};
	return {
		header: await box("banner"),
		nav: await box("navigation"),
		main: await box("main"),
		aside: await box("complementary"),
		footer: await box("contentinfo"),
	};
}

/** Makes one region's content `height` pixels taller. */
async function addContent(page, role, height) {
	await page.getByRole(role).evaluate((region, px) => {
		const block = document.createElement("div");
		block.style.height = `${px}px`;
		region.append(block);
	}, height);
}

test("header is 60px tall and as wide as the page", async ({ page }) => {
	const { header } = await measure(page);
	expect(header).toEqual({ x: 0, y: 0, width: VIEWPORT.width, height: 60 });
});

test("footer is 100px tall and as wide as the page", async ({ page }) => {
	const { footer } = await measure(page);
	expect(footer.x).toBe(0);
	expect(footer.width).toBe(VIEWPORT.width);
	expect(footer.height).toBe(100);
});

test("side columns are 100px and the center fills the rest at 1280px", async ({
	page,
}) => {
	const { nav, main, aside } = await measure(page);

	expect(nav).toMatchObject({ x: 0, width: 100 });
	expect(main).toMatchObject({ x: 100, width: 1080 });
	expect(aside).toMatchObject({ x: 1180, width: 100 });
});

test("side columns are 100px and the center fills the rest at 600px", async ({
	page,
}) => {
	await page.setViewportSize({ width: 600, height: VIEWPORT.height });
	const { nav, main, aside } = await measure(page);

	expect(nav).toMatchObject({ x: 0, width: 100 });
	expect(main).toMatchObject({ x: 100, width: 400 });
	expect(aside).toMatchObject({ x: 500, width: 100 });
});

test("columns have the same height", async ({ page }) => {
	const { nav, main, aside } = await measure(page);

	expect(nav.height).toBeCloseTo(main.height, 0);
	expect(aside.height).toBeCloseTo(main.height, 0);
});

test("columns have the same height when navigation is the tallest", async ({
	page,
}) => {
	await addContent(page, "navigation", 2000);
	const { nav, main, aside } = await measure(page);

	expect(main.height).toBeGreaterThanOrEqual(2000);
	expect(nav.height).toBeCloseTo(main.height, 0);
	expect(aside.height).toBeCloseTo(main.height, 0);
});

test("columns have the same height when main is the tallest", async ({
	page,
}) => {
	await addContent(page, "main", 2000);
	const { nav, main, aside } = await measure(page);

	expect(main.height).toBeGreaterThanOrEqual(2000);
	expect(nav.height).toBeCloseTo(main.height, 0);
	expect(aside.height).toBeCloseTo(main.height, 0);
});

test("columns have the same height when complementary is the tallest", async ({
	page,
}) => {
	await addContent(page, "complementary", 2000);
	const { nav, main, aside } = await measure(page);

	expect(main.height).toBeGreaterThanOrEqual(2000);
	expect(nav.height).toBeCloseTo(main.height, 0);
	expect(aside.height).toBeCloseTo(main.height, 0);
});

test("footer is at the bottom of the viewport when there is little content", async ({
	page,
}) => {
	const { footer } = await measure(page);
	expect(footer.y + footer.height).toBeCloseTo(VIEWPORT.height, 0);
});

test("header and footer keep their size and don't overlap tall content", async ({
	page,
}) => {
	await addContent(page, "main", 2000);
	const { header, main, footer } = await measure(page);

	expect(header.height).toBe(60);
	expect(footer.height).toBe(100);
	expect(main.y).toBeGreaterThanOrEqual(header.y + header.height);
	expect(footer.y).toBeGreaterThanOrEqual(main.y + main.height);
});
