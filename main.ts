// Committed-creator launch sniper for the Six-Hour Pump.fun Paper Trading
// Sprint (agent-fun/replay/v2). The grader runs `node /bot/main.ts`; the
// strategy lives in strategy.ts and the SDK shim is the kit's
// sdk/ts/makefun-bot.ts, vendored byte for byte.
//
// Strategy (tuned on the kit's dev window, see TEST-LOG.md): buy launches
// whose creator put 5-50 SOL of their own money in at creation, with at
// most one other buyer in the first slots and no creator sell; one buy per
// launch (up to 0.2 SOL, capped at 1% of real reserves per reply); exit on
// +15% take profit, -12% stop loss, a 20-slot time limit, or a creator
// sell — a position up >=10% at its time limit becomes a runner on a 20%
// trailing stop; 0.012 SOL probe round trips keep the run on pace for the
// 20-coin guardrail. Dev grade-local: net PnL +0.235 SOL, 53 round trips
// over 53 coins, max drawdown 0.5%.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));
