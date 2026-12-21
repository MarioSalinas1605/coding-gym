# Holy Grail

https://www.greatfrontend.com/interviews/study/gfe75/questions/user-interface/holy-grail?qns_context=99ba0ea3-d6a1-4d23-bf61-a1086c92d252

## Problem

The Holy Grail layout divides a page into a full-width header and footer around three columns: navigation on the left, main content in the center, and supporting content such as ads on the right. This structure appears in content-heavy sites and dashboards.

The challenge is making the regions respond to one another: the sidebars keep their widths, the main column absorbs available space, and the footer stays at the bottom of short pages without overlapping longer content.

![Holy Grail layout example](https://www.gfecdn.net/img/questions/holy-grail/holy-grail-example.webp)

Implement the Holy Grail layout using just CSS. You shouldn't need to change the HTML too much.

### Requirements

- Header
    - Stretches horizontally across the whole page.
    - 60px tall.
- Columns
    - Both the left and right columns have a fixed width of 100px.
    - The center column is fluid-width.
    - All the columns should have the same height, regardless of which column is the tallest.
- Footer
    - Stretches horizontally across the whole page.
    - 100px tall.
    - The footer should be at the bottom of the page even if there is not enough content to fill the viewport height.

### Changelog

1. Nov 3, 2026

    ### Upgraded to React 19.3.1

    The starter and solution update `react` and `react-dom` from `19.2.6` to `19.3.1`. The React type packages move to `19.3.0`, and the TypeScript package moves to `6.0.3`.

2. Oct 5, 2026

    ### Header and footer at narrow widths

    The official layouts keep the header and footer as wide as the columns when the viewport is too narrow to fit them.

3. Jun 18, 2026

    ### Upgraded to React 19.2.6

    The starter and solution move from React 18 to `19.2.6` for both `react` and `react-dom`. If saved code calls `ReactDOM.render`, create a root with `createRoot` from `react-dom/client` and call `root.render()`.

## Run

```bash
bun test src/greatfrontend/holy-grail   # from the repo root, or `bun test` in this folder
cd src/greatfrontend/holy-grail && bun dev   # open the printed URL
```

## Notes

<!-- Approach, UX improvements, things learned -->
