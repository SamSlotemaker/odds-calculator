# Odds from a screenshot

Status: Built

## Purpose

Fill in the odds on the bonus bet page by pasting a screenshot from a bookmaker, instead of typing them.
If the screenshot shows several bets, the app picks the one that turns most of the bonus into cash.

## What you enter

- A screenshot with one or more bets. The odds of one bet are next to each other in a row, and every
  row is a bet of its own.
- On a computer, paste with Ctrl+V (Cmd+V on a Mac) anywhere on the bonus bet page, or use the
  "Paste screenshot" button.
- On a phone, use the "Paste screenshot" button, or "Choose image" to pick a screenshot from your photos.

## What the app shows

- The odds in the normal fields, where you can still change them.
- The screenshot above the fields, with a frame around the odds that are used, so that you can check them.
- With several bets: a list of all of them, best first. Each row shows the odds for A, B and C apart, and
  the profit as a percentage of the bonus, green for a profit and red for a loss.
- The picked bet has a blue background. Choose another row to use that instead.
- How many rows were skipped because not all their odds could be read.

## How the odds are read

- Two odds in a row make a 2-way bet, three odds a 3-way bet. The toggle changes along.
- Only numbers with exactly two decimals count as odds, with a point or a comma. So "Over 2,5" and
  "Fulham +1.5" are labels.
- Every number is read at least twice. If the readings differ, the row is skipped.

## Calculation

- The highest odds in a row go to side A, which has the bonus bet. The other odds follow from left to
  right on B and C.
- The profit percentage of a bet does not depend on the bonus amount, so the best bet is known before
  you enter an amount. It is calculated as in the [bonus bet calculator](bonus-bet-calculator.md).

## Examples

| Row in the screenshot | A (bonus) | B | Profit |
| --- | --- | --- | --- |
| Fulham +2.5 1.17, Arsenal -2.5 4.40 | 4.40 | 1.17 | 49.40%, picked |
| Fulham +0.5 2.60, Arsenal -0.5 1.44 | 2.60 | 1.44 | 48.89% |
| Fulham +1.5 1.54, Arsenal -1.5 2.32 | 2.32 | 1.54 | 46.29% |
| Fulham -0.5 5.75, Arsenal +0.5 1.09 | 5.75 | 1.09 | 39.22% |

## Behaviour

- The bonus amount stays as it was. If you had typed the stake for another side, that stays instead.
- New odds replace the old ones. If no bet is found, the fields stay as they are and a message says so.
- Odds that you type yourself stay on the side where you typed them.
- Pasting text into a field works as before.
- The screenshot is read in your own browser. It is not sent anywhere or stored, and is gone after a reload.
- The part that reads images comes from this site and is only downloaded when you first use a screenshot.

## Not included

- Screenshots on the arbitrage page.
- Reading the bonus amount, team names or type of bet.
- Odds of one bet below each other, and fractional or American odds.
- Combining odds from different rows or bookmakers into one bet.
