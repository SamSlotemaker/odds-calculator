# Equal-return calculator

Status: Built

## Purpose

Work out how much to stake on each side of a 2-way or 3-way sports bet so that the return is the same
whichever side wins. The sport and the type of bet do not matter.

## What you enter

- 2-way or 3-way bet, with a toggle.
- The decimal odds for each side.
- The stake for one side. This can be any side, and the app calculates the others.

## What the app shows

- The stake for every side, to the cent. You decide yourself how to round.
- The total stake.
- The return, which is the same for every side.
- The profit or loss, as an amount and as a percentage of the total stake. It has its own block:
  green with "Guaranteed profit", red with "Guaranteed loss", or grey with "Break-even".

## Calculation

- Return = entered stake × odds of that side.
- Stake for each other side = return ÷ odds of that side.
- Profit or loss = return − total stake.
- Only the shown amounts are rounded, so the shown stakes can add up to a cent more or less than the
  shown total.

## Examples

Both examples have €20.00 on side A.

| Odds A / B / C | Stake B | Stake C | Total stake | Return | Profit or loss |
| --- | --- | --- | --- | --- | --- |
| 2.10 / 2.05 | €20.49 | – | €40.49 | €42.00 | +€1.51 (+3.73%) |
| 2.50 / 3.40 / 3.10 | €14.71 | €16.13 | €50.83 | €50.00 | −€0.83 (−1.64%) |

## Behaviour

- Results update while you type, and appear once all odds and one stake are filled in correctly.
- Typing a stake for another side makes that side the fixed one, and the rest are recalculated.
- Odds of 1.00 or lower, and stakes of zero or less, show an error message.
- A stake with a thousands separator or more than 2 decimals, such as 1.000, shows an error message.
- Switching from 3-way to 2-way hides side C. Its odds return when you switch back. If side C had the
  entered stake, side A keeps its calculated stake and becomes the fixed side.

## Not included

- Login or stored data.
- Automatic odds from bookmakers.
- Hosting. It runs on your own PC first.
- Placing bets.
