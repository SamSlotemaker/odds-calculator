# Odds calculator

A browser app that calculates the stakes for a 2-way or 3-way bet so that every side returns the
same. The user types the decimal odds and the stake for one side. See `README.md` for setup.

## Design

- The design must always be responsive and work on a mobile device (375px wide). Check every UI
  change at 375px and at desktop width: no sideways scrolling, no cut-off text.
- Keep both light and dark mode working. Colours are variables at the top of `src/ui/styles.css`.
- The interface is in English and amounts are in euros.

## Behaviour

- Calculate with unrounded numbers. Round only for display, to the cent.
- Accept both a point and a comma as the decimal separator (2.10 and 2,10).
- Odds of 1.00 or lower and stakes of zero or less show an error message.
- Results update while the user types. Typing a stake for another side makes that side the fixed one.

## Code

- React and TypeScript, running entirely in the browser: no server, no login, nothing stored.
- Keep `src/domain` free of React and browser code, so that a server can reuse it later. The screen
  goes in `src/ui`.
- Cover changes in `src/domain` with tests. Run `npm test` and `npm run build` before calling a
  change done.

## Environment

- On Sam's PC, Node.js is installed only in Ubuntu (WSL). Run npm there, in
  `/mnt/c/Users/samsl/Documents/code/odds-calculator`.
