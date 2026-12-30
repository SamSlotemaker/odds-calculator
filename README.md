# Odds calculator

Works out the stakes for a 2-way or 3-way bet so that the return is the same whichever side wins.
You enter the decimal odds and the stake for one side. It runs entirely in the browser and stores nothing.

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

## Structure

- `src/domain` holds the calculation, input parsing and form logic. It uses neither React nor the
  browser, so a server can reuse it later.
- `src/ui` holds the screen.
- `docs/features` holds the requirements, one document per feature.
