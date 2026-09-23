/**
 * Player feedback (section 16): bug, game idea, improvement, rating. If the network drops while sending,
 * the message waits in a queue ("na fila") and leaves on its own when the connection returns.
 * Storage and transport are injected so the queue is testable; the app wires kv-store + the mock sender.
 */
export type FeedbackKind = 'bug' | 'jogo' | 'ideia' | 'avaliacao';

export type FeedbackMeta = { game?: string; level?: number; version: string; device: string };

export type FeedbackMessage = {
  id: string;
  kind: FeedbackKind;
  text: string;
  /** Optional single contact field. Never ask for an e-mail. */
  contact?: string;
  rating?: number;
  meta: FeedbackMeta;
  createdAt: number;
};

/** Section 16: 200 characters, the counter shows from 150; the confirmation closes in two seconds. */
export const FEEDBACK_LIMITS = { max: 200, counterFrom: 150, confirmMs: 2000 } as const;

/** The rating prompt: after three won matches, once per app version (section 16 "Regras"). */
export const RATING = { afterWins: 3, storeFrom: 4, stars: 5 } as const;

export type RatingAsk = { askedVersion: string | null; winsAtAsk: number };

/** True when the prompt is due: three wins since the last one, and never twice in the same version. */
export function shouldAskRating(wins: number, ask: RatingAsk, version: string): boolean {
  return ask.askedVersion !== version && wins - ask.winsAtAsk >= RATING.afterWins;
}

/** A rating of 4 or 5 opens the app store; 1 to 3 opens the comment field. */
export const ratingPath = (stars: number): 'store' | 'comment' =>
  stars >= RATING.storeFrom ? 'store' : 'comment';

/** Keeps the text within the limit and says whether the counter shows. */
export function feedbackText(raw: string) {
  const text = raw.slice(0, FEEDBACK_LIMITS.max);
  return { text, count: text.length, showCounter: text.length >= FEEDBACK_LIMITS.counterFrom };
}

export type FeedbackQueueDeps = {
  load: () => Promise<FeedbackMessage[]>;
  save: (queue: FeedbackMessage[]) => Promise<void>;
  send: (m: FeedbackMessage) => Promise<boolean>;
  isOnline: () => Promise<boolean>;
};

export function createFeedbackQueue(deps: FeedbackQueueDeps) {
  let flushing: Promise<void> | null = null;

  async function flush() {
    if (flushing) return flushing;
    flushing = (async () => {
      if (!(await deps.isOnline())) return;
      const queue = await deps.load();
      const left: FeedbackMessage[] = [];
      for (const m of queue) {
        const ok = await deps.send(m).catch(() => false);
        if (!ok) left.push(m);
      }
      await deps.save(left);
    })().finally(() => {
      flushing = null;
    });
    return flushing;
  }

  return {
    /** Queues the message and tries to send it. Returns "sent" or "queued" for the confirmation screen. */
    async submit(m: FeedbackMessage): Promise<'sent' | 'queued'> {
      const text = m.text.slice(0, FEEDBACK_LIMITS.max);
      await deps.save([...(await deps.load()), { ...m, text }]);
      await flush();
      const still = await deps.load();
      return still.some((x) => x.id === m.id) ? 'queued' : 'sent';
    },
    flush,
    pending: async () => (await deps.load()).length,
  };
}
