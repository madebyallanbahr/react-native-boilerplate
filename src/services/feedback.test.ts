import { describe, expect, it } from '@jest/globals';

import { createFeedbackQueue, type FeedbackMessage } from './feedback';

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
