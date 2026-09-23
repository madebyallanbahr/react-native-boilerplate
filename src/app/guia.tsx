import { Redirect } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  categories,
  component,
  formatCompact,
  GemIcon,
  Glossy,
  Glow,
  Icon,
  icon,
  IsoBox,
  OutlinedText,
  primitives,
  radius,
  semantic,
  space,
  Texture,
  textVariants,
  type ActionIntent,
  type GemSize,
  type IconName,
  type TextureKind,
  type TrioName,
} from '@/design-system';
import { ComponentsShowcase } from '@/design-system/showcase/components-showcase';

/** Dev-only showcase of the design system. Compare it with docs/design/v2.dc.html sections 02, 05, 09 and 13. */
export default function Guia() {
  const insets = useSafeAreaInsets();
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.xxl },
      ]}>
      <OutlinedText variant="display" outline={primitives.gold.s} step={3}>
        Guia
      </OutlinedText>
      <OutlinedText variant="small" color={semantic.text.onAppSoft}>
        Design system IdleForge v2 · primitivos e componentes
      </OutlinedText>

      <Section title="Paleta em trios">
        <View style={styles.wrap}>
          {TRIOS.map((name) => (
            <View key={name} style={styles.swatch}>
              <View style={styles.trio}>
                {(['l', 'b', 's'] as const).map((k) => (
                  <View key={k} style={[styles.trioCell, { backgroundColor: primitives[name][k] }]} />
                ))}
              </View>
              <OutlinedText variant="caption" color={semantic.text.onApp}>
                {name}
              </OutlinedText>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Tipografia">
        <Glossy tone={primitives.cream} depth="panel" radius={radius.panel} contentStyle={styles.panel}>
          <Texture kind="paper" />
          {(Object.keys(textVariants) as (keyof typeof textVariants)[]).map((v) => (
            <OutlinedText key={v} variant={v}>
              {v} · Volte todo dia
            </OutlinedText>
          ))}
        </Glossy>
        <OutlinedText variant="display" outline={primitives.cyan.s} step={3}>
          Level Up!
        </OutlinedText>
      </Section>

      <Section title="Superfície glossy · toque para pressionar">
        <View style={styles.wrap}>
          {INTENTS.map((intent) => (
            <PressSample key={intent} intent={intent} />
          ))}
          <Glossy tone={semantic.action.disabled} flat contentStyle={styles.button}>
            <OutlinedText variant="label" outline={semantic.action.disabled.s}>
              off
            </OutlinedText>
          </Glossy>
        </View>
      </Section>

      <Section title="Brilho · um por tela">
        <Glow kind="ready" radius={component.button.xl.r}>
          <Glossy
            tone={semantic.action.primary}
            radius={component.button.xl.r}
            contentStyle={styles.buttonXl}>
            <OutlinedText variant="label" outline={semantic.action.primary.s}>
              Jogar
            </OutlinedText>
          </Glossy>
        </Glow>
      </Section>

      <Section title="Ícones · sobre cor e sobre creme">
        <View style={styles.wrap}>
          {UI_ICONS.map(([name, tone]) => (
            <Glossy
              key={name}
              tone={primitives[tone]}
              depth="chip"
              radius={component.iconBtn.r}
              contentStyle={styles.iconBlock}>
              <Icon name={name} outline={primitives[tone].s} />
            </Glossy>
          ))}
        </View>
        <Glossy tone={primitives.cream} depth="chip" radius={radius.slot} contentStyle={styles.row}>
          {categories.map((c) => (
            <Icon key={c} name={icon.category[c]} size={32} />
          ))}
        </Glossy>
      </Section>

      <Section title="Gema">
        <View style={[styles.row, styles.center]}>
          {GEM_SIZES.map((s) => (
            <GemIcon key={s} size={s} />
          ))}
          <OutlinedText variant="counter" color={semantic.text.onApp}>
            {formatCompact(2840)} · {formatCompact(18000)} · {formatCompact(3_400_000)}
          </OutlinedText>
        </View>
      </Section>

      <Section title="Materiais">
        <View style={styles.wrap}>
          {MATERIALS.map(([kind, tone]) => (
            <Glossy
              key={kind}
              tone={primitives[tone]}
              depth="card"
              radius={radius.card}
              contentStyle={styles.material}>
              <Texture kind={kind} />
              <OutlinedText variant="caption" outline={primitives[tone].s}>
                {kind}
              </OutlinedText>
            </Glossy>
          ))}
        </View>
      </Section>

      <Section title="Isométrico · vitrine">
        <View style={styles.row}>
          {categories.map((c, i) => (
            <IsoBox
              key={c}
              size={64}
              pieces={[
                { w: 52, d: 38, h: 30 + i * 6, tone: semantic.category[c] },
                { w: 28, d: 18, h: 8, z: 30 + i * 6, tone: primitives.cream },
              ]}
            />
          ))}
        </View>
      </Section>

      <ComponentsShowcase Section={Section} />
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <OutlinedText variant="title" outline={primitives.app.bgDeep}>
        {title}
      </OutlinedText>
      {children}
    </View>
  );
}

function PressSample({ intent }: { intent: ActionIntent }) {
  const [pressed, setPressed] = useState(false);
  const tone = semantic.action[intent];
  return (
    <Pressable onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)}>
      <Glossy tone={tone} pressed={pressed} contentStyle={styles.button}>
        <OutlinedText variant="label" outline={tone.s}>
          {intent}
        </OutlinedText>
      </Glossy>
    </Pressable>
  );
}

const TRIOS: TrioName[] = [
  'cyan',
  'gold',
  'green',
  'red',
  'purple',
  'crimson',
  'pink',
  'wood',
  'cream',
  'gray',
];
const INTENTS = (Object.keys(semantic.action) as ActionIntent[]).filter((i) => i !== 'disabled');
const UI_ICONS: [IconName, TrioName][] = [
  ['house', 'gold'],
  ['shopping-bag', 'gold'],
  ['gamepad-2', 'green'],
  ['play', 'cyan'],
  ['x', 'red'],
  ['pause', 'crimson'],
  ['lock', 'gray'],
  ['gift', 'pink'],
  ['settings', 'wood'],
  ['infinity', 'purple'],
];
const GEM_SIZES: GemSize[] = ['xs', 'sm', 'md', 'lg'];
const MATERIALS: [TextureKind, TrioName][] = [
  ['paper', 'cream'],
  ['wood', 'wood'],
  ['stone', 'gray'],
];

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: primitives.app.bg },
  content: { paddingHorizontal: space.edge.screen, gap: space.gap.card },
  section: { gap: space.gap.group },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.gap.group },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.gap.inline, padding: space.xs },
  center: { alignItems: 'center' },
  swatch: { alignItems: 'center', gap: space.xxs },
  trio: { flexDirection: 'row', borderRadius: radius.badge, overflow: 'hidden' },
  trioCell: { width: space.lg, height: space.xl },
  panel: { padding: space.inset.panel, gap: space.xxs },
  button: {
    height: component.button.lg.h,
    paddingHorizontal: component.button.lg.px,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonXl: {
    height: component.button.xl.h,
    paddingHorizontal: component.button.xl.px,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBlock: {
    width: component.iconBtn.lg,
    height: component.iconBtn.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  material: {
    width: component.card.w,
    height: component.card.w,
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: space.xs,
  },
});
