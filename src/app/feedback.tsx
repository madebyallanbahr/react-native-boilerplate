import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { gameById } from '@/cartridges/catalog';
import { copy } from '@/copy/pt-BR';
import {
  Field,
  font,
  OutlinedText,
  pieceArt,
  roles,
  SegmentTabs,
  semantic,
  space,
  stroke,
  type PopupIntent,
  type SegmentOption,
} from '@/design-system';
import { appVersion, deviceLabel } from '@/services/app-info';
import { FEEDBACK_LIMITS, feedbackText, type FeedbackKind } from '@/services/feedback';
import { feedbackQueue } from '@/services/feedback-queue';
import { gameLevel, useProgress } from '@/state/progress';
import { goBackOrHub } from '@/ui/leave';
import { PopupScreen } from '@/ui/popup-screen';

type FormKind = Exclude<FeedbackKind, 'avaliacao'>;

/** Each kind keeps its colour (section 16 "Tipos de envio"): bug red, jogo gold, ideia purple, rating green. */
const INTENT: Record<FeedbackKind, PopupIntent> = {
  bug: 'warning',
  jogo: 'reward',
  ideia: 'offer',
  avaliacao: 'success',
};
const TABS: readonly SegmentOption<FormKind>[] = (['bug', 'jogo', 'ideia'] as const).map((k) => ({
  key: k,
  label: copy.feedback.tabs[k],
  tone: roles.popupTab[INTENT[k]],
}));

const isKind = (k?: string): k is FeedbackKind =>
  k === 'bug' || k === 'jogo' || k === 'ideia' || k === 'avaliacao';

/**
 * Player feedback (section 16): report a bug, suggest a game or an improvement, or comment a low rating.
 * A bug carries the game, level, version and device without typing. 200 characters, the counter shows from
 * 150; the contact is one optional field (never an e-mail). Sent → a confirmation that closes in two
 * seconds; without network the message waits "na fila" and leaves on its own.
 *
 * Params: `tipo` (bug | jogo | ideia | avaliacao), `jogo` (the game it is about), `nota` (the 1–3 rating).
 */
export default function Feedback() {
  const params = useLocalSearchParams<{ tipo?: string; jogo?: string; nota?: string }>();
  const lastGame = useProgress((s) => s.lastGame);
  const games = useProgress((s) => s.games);
  const [kind, setKind] = useState<FeedbackKind>(isKind(params.tipo) ? params.tipo : 'bug');
  const [raw, setRaw] = useState('');
  const [contact, setContact] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<'sent' | 'queued' | null>(null);

  const gameId = params.jogo ?? lastGame ?? undefined;
  const game = gameById(gameId ?? '');
  const level = gameId && games[gameId] ? gameLevel(games[gameId]).level : null;
  const rating = params.nota ? Number(params.nota) : undefined;
  const version = appVersion();
  const device = deviceLabel();
  const { text } = feedbackText(raw);

  // "Depois de enviar, mostre a confirmação e feche em dois segundos."
  useEffect(() => {
    if (!result) return;
    const t = setTimeout(goBackOrHub, FEEDBACK_LIMITS.confirmMs);
    return () => clearTimeout(t);
  }, [result]);

  const send = async () => {
    setSending(true);
    const r = await feedbackQueue.submit({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      kind,
      text: text.trim(),
      contact: contact.trim() || undefined,
      rating,
      meta: { game: gameId, level: level ?? undefined, version, device },
      createdAt: Date.now(),
    });
    setSending(false);
    setResult(r);
  };

  if (result) {
    const queued = result === 'queued';
    return (
      <PopupScreen
        title={queued ? copy.feedback.queuedTitle : copy.feedback.sentTitle}
        intent={queued ? 'info' : 'success'}>
        <OutlinedText variant="small" style={styles.center}>
          {queued ? copy.feedback.queued : copy.feedback.sent}
        </OutlinedText>
      </PopupScreen>
    );
  }

  return (
    <PopupScreen
      title={copy.feedback.titles[kind]}
      intent={INTENT[kind]}
      primary={{
        label: copy.feedback.send,
        onPress: send,
        loading: sending,
        // A low rating may go without a comment; the other kinds need one.
        disabled: kind !== 'avaliacao' && text.trim().length === 0,
      }}>
      <View style={styles.stack}>
        {kind !== 'avaliacao' && <SegmentTabs options={TABS} value={kind} onChange={setKind} />}
        <Field
          label={copy.feedback.field[kind]}
          value={text}
          onChangeText={setRaw}
          placeholder={copy.feedback.placeholder[kind]}
          multiline
          maxLength={FEEDBACK_LIMITS.max}
          counterFrom={FEEDBACK_LIMITS.counterFrom}
        />
        <Field
          label={copy.feedback.contact}
          value={contact}
          onChangeText={setContact}
          placeholder={copy.feedback.contactHint}
        />
        {kind === 'bug' && (
          <View style={styles.meta}>
            <OutlinedText variant="micro" color={semantic.text.onCreamSoft}>
              {copy.feedback.meta}
            </OutlinedText>
            <OutlinedText variant="caption" color={semantic.text.onCreamSoft} style={styles.mono}>
              {copy.feedback.metaLine(game?.name ?? null, level, version)}
              {'\n'}
              {device}
            </OutlinedText>
          </View>
        )}
      </View>
    </PopupScreen>
  );
}

const M = pieceArt.feedbackMeta;
const styles = StyleSheet.create({
  stack: { alignSelf: 'stretch', gap: space.xs },
  center: { textAlign: 'center' },
  meta: {
    gap: space.xxs,
    borderRadius: M.r,
    borderWidth: stroke.border,
    borderColor: roles.material.cream.s,
    backgroundColor: roles.material.cream.l,
    paddingHorizontal: M.padX,
    paddingVertical: M.padY,
  },
  mono: {
    fontFamily: font.family.mono,
    fontSize: M.font,
    lineHeight: M.font * M.lineHeight,
    textTransform: 'none',
  },
});
