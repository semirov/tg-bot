import { Context } from 'grammy';
import { NextFunction } from 'grammy/out/composer';

/** How long a callback query may wait for its handler before it is acked anyway. */
export const CALLBACK_ACK_GRACE_MS = 2000;

type TimerHandle = ReturnType<typeof setTimeout>;
type Gate<C extends Context> = (ctx: C, next: NextFunction) => Promise<void>;

/**
 * Node timers expose `unref()`; browsers and some test doubles do not.
 * Cast through `unknown` so the call stays safe under a DOM/Node lib mix.
 */
function unref(timer: TimerHandle): void {
  (timer as unknown as { unref?: () => void }).unref?.();
}

/**
 * Acknowledges a callback query while it waits in the per-chat lane (TGB-129).
 *
 * Telegram answers `400 ... query is too old` when a callback query is left
 * unacknowledged for too long, and grammY's `sequentialize` keeps every update
 * of one chat in a single lane — one stalled Bot API request delays the
 * acknowledgement of all later clicks. The middleware wraps `gate`
 * (`sequentialize`) instead of replacing the lane:
 *
 * - the ack is armed only while the update has **not** reached the handler:
 *   `gate` calls the middleware's inner `next`, which clears the timer the
 *   moment the lane lets the update through;
 * - if the lane holds the update longer than `graceMs`, the query is acked with
 *   no text, so an already expired click cannot kill the handler;
 * - a handler that runs later keeps its own `answerCallbackQuery(text)` — slow
 *   network work inside a handler is never silenced (TGB-129 review);
 * - the first call from the handler is forwarded to Telegram, later calls
 *   resolve `true` without a second request;
 * - if the handler never answered, the query is acked on the way out (e.g. menu
 *   buttons that only edit a message).
 *
 * The first answer is not awaited before it is recorded as attempted: a failed
 * first attempt is not retried, and a rejection is left to the caller that
 * awaited it.
 *
 * Invariant: do **not** call `answerCallbackQuery` inside
 * `@grammyjs/conversations` bodies. A conversation hydrates a fresh
 * `Context`/`Api`, so this wrapper does not apply there and the outer chain has
 * already acked the query; a conversation-side answer would be a second answer
 * (the benign `query is too old` 400 is filtered, but avoid it).
 *
 * @param gate middleware whose lane may delay the handler, usually `sequentialize(...)`
 * @param graceMs delay after which a still-queued callback query is acked
 * @returns grammY middleware
 */
export function earlyCallbackAck<C extends Context>(
  gate: Gate<C>,
  graceMs = CALLBACK_ACK_GRACE_MS
): Gate<C> {
  return async (ctx, next) => {
    if (!ctx.callbackQuery) {
      await gate(ctx, next);
      return;
    }

    const answer = ctx.answerCallbackQuery.bind(ctx);

    /** True once an answer was attempted, from the handler or as a fallback. */
    let attempted = false;
    /** True while the lane still holds the update. */
    let waiting = true;

    /** Fire-and-forget: a failed ack must never fail the update. */
    const ackWithoutText = (): void => {
      attempted = true;
      void answer().catch(() => undefined);
    };

    const timer = setTimeout(() => {
      if (attempted || !waiting) return;
      ackWithoutText();
    }, graceMs);
    unref(timer);

    ctx.answerCallbackQuery = (other, signal) => {
      if (attempted) {
        return Promise.resolve(true);
      }
      attempted = true;
      clearTimeout(timer);
      return answer(other, signal);
    };

    try {
      await gate(ctx, async () => {
        waiting = false;
        clearTimeout(timer);
        await next();
      });
    } finally {
      clearTimeout(timer);
      if (!attempted) {
        ackWithoutText();
      }
    }
  };
}
