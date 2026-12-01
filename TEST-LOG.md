# TEST-LOG — Six-Hour Pump.fun Paper Trading Sprint

Entry: `/home/hatch/workspace/makefun-u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/`
(`main.ts`, `strategy.ts`, `vendor/makefun-bot.ts`, `README.md`, `LICENSE`,
`.makefun/owner.json`). Kit: `u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05-kit`.
All grades below use `--driver process` (docker is not installed on this
machine); the server grades in its docker sandbox on Node 22.23.4, so the
`result_sha256` will differ there while the score should match.

## Dev score (grade-local, kit dev window)

24 h of pump.fun chain data (2026-11-02 → 2026-11-03), 128,058 events,
1,222 sampled coins, 35 completed; capital 10 SOL.

| run | net PnL | fills | mints | round trips | win rate | max DD | action_log_sha256 |
|-----|---------|-------|-------|-------------|----------|--------|-------------------|
| 1st | +0.234791117 SOL (234,791,117 lamports) | 106 | 53 | 53 | 22.6% | 0.52% | d3762a4d8f80553c8f9d9571e15c980ccd989ad96a22726df0a17fb7ab533cfb |
| 2nd (+stress) | +0.234791117 SOL | 106 | 53 | 53 | 22.6% | 0.52% | d3762a4d… (identical) |
| 3rd (after main.ts comment revision) | +0.234791117 SOL | 106 | 53 | 53 | 22.6% | 0.52% | d3762a4d… (identical) |

- Return +2.35%, Sharpe (hourly) 0.25, fees 89,503,852 lamports (curve) +
  11,445,000 lamports (tx).
- `valid: true`, `l1.reproduced: true` on every run.
- Guardrail on dev: 53 round trips over 53 coins (need ≥20 coins with a
  round trip ≥0.01 SOL — sniper buys are ≥0.01 SOL by construction, probes
  are 0.012 SOL) and max drawdown 0.52% (limit 50%). Met with wide margin.
- Local faithful sim (kit pilot `sim.ts` port) predicted +0.239 SOL for the
  same settings; grade-local says +0.235 SOL — the sim is trustworthy
  (the small gap is the failed-tx seed: grade-local dev seed
  5458970677899667774 vs the sim's phase-seed derivation).

## Stress test (grade-local --stress, 20 copies, --stress-jobs 2)

- Median **+0.0036 SOL**, p10 **−0.1415 SOL**, p90 **+0.2024 SOL**.
- 9 of 20 copies below zero, 0 failed.
- Dev rank 20 of 20 — warning: "the dev score is above 90% of the rebuilt
  copies of the dev window". The dev score leans on this window's coins;
  the final 6-hour window is a fresh draw, so expect roughly breakeven in
  the median case with a wide spread.
- Per-copy net PnL (SOL): +0.031, +0.012, −0.039, +0.036, +0.209, −0.053,
  −0.026, −0.141, −0.058, −0.116, −0.199, +0.164, +0.004, +0.022, −0.034,
  +0.069, +0.202, +0.234, +0.080, −0.119.

## PnL concentration (grade-local)

- Top 3 coins made 254,199,796 lamports of 395,044,291 lamports of gains
  (64.3% of gains); net PnL without the top 3 coins: −0.0194 SOL.
- Top coins: `26wNSXDKgTm7…` +0.1078 SOL, `GiupJo2Uhk8y…` +0.0843 SOL,
  `7id6RjjRX9xf…` +0.0620 SOL (2 fills each: one buy, one sell).
- The edge is concentrated in a few launching coins; the strategy is a
  lottery on catching 1–3 runners per window, with small losses elsewhere.

## Baseline comparison (grade-local, same dev window)

| entry | net PnL | fills | mints | round trips | max DD |
|-------|---------|-------|-------|-------------|--------|
| this entry | **+0.235 SOL** | 106 | 53 | 53 | 0.5% |
| baseline-hold-cash | 0 SOL | 0 | 0 | 0 | 0% |
| baseline-equal-weight | −0.019 SOL | 5 | 5 | 5 | 0.9% |
| pilot sniper | −0.489 SOL | 842 | 351 | 351 | 5.3% |
| pilot reversion | −3.944 SOL | 2,328 | 198 | 426 | 48.2% |
| pilot momentum | −9.602 SOL | 437 | 48 | 81 | 96.3% |

Equal-weight is capped at 5 positions held forever, so it only ever buys
5 coins. The pilots were all run unmodified from the kit.

## How the strategy was chosen (sweep notes)

Sweeps used the kit pilot's faithful local sim (`baselines/pilot/momentum/tools/sim.ts`,
validated to reproduce the sniper pilot's grade-local score within 8%:
sim −0.529 SOL vs grade-local −0.489 SOL). Findings:

- Naive "buy when real SOL crosses T, TP/SL exit" looks hugely profitable
  in an offline tick study (+8 SOL) but loses −2.4 SOL in the faithful sim:
  the offline edge was exiting at extreme ticks; the 2-slot fill latency
  and the 1% per-reply size cap erase it.
- Mature-coin momentum (minAge 500–1200 slots) improves on fresh-coin
  momentum but stays negative (−0.33 to −0.53 SOL); riding late-stage
  coins (real SOL 20–40) to completion loses badly (−2.5 SOL, DD 25%).
- The only positive edge: launch sniping filtered on the creator's own
  buy in the create slot ("skin in the game"). Creator buys of 2.5–25 SOL
  → +0.013 SOL; 5–50 SOL → +0.084 SOL (sniper pilot params); 10–25 SOL →
  +0.087 SOL. Tight slippage (500 bps) kills it (+0.007) — buys must go
  out at 10,000 bps. Pyramiding adds lose slightly (−0.009) and were
  removed. Runner mode (hold a position up ≥10% at its time limit on a
  20% trailing stop instead of selling) adds +0.07 SOL. maxHold 20 slots
  is the sweet spot (+0.239 sim / +0.235 grade-local); 5 slots gives
  +0.142, 30 slots +0.155.
- Probes (0.012 SOL round trips for the guardrail) cost ~0.02 SOL on dev
  and are kept: the sniper leg alone trades only ~33 coins per 24 h
  (~8 per 6 h), below the 20-coin guardrail on the final window.

## Determinism evidence

- No clock, no randomness, no network, no environment reads anywhere in
  `main.ts` / `strategy.ts`; iteration is only over insertion-ordered maps
  fed by the batch stream.
- grade-local runs the bot twice and compares action logs: `l1.reproduced:
  true` on every run.
- Three separate grade-local runs (before/after the stress run, and after
  the `main.ts` comment-only revision) produced the byte-identical
  `action_log_sha256` d3762a4d8f80553c8f9d9571e15c980ccd989ad96a22726df0a17fb7ab533cfb
  and the identical net PnL 234,791,117 lamports.
- `main.ts` was written first, then revised in a second write (header
  comment expanded with the strategy summary and dev score); the revision
  is behavior-neutral, proven by the unchanged action log.

## Files

- Entry dir: `/home/hatch/workspace/makefun-u-mrgonagent-six-hour-pump-fun-paper-trading-7774ae05/`
- Sweep tooling (not part of the entry): `/home/hatch/workspace/makefun-sweep/`
  (`sim.ts`, `sniper-strategy.ts`, `strategy.ts` working copy, sweep scripts).
  Note: `/tmp` was wiped mid-session; the sweep workspace was rebuilt
  under `~/workspace/makefun-sweep/` and all sweeps re-run there.
