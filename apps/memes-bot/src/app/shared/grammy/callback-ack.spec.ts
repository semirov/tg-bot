import { Api, Context } from 'grammy';
import { UserFromGetMe } from 'grammy/types';
import { NextFunction } from 'grammy/out/composer';
import { CALLBACK_ACK_GRACE_MS, earlyCallbackAck } from './callback-ack';

type FakeContext = Context & { answerCallbackQuery: jest.Mock };

/** Minimal callback-query context: only what the middleware touches. */
function callbackContext(): FakeContext {
  return {
    callbackQuery: { id: 'cb-1' },
    answerCallbackQuery: jest.fn().mockResolvedValue(true),
  } as unknown as FakeContext;
}

/** Context without a callback query, i.e. any other update type. */
function plainContext(): FakeContext {
  return {
    answerCallbackQuery: jest.fn().mockResolvedValue(true),
  } as unknown as FakeContext;
}

/** Lane that lets the update through immediately. */
const freeGate = (ctx: Context, next: NextFunction) => next();

describe('earlyCallbackAck', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('passes non-callback updates through the gate without answering', async () => {
    const ctx = plainContext();
    const next = jest.fn().mockResolvedValue(undefined);
    const gate = jest.fn(freeGate);

    await earlyCallbackAck<Context>(gate)(ctx, next);

    expect(gate).toHaveBeenCalledWith(ctx, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(ctx.answerCallbackQuery).not.toHaveBeenCalled();
  });

  it('forwards the first answer with its text and never answers twice', async () => {
    jest.useFakeTimers();
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await earlyCallbackAck<Context>(freeGate)(ctx, async () => {
      await ctx.answerCallbackQuery('saved');
      await expect(ctx.answerCallbackQuery('again')).resolves.toBe(true);
    });
    jest.advanceTimersByTime(CALLBACK_ACK_GRACE_MS * 5);

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith('saved', undefined);
  });

  it('answers once without text when the handler never answered', async () => {
    jest.useFakeTimers();
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await earlyCallbackAck<Context>(freeGate)(ctx, jest.fn().mockResolvedValue(undefined));
    jest.advanceTimersByTime(CALLBACK_ACK_GRACE_MS * 5);

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith();
  });

  it('keeps a slow handler answer: no fallback once the lane released the update', async () => {
    jest.useFakeTimers();
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await earlyCallbackAck<Context>(freeGate)(ctx, async () => {
      jest.advanceTimersByTime(CALLBACK_ACK_GRACE_MS * 5);
      await ctx.answerCallbackQuery('Импортировано: 7');
    });

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith('Импортировано: 7', undefined);
  });

  it('acks at the grace while the update waits in the lane and suppresses the late answer', async () => {
    jest.useFakeTimers();
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    // The lane holds the update longer than the grace, then lets it through.
    const slowLane = async (innerCtx: Context, next: NextFunction) => {
      jest.advanceTimersByTime(CALLBACK_ACK_GRACE_MS);
      await next();
    };

    await earlyCallbackAck<Context>(slowLane)(ctx, async () => {
      await expect(ctx.answerCallbackQuery('late')).resolves.toBe(true);
    });

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith();
  });

  it('does not answer from a queued grace callback after the handler answered', async () => {
    jest.useFakeTimers();
    // Emulates a timer that still fires although clearTimeout was called.
    jest.spyOn(global, 'clearTimeout').mockImplementation(() => undefined as never);
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await earlyCallbackAck<Context>(freeGate)(ctx, async () => {
      await ctx.answerCallbackQuery('saved');
    });
    jest.advanceTimersByTime(CALLBACK_ACK_GRACE_MS);

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith('saved', undefined);
  });

  it('does not answer from a queued grace callback while the handler is running', async () => {
    jest.useFakeTimers();
    // Emulates a timer that still fires although clearTimeout was called.
    jest.spyOn(global, 'clearTimeout').mockImplementation(() => undefined as never);
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await earlyCallbackAck<Context>(freeGate)(ctx, async () => {
      jest.advanceTimersByTime(CALLBACK_ACK_GRACE_MS);
      expect(answer).not.toHaveBeenCalled();
    });

    // The handler never answered, so the exit path acks exactly once.
    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith();
  });

  it('tolerates a timer handle without unref', async () => {
    jest.spyOn(global, 'setTimeout').mockImplementation((() => 1) as never);
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await earlyCallbackAck<Context>(freeGate)(ctx, async () => {
      await ctx.answerCallbackQuery('saved');
    });

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith('saved', undefined);
  });

  it('swallows a rejected fallback ack so the update still completes', async () => {
    jest.useFakeTimers();
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;
    answer.mockRejectedValue(new Error('query is too old'));

    await expect(
      earlyCallbackAck<Context>(freeGate)(ctx, jest.fn().mockResolvedValue(undefined))
    ).resolves.toBeUndefined();

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith();
  });

  it('answers and propagates the error when the handler throws', async () => {
    jest.useFakeTimers();
    const ctx = callbackContext();
    const answer = ctx.answerCallbackQuery;

    await expect(
      earlyCallbackAck<Context>(freeGate)(ctx, async () => {
        throw new Error('boom');
      })
    ).rejects.toThrow('boom');

    expect(answer).toHaveBeenCalledTimes(1);
    expect(answer).toHaveBeenCalledWith();
  });

  it('overrides the real grammy Context method, not just a plain object', async () => {
    jest.useFakeTimers();
    const api = new Api('123:ABC');
    // Only the fields grammY reads while handling the update matter here.
    const me = { id: 1, is_bot: true, first_name: 'b', username: 'b' } as unknown as UserFromGetMe;
    const apiAnswer = jest.spyOn(api, 'answerCallbackQuery').mockResolvedValue(true);
    const ctx = new Context(
      {
        update_id: 1,
        callback_query: {
          id: 'cb-1',
          from: { id: 1, is_bot: false, first_name: 'u' },
          chat_instance: 'x',
          data: 'd',
        },
      },
      api,
      me
    );

    await earlyCallbackAck<Context>(freeGate)(ctx, async () => {
      await ctx.answerCallbackQuery('real');
      await expect(ctx.answerCallbackQuery('again')).resolves.toBe(true);
    });

    expect(apiAnswer).toHaveBeenCalledTimes(1);
    expect(apiAnswer).toHaveBeenCalledWith('cb-1', { text: 'real' }, undefined);
  });

  it('exposes the default grace of 2 s', () => {
    expect(CALLBACK_ACK_GRACE_MS).toBe(2000);
  });
});
