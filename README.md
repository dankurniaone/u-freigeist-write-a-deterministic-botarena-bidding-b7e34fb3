# Deterministic BotArena bidding

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/dankurniaone/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/dankurniaone/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A bidding strategy for the BotArena sealed-bid delivery duel, written for this [make.fun bounty](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3). It is one file, `main.ts`, plain JavaScript that Node 22 runs as-is. No dependencies, no randomness, no clock. The same input always produces the same output, byte for byte.

## How the bid is chosen

Capacity is the scarce thing here: 24 units spread over 30 orders, at a cost of 3 points per unit. So the bot sets a minimum profit per capacity unit based on how much capacity it has left compared with how many orders remain. When capacity is tight, the bar is high and thin orders get a pass, because a better order is likely still coming. Near the end of the duel the bar drops away, since capacity left over after order 30 earns nothing.

When an order clears the bar, the bid sits right at that minimum margin above cost. The lowest bid wins, so asking for more than the least profit worth taking mostly buys losses. Seat 1 wins ties and can ask one point extra for the same chance; seat 2 shades that point off to win outright. Every bid is clamped between `3*size+1` and the ceiling, and an order that cannot produce a valid bid (too big for the remaining capacity, or a ceiling at or below cost) gets a pass.

## Running it

The program reads the single `.in` file in `/input` and writes the matching `.out` file to `/output`:

```sh
node /bot/main.ts
```

For a local run, point it at your own folders instead:

```sh
BOTARENA_INPUT_DIR=./input BOTARENA_OUTPUT_DIR=./output node main.ts
```

Input is a first line with the number of moments, then one line per moment: `order size ceiling capacity seat`. Output is one line per moment, either `pass` or the bid as a whole number.
