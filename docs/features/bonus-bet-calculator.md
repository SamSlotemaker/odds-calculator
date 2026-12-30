# Bonus bet calculator

Status: Agreed, not built

## Purpose

Work out the stakes and the profit when the stake on one side is a bonus bet, also called a free bet.
The bookmaker pays for that stake, so it costs you nothing. The other sides are covered with your own
money, so that you keep the same profit whichever side wins.

## What you enter

- 2-way or 3-way bet.
- Which side has the bonus bet. Exactly one side, and side A to start with.
- The decimal odds for each side.
- The amount of the bonus bet. You can also enter the stake for another side instead, and the app
  then calculates the bonus amount that fits.

## What the app shows

- The stake for every side, to the cent, with the bonus stake clearly marked.
- Your own money at risk: the stakes on the other sides added up, without the bonus stake.
- The return, which is the same for every side.
- The profit or loss, as an amount and as a percentage of the bonus amount. This tells
  you how much of the bonus you turn into cash. It uses the same green, red and grey block as the
  equal-return calculator.

## Calculation

The bonus stake is not paid out when the bonus bet wins: you receive only the winnings.

- Return = bonus amount × (odds of the bonus side − 1).
- Stake for each other side = return ÷ odds of that side.
- Own money = the stakes on the other sides added up.
- Profit or loss = return − own money.
- Percentage = profit or loss ÷ bonus amount.

If you enter the stake for another side, return = that stake × its odds, and
bonus amount = return ÷ (odds of the bonus side − 1).

## Examples

Both examples have a €20.00 bonus bet on side A.

| Odds A / B / C | Stake B | Stake C | Own money | Return | Profit or loss |
| --- | --- | --- | --- | --- | --- |
| 4.00 / 1.30 | €46.15 | – | €46.15 | €60.00 | +€13.85 (+69.23%) |
| 5.00 / 3.40 / 1.80 | €23.53 | €44.44 | €67.97 | €80.00 | +€12.03 (+60.13%) |

Check of the first example: if A wins, you receive €60.00 and lose the €46.15 on B. If B wins, you
receive 46.15 × 1.30 = €60.00 and have paid €46.15. Both leave €13.85.

## Behaviour

- The bonus bet calculator is a separate page, opened from the [navigation menu](navigation.md).
- Choosing another side for the bonus bet moves an amount you typed for the bonus to that side, and
  recalculates everything.
- If the bonus is on side C and you switch to 2-way, the bonus moves to side A.
- Everything else, such as error messages and updating while you type, works as in the
  [equal-return calculator](equal-return-calculator.md).

## Not included

- A bonus bet on more than one side.
- Bonus conditions, such as minimum odds, a maximum payout or wagering requirements.
- Exchange lay bets and commission.
