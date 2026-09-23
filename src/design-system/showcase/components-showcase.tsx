import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '../components/badge';
import { BoosterBar, type BoosterSlotData } from '../components/booster-bar';
import { BottomNav, type NavItem } from '../components/bottom-nav';
import { Button, type ButtonIntent, type ButtonSize } from '../components/button';
import { Chip } from '../components/chip';
import { FeaturedCard } from '../components/featured-card';
import { Field } from '../components/field';
import { GameCard, type GameCardState } from '../components/game-card';
import { IconButton } from '../components/icon-button';
import { ListRow } from '../components/list-row';
import { MatchHud } from '../components/match-hud';
import { Panel } from '../components/panel';
import { Popup, type PopupIntent } from '../components/popup';
import { ProgressBar } from '../components/progress-bar';
import { Tag } from '../components/tag';
import { Socket, Tile } from '../components/tile';
import { FloatingNumber, Toast } from '../components/toast';
import { ToggleRow } from '../components/toggle';
import { Wallet } from '../components/wallet';
import { OutlinedText } from '../primitives/outlined-text';
import { component, icon, primitives, semantic, space } from '../tokens';

const INTENTS: ButtonIntent[] = [
  'primary',
  'purchase',
  'ad',
  'danger',
  'premium',
  'secondary',
  'neutral',
  'disabled',
];
const LABELS: Record<ButtonIntent, string> = {
  primary: 'Jogar',
  purchase: 'R$ 4,90',
  ad: '▶ Assistir',
  danger: 'Sair',
  premium: 'Sem anúncios',
  secondary: 'Voltar',
  neutral: 'Dica',
  disabled: 'Off',
};
const SIZES: ButtonSize[] = ['sm', 'md', 'lg', 'xl'];
const CARDS: [string, keyof typeof icon.category, GameCardState][] = [
  ['Palavras', 'palavras', 'new'],
  ['2048', 'numeros', 'default'],
  ['Sudoku', 'logica', 'favorite'],
  ['Reflexo', 'reflexo', 'locked'],
  ['Em breve', 'cartas', 'soon'],
];
const NAV: NavItem[] = [
  { key: 'hub', icon: 'house', label: 'Hub' },
  { key: 'biblioteca', icon: 'layout-grid', label: 'Biblioteca' },
  { key: 'jogar', icon: 'gamepad-2', label: 'Jogar' },
  { key: 'loja', icon: 'shopping-bag', label: 'Loja' },
  { key: 'perfil', icon: 'user', label: 'Perfil' },
];
const POPUPS: {
  intent: PopupIntent;
  title: string;
  body: string;
  cta: string;
  ctaIntent: ButtonIntent;
  secondary?: string;
}[] = [
  {
    intent: 'info',
    title: 'Anúncio',
    body: 'O anúncio não carregou. Sua recompensa continua guardada.',
    cta: 'Tentar de novo',
    ctaIntent: 'ad',
    secondary: 'Agora não',
  },
  {
    intent: 'warning',
    title: 'Faltam gemas',
    body: 'Você precisa de 40 gemas para continuar esta partida.',
    cta: 'Comprar 200 gemas',
    ctaIntent: 'purchase',
  },
  {
    intent: 'offer',
    title: 'Sem anúncios',
    body: 'Nenhum intersticial em nenhum dos jogos.',
    cta: 'R$ 14,90',
    ctaIntent: 'premium',
  },
  {
    intent: 'success',
    title: 'Nível 28 ✓',
    body: 'Você fez 1.568 pontos e ganhou 3 estrelas.',
    cta: 'Continuar',
    ctaIntent: 'primary',
  },
];

