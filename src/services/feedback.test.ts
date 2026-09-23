import { describe, expect, it } from '@jest/globals';

import {
  createFeedbackQueue,
  FEEDBACK_LIMITS,
  feedbackText,
  ratingPath,
  shouldAskRating,
  type FeedbackMessage,
} from './feedback';

function setup(online: boolean) {
  let stored: FeedbackMessage[] = [];
  const sent: string[] = [];
  const net = { online };
  const q = createFeedbackQueue({
    load: async () => stored,
    save: async (x) => void (stored = x),
    send: async (m) => {
      sent.push(m.id);
      return true;
    },
    isOnline: async () => net.online,
  });
  return { q, sent, net, stored: () => stored };
}

const msg = (id: string, text = 'A palavra sumiu do tabuleiro.'): FeedbackMessage => ({
  id,
  kind: 'bug',
  text,
  meta: { game: 'palavras', level: 24, version: '2.0.1', device: 'Android 14' },
  createdAt: 0,
});

describe('feedback queue', () => {
  it('sends right away when online', async () => {
    const { q, sent } = setup(true);
    expect(await q.submit(msg('a'))).toBe('sent');
    expect(sent).toEqual(['a']);
  });

  it('keeps the message queued offline and sends it when the network returns', async () => {
    const { q, sent, net } = setup(false);
    expect(await q.submit(msg('a'))).toBe('queued');
    expect(await q.pending()).toBe(1);
    net.online = true;
    await q.flush();
    expect(sent).toEqual(['a']);
    expect(await q.pending()).toBe(0);
  });

  it('cuts the text at 200 characters', async () => {
    const { q, stored } = setup(false);
    await q.submit(msg('a', 'x'.repeat(250)));
    expect(stored()[0].text).toHaveLength(200);
  });
});

describe('rating prompt', () => {
  const never = { askedVersion: null, winsAtAsk: 0 };

  it('waits for three wins', () => {
    expect(shouldAskRating(2, never, '1.0.0')).toBe(false);
    expect(shouldAskRating(3, never, '1.0.0')).toBe(true);
  });

  it('asks once per version', () => {
    const asked = { askedVersion: '1.0.0', winsAtAsk: 3 };
    expect(shouldAskRating(9, asked, '1.0.0')).toBe(false);
    // A new version asks again, three wins after the last prompt.
    expect(shouldAskRating(5, asked, '1.1.0')).toBe(false);
    expect(shouldAskRating(6, asked, '1.1.0')).toBe(true);
  });

  it('sends 4 and 5 to the store and 1 to 3 to the comment', () => {
    expect([1, 2, 3, 4, 5].map(ratingPath)).toEqual(['comment', 'comment', 'comment', 'store', 'store']);
  });
});

describe('feedback text', () => {
  it('cuts at 200 and shows the counter from 150', () => {
    expect(feedbackText('a'.repeat(149)).showCounter).toBe(false);
    expect(feedbackText('a'.repeat(150)).showCounter).toBe(true);
    const long = feedbackText('a'.repeat(260));
    expect(long.count).toBe(FEEDBACK_LIMITS.max);
    expect(long.text).toHaveLength(FEEDBACK_LIMITS.max);
  });
});
