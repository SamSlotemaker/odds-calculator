# Odds calculator

Two calculators for 2-way and 3-way bets. The arbitrage calculator works out the stakes so that the
return is the same whichever side wins. The bonus bet calculator does the same when one of the stakes
is a bonus bet (free bet), and can read the odds from a screenshot. You enter the decimal odds and the
stake for one side. It runs entirely in
the browser and stores nothing.

Live at https://samslotemaker.github.io/odds-calculator/.

## Run it

Needs Node.js 22 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173.

On this PC, Node.js is installed in Ubuntu (WSL) and not in Windows. Run the commands in an Ubuntu
terminal, in `/mnt/c/Users/samsl/Documents/code/odds-calculator`. If you later switch to Node.js on
Windows, delete `node_modules` and run `npm install` again, because some packages differ per system.

## Other commands

- `npm test` runs the tests.
- `npm run build` checks the types and writes a static site to `dist`.

## Publishing

Every push to `main` is tested, built and published to GitHub Pages by
`.github/workflows/pages.yml`. If the tests or the build fail, the live site stays as it was.

## Structure

- `src/domain` holds the calculation, input parsing and form logic. It uses neither React nor the
  browser, so a server can reuse it later.
- `src/ui` holds the screen.
- `docs/features` holds the requirements, one document per feature.