/** Section-05 components for the dev `/guia` route. */
export function ComponentsShowcase({
  Section,
}: {
  Section: (p: { title: string; children: ReactNode }) => ReactNode;
}) {
  const [loading, setLoading] = useState(false);
  const [chip, setChip] = useState('Todos');
  const [toggles, setToggles] = useState({ music: true, sound: true, haptic: false });
  const [nav, setNav] = useState('hub');
  const [stock, setStock] = useState([3, 1, 0, 2]);
  const [text, setText] = useState('A palavra sumiu do tabuleiro depois que usei a dica no nível 24.');
  const [popup, setPopup] = useState(0);
  const [gain, setGain] = useState(0);

  const boosters: BoosterSlotData[] = [
    { id: 'letra', name: 'Revelar letra', icon: 'a-large-small', tone: primitives.cyan, count: stock[0] },
    { id: 'dica', name: 'Dica', icon: 'lightbulb', tone: primitives.gold, count: stock[1] },
    { id: 'embaralhar', name: 'Embaralhar', icon: 'shuffle', tone: primitives.green, count: stock[2] },
    {
      id: 'palavra',
      name: 'Revelar palavra',
      icon: 'sparkles',
      tone: primitives.purple,
      count: stock[3],
      lockedUntil: 50,
    },
  ];
  const p = POPUPS[popup];

  return (
    <>
      <Section title="Botões · 8 intenções">
        <View style={styles.wrap}>
          {INTENTS.map((i) => (
            <Button key={i} intent={i} size="md" label={LABELS[i]} />
          ))}
        </View>
        <View style={styles.wrap}>
          {SIZES.map((s) => (
            <Button key={s} size={s} label={`Jogar ${s}`} />
          ))}
        </View>
        <View style={styles.wrap}>
          <Button
            label="Carregar"
            intent="purchase"
            loading={loading}
            onPress={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          />
          <IconButton icon="x" intent="danger" round size="sm" accessibilityLabel="Fechar" />
          <IconButton icon="settings" intent="purchase" round size="md" accessibilityLabel="Ajustes" />
          <IconButton icon="pause" intent="neutral" size="lg" accessibilityLabel="Pausa" />
        </View>
      </Section>

      <Section title="Chips, selos e contadores">
        <View style={styles.wrap}>
          {['Todos', 'Palavras', 'Números', 'Lógica'].map((c, i) => (
            <Chip
              key={c}
              label={c}
              selected={chip === c}
              tone={i === 0 ? primitives.gold : [primitives.cyan, primitives.gold, primitives.green][i - 1]}
              onPress={() => setChip(c)}
            />
          ))}
        </View>
        <View style={[styles.wrap, styles.center]}>
          <Tag label="NOVO" kind="new" />
          <Tag label="−50%" kind="discount" />
          <Tag label="EM DESTAQUE" kind="featured" />
          <Badge count={3} />
          <Badge count={0} />
          <Badge kind="locked" />
        </View>
      </Section>

      <Section title="Toggles e barras">
        {(['music', 'sound', 'haptic'] as const).map((k) => (
          <ToggleRow
            key={k}
            label={{ music: 'Música', sound: 'Efeitos', haptic: 'Vibração' }[k]}
            value={toggles[k]}
            onChange={(v) => setToggles({ ...toggles, [k]: v })}
          />
        ))}
        <ProgressBar value={0.66} label="NÍVEL 12 · 66%" />
        <ProgressBar value={0.4} variant="thin" />
        <ProgressBar value={0.7} stars={[0.33, 0.66, 1]} />
      </Section>

      <Section title="Carteira e hub">
        <View style={[styles.wrap, styles.center]}>
          <Wallet amount={2840} onAdd={() => {}} />
          <Wallet amount={18000} />
        </View>
        <FeaturedCard
          title="Palavras"
          subtitle="Ganha o dobro de gemas hoje"
          icon="whole-word"
          cta="Jogar"
          glow
          onPress={() => {}}
        />
        <View style={styles.wrap}>
          {CARDS.map(([name, cat, state]) => (
            <GameCard
              key={name}
              name={name}
              category={cat}
              icon={icon.category[cat]}
              state={state}
              veilLabel="▶ ASSISTIR"
              onPress={() => {}}
            />
          ))}
        </View>
        <BottomNav items={NAV} active={nav} centerKey="jogar" onSelect={setNav} />
      </Section>

      <Section title="Partida · HUD e ajudas">
        <MatchHud
          tone="numeros"
          topBar
          level={28}
          levelPct={0.64}
          gems="2.8K"
          slots={[
            { label: 'PONTOS', val: '1.568', ink: 'player' },
            { label: 'RECORDE', val: '11.300', ink: 'soft' },
            { label: 'GEMAS', val: '2.8K', ink: 'cat' },
          ]}
        />
        <MatchHud
          tone="palavras"
          compact
          slots={[
            { label: 'GEMAS', val: '2.8K', ink: 'player' },
            { label: 'PALAVRAS', val: '4 de 6', ink: 'cat' },
            { label: 'NÍVEL', val: '24', ink: 'cat' },
          ]}
        />
        <BoosterBar
          slots={boosters}
          onSettings={() => {}}
          onUse={(id) => {
            const i = boosters.findIndex((b) => b.id === id);
            if (boosters[i].lockedUntil || stock[i] === 0) return;
            setStock(stock.map((n, j) => (j === i ? n - 1 : n)));
          }}
        />
        <View style={[styles.wrap, styles.center]}>
          <Socket size={component.tile.sm.size} />
          <Tile size={component.tile.sm.size} label="A" />
          <Tile size={component.tile.sm.size} label="M" tone={primitives.cyan} />
          <Tile size={component.tile.sm.size} label="O" tone={primitives.green} />
          <Tile size={component.tile.sm.size} label="16" tone={semantic.numTile.v8} fontSize={20} />
          <Tile size={component.tile.sm.size} label="128" tone={semantic.numTile.v128} fontSize={16} />
        </View>
      </Section>

      <Section title="Popup · toque na aba para trocar">
        <View style={styles.wrap}>
          {POPUPS.map((x, i) => (
            <Chip key={x.intent} label={x.intent} selected={popup === i} onPress={() => setPopup(i)} />
          ))}
        </View>
        <View style={styles.stage}>
          <Popup
            title={p.title}
            intent={p.intent}
            onClose={() => {}}
            primary={{ label: p.cta, intent: p.ctaIntent, onPress: () => {} }}
            secondary={p.secondary ? { label: p.secondary, onPress: () => {} } : undefined}>
            <OutlinedText variant="small" style={styles.centerText}>
              {p.body}
            </OutlinedText>
          </Popup>
        </View>
      </Section>

      <Section title="Painéis, campo e lista">
        <Panel material="stone">
          <Field
            label="O que aconteceu"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={200}
            counterFrom={50}
          />
          <ListRow
            title="Reportar bug"
            subtitle="Leva jogo, nível e versão"
            icon="bug"
            iconTone={primitives.red}
            onPress={() => {}}
          />
          <ListRow title="Sugerir jogo" icon="lightbulb" iconTone={primitives.gold} onPress={() => {}} />
        </Panel>
      </Section>

      <Section title="Aviso e número flutuante">
        <View style={styles.stage}>
          <Toast key={`t${gain}`} message="Recompensa resgatada" />
          <View style={styles.floatArea}>
            <FloatingNumber key={gain} value="+25" />
          </View>
          <Button label="Ganhar +25" intent="secondary" size="sm" onPress={() => setGain(gain + 1)} />
        </View>
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.gap.group },
  center: { alignItems: 'center' },
  stage: {
    backgroundColor: primitives.app.bgDeep,
    borderRadius: component.card.r,
    padding: space.lg,
    alignItems: 'center',
    gap: space.md,
  },
  floatArea: { height: space.xxl * 2, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  flex: { flex: 1 },
  centerText: { textAlign: 'center' },
});
