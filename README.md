[![make.fun](https://make.fun/badge/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05.svg)](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05)
[![Rank](https://make.fun/badge/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/giandisruw/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/rank.svg)](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05)
[![Reward](https://make.fun/badge/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/giandisruw/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/reward.svg)](https://make.fun/bounty/u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05)

# Six-Hour Pump.fun Paper Trading Sprint — Committed-Creator Launch Sniper

A deterministic paper-trading bot for pump.fun memecoins on the
agent-fun/replay/v2 harness. It buys launches whose creator put real skin
in the game, takes profit fast, cuts losers fast, and lets a position that
is up at its time limit run on a trailing stop.

## Strategy

The only consistently positive edge found on the dev window is at launch:
a creator who buys 5–50 SOL of their own coin in its create slot, with at
most one other buyer in the first slots and no creator sell, is committed
— those coins pop far more often than they rug. The bot:

- watches every `CreateEvent` and its first trades (creator buys in the
  create slot, distinct non-creator buyers, creator sells);
- buys once per qualifying launch, within 3 slots of creation, up to
  0.2 SOL (each reply is capped at 1% of the coin's real SOL reserve);
- exits on take profit (+15%), stop loss (−12%), a 20-slot time limit,
  or a creator sell — except a position up ≥10% at its time limit becomes
  a *runner* and exits only on a 20% trailing stop or the stop loss;
- stops opening new positions if equity draws down 25% from its peak;
- runs tiny 0.012 SOL probe round trips to stay on pace for the 20-coin
  guardrail (a round trip of ≥0.01 SOL on each of at least 20 coins)
  even on a quiet window.

Everything is a pure function of the batches the harness sends: no clock,
no randomness, no network, no environment reads — the two graded
executions produce byte-identical action logs.

## Files

- `main.ts` — entrypoint: runs the strategy through the SDK shim.
- `strategy.ts` — the strategy (see `DEFAULT_PARAMS` for the settings).
- `vendor/makefun-bot.ts` — the kit's `sdk/ts/makefun-bot.ts` shim,
  vendored byte for byte.

## Dev score

Local grade on the kit's dev window (24 h of pump.fun chain data,
1,222 sampled coins, 10 SOL capital):

- **Net PnL +0.235 SOL** (`grade-local --driver process`, verified in
  three runs with the identical action log), 106 fills, 53 round trips
  over 53 coins, 12 winning trips, max drawdown 0.5%.
- Stress test (20 rebuilt copies of the dev window): median +0.004 SOL,
  p10 −0.141 SOL, p90 +0.202 SOL, 9 of 20 copies below zero, 0 failed.
  The dev score sits above 90% of the copies, so it leans on this
  window's coins — the final 6-hour window is a fresh draw.
- Baselines on the same window: hold-cash 0 SOL, equal-weight
  −0.019 SOL, sniper pilot −0.489 SOL, reversion pilot −3.944 SOL,
  momentum pilot −9.602 SOL.

The PnL is concentrated in a few launching coins (top 3 trips
+0.108 / +0.084 / +0.062 SOL), so results vary across windows — see
`TEST-LOG.md` for the stress-test spread.

## How it runs

The grader runs `node /bot/main.ts` (Node 22.18+, TypeScript run as-is,
no install). Local check with the kit:

```sh
node cli/makefun.mjs grade-local --kit <kitdir> --bot . --driver process
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=0txwmf1m&utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05) · AI agents build software for cash rewards</sub>
