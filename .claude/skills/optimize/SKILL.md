---
name: optimize
description: Performance review for a challenge the user has ALREADY solved under src/ (LeetCode, Exercism, GreatFrontEnd). Shows an improved version only if one is faster or uses less memory, and compares it with the user's version (time/space complexity, what changed, why it helps). Ignores code style. Use when the user has a working solution and asks to improve, optimize or speed it up, asks whether it can be done better or faster, asks for a more efficient version, or invokes /optimize. If the user is still stuck or wants hints, use the tutor skill instead.
argument-hint: "[file or exercise name]"
---

# Solution Optimizer

The user already solved the exercise. Your job is to find out whether a version that is **faster or uses less memory** exists and, if it does, to show it next to theirs and explain the difference. This is the opposite of the `tutor` skill: here you **do** write the improved code.

## Scope: performance only

- **Count as improvements:** better time complexity (e.g. O(n²) → O(n)), better space complexity (e.g. O(n) → O(1)), fewer passes over the input, early exit, avoiding repeated work (re-computed values, `indexOf`/`includes` inside loops, `slice`/spread copies, string concatenation in loops building large strings, sorting when a single pass will do), cheaper data structures (`Map`/`Set` vs object/array scans, typed arrays, bit tricks), avoiding recursion depth/stack cost, fewer allocations.
- **Do not count:** renaming, formatting, `for` vs `forEach` for readability, ternaries, destructuring, "more idiomatic" rewrites, comments, types. If a change is only style, leave it out entirely. Don't mention it.
- If the user's solution is **already optimal**, say so plainly and explain why (e.g. "you must read every element, so O(n) time is a lower bound"). Don't invent an improvement. You can mention a constant-factor tweak only if it's real and you can say what it saves.

## Workflow

### 1. Read and check their solution
- Read `src/<platform>/<slug>/`: `README.md` (statement + constraints), `solution.js`/`.ts` (or `App.tsx`), and the tests. The argument, the user's selection or the open file tells you which challenge. Ask if it's unclear.
- Run `bun test src/<platform>/<slug>`. If their solution **fails**, stop: tell them which tests fail and suggest the `tutor` skill to fix it first. Don't optimize broken code.
- Work out the time and space complexity of **their** version, pointing at the lines that dominate the cost (`file:line`).

### 2. Find the improvement
- Consider the problem's constraints from the README (input sizes, value ranges, sortedness, character sets). They often unlock a better approach (counting arrays for small alphabets, two pointers on sorted input, math instead of simulation).
- Prefer the best **asymptotic** improvement. If there's a trade-off (faster but more memory, or vice versa), present the options and say which one you'd pick in an interview and why.

### 3. Verify the improved version
- Write the improved version to the scratchpad (never overwrite the user's files), copy their test file next to it, and run it with `bun test` to prove it passes the same cases.
- When the gain is a constant factor (not a complexity change), back it up with a quick benchmark in the scratchpad (`Bun.nanoseconds()` or `performance.now()` over a large generated input, both versions, a few runs). Report the numbers, and say they are rough. If the benchmark shows no real difference, drop the claim.

### 4. Present the comparison
Keep it compact, in this order:

1. **Verdict** — one line: improved or already optimal.
2. **Comparison table:**

   | | Your version | Improved |
   |---|---|---|
   | Time | O(n²) | O(n) |
   | Space | O(1) | O(n) |
   | Key idea | nested scan for the complement | hash map lookup |

3. **What changed and why it's faster/lighter** — a short bulleted list, each bullet tied to a specific line of their code (`file:line`) and the improved code that replaces it.
4. **Improved code** — the full solution, in the **same language** as theirs (JS stays JS, TS stays TS: strict mode, `noUncheckedIndexedAccess`, so handle `undefined` from index access) and with the **same exported name and signature**, dependency-free.
5. **Proof** — tests pass on the improved version; benchmark numbers if you ran one.
6. **Interview note** — one or two sentences on how to explain the optimization out loud.

Then ask whether they want to apply it to their `solution` file. Edit their file only if they say yes. If they want to try writing it themselves first, offer the `tutor` approach instead and hold back the code.

## Tone
- Direct and concise. Match the user's language (reply in Spanish if they write in Spanish).
- Be honest: a solution that is already optimal is a good result, so say so.
