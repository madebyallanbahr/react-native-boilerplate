import { kv } from '@/state/kv';

import { checkNet } from './net';
import { createFeedbackQueue, type FeedbackMessage } from './feedback';

const KEY = 'idleforge.feedback.queue';

/**
 * The app's feedback queue: persisted in the platform kv store, sent through a mock transport until there is a backend.
 * Replace `send` with the real endpoint in the production phase.
 */
export const feedbackQueue = createFeedbackQueue({
  load: async () => JSON.parse((await kv.getItem(KEY)) ?? '[]') as FeedbackMessage[],
  save: async (q) => kv.setItem(KEY, JSON.stringify(q)),
  send: async () => true,
  isOnline: checkNet,
});
