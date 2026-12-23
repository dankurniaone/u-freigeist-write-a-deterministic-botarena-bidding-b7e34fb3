// Deterministic BotArena bidding strategy.
//
// Idea: capacity is the scarce resource (24 units for 30 orders), so each
// unit I spend has to earn its keep. I set a minimum acceptable profit per
// capacity unit -- a reservation margin -- from how much capacity I have
// left compared with how many orders remain, and I pass on orders whose
// ceiling cannot clear that margin. Early, or when capacity is tight, the
// bar is high and only rich orders (high ceiling for their size) get a bid.
// Late in the duel, or when capacity is plentiful next to the orders left,
// the bar drops to nothing: unused capacity is worth zero at order 30, so
// any valid bid beats passing.
//
// The bid itself sits at that reservation margin above the cost floor of
// 3 points per unit, because the lowest bid wins: bidding near the least
// profit I will accept is what gives the bid a real chance, and losing an
// order I priced at my bar costs nothing but the capacity I keep. Seat 1
// wins ties, so from seat 1 I can ask one point more for the same chance
// of winning; from seat 2 I shade that point off to win outright instead
// of tying and losing. Two adjustments on top: an order that would spend
// my last capacity units before the endgame has to clear a higher bar,
// since it closes the door on every later order; and a very rich order,
// one clearing the bar by a wide margin, gets one point shaded off the
// bid -- the profit is already ample, so the point is better spent making
// sure the order is actually won. Every bid is clamped into
// [3*size+1, ceiling], and
// anything that cannot produce a valid bid is a pass. No randomness, no
// clock, no network: the same input file always gives the same output.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

// Minimum profit per capacity unit I will accept, given the moment.
// remaining counts the current order. The scarcer capacity is next to the
// orders still to come, the richer an order must be to spend units on it.
function reservationMargin(order, capacity) {
  const remaining = 31 - order; // orders left, including this one
  if (order >= 27) return 0; // endgame: spend it or lose it
  const ratio = capacity / remaining;
  if (ratio >= 1.5) return 0.75; // capacity is plentiful
  if (ratio >= 1.0) return 1.25;
  if (ratio >= 0.6) return 2.0;
  return 2.75; // capacity is tight: wait for a rich order
}

function decide(order, size, ceiling, capacity, seat) {
  const floor = 3 * size + 1; // lowest valid bid: strictly above cost
  if (size > capacity || ceiling < floor) return "pass";

  const marginPerUnit = (ceiling - 3 * size) / size;
  let bar = reservationMargin(order, capacity);
  // Spending the last capacity units before the endgame closes the door on
  // every later order, so that order has to be worth more per unit.
  if (capacity <= size && order < 27) bar += 0.5;
  if (marginPerUnit < bar) return "pass"; // too thin for the capacity it eats

  // Bid at the reservation margin above cost. Seat 1 wins ties, so it can
  // ask one point more; seat 2 shades that point off to win outright. A
  // very rich order shades one more point: profit is already ample, and
  // the point buys a better chance of actually winning it.
  const seatAdjustment = seat === 1 ? 1 : 0;
  const richShade = marginPerUnit >= bar + 3 ? 1 : 0;
  let bid = 3 * size + Math.ceil(bar * size) + seatAdjustment - richShade;
  if (bid < floor) bid = floor;
  if (bid > ceiling) bid = ceiling;
  return String(bid);
}

function main() {
  const inputDir = process.env.BOTARENA_INPUT_DIR || "/input";
  const outputDir = process.env.BOTARENA_OUTPUT_DIR || "/output";

  const names = fs
    .readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (names.length !== 1) {
    throw new Error("expected exactly one .in file in " + inputDir);
  }
  const id = names[0].slice(0, -3);
  const text = fs.readFileSync(path.join(inputDir, names[0]), "utf8");

  const lines = text.split("\n");
  const n = Number(lines[0].trim());
  const answers = [];
  for (let i = 0; i < n; i++) {
    const parts = lines[i + 1].trim().split(/\s+/).map(Number);
    answers.push(decide(parts[0], parts[1], parts[2], parts[3], parts[4]));
  }

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), answers.join("\n") + "\n");
}

main();
