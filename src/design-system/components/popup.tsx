import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { Texture } from '../primitives/texture';
import { component, layout, popupArt, roles, space, stroke } from '../tokens';
import { Button, type ButtonIntent, type ButtonSize } from './button';
import { IconButton } from './icon-button';

/** Title tab colour by message: warning red, offer purple, success green, info cyan, reward gold. */
export type PopupIntent = keyof typeof roles.popupTab;

export type PopupAction = {
  label: string;
  intent?: ButtonIntent;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** Popup buttons are `md`; the end-of-match JOGAR DE NOVO is the screen's main button (`lg`). */
  size?: ButtonSize;
  /** The one thing ready to tap on the screen (end of match). */
  glow?: boolean;
  /** "Brilho passando" on the featured purchase or claim (RESGATAR, R$ 14,90). */
  shine?: boolean;
};

export type PopupProps = {
  title: string;
  intent?: PopupIntent;
  onClose?: () => void;
  /** Content on the wood frame, above the cream core (end-of-match medals). */
  header?: ReactNode;
  /** A rewarded-ad offer shown above the primary, always cyan with the prize on it ("▶ ×2 GEMAS"). */
  offer?: Omit<PopupAction, 'intent' | 'glow' | 'shine'>;
  /** The one main action of the popup (section 05: "Um botão principal por popup"). */
  primary?: PopupAction;
  /**
   * Optional second action below it: wood ("AGORA NÃO", "VOLTAR") by default, or gold when it is the
   * alternative price of the same thing ("800 gemas" next to "▶ 24 horas").
   */
  secondary?: Omit<PopupAction, 'intent'> & { intent?: 'secondary' | 'purchase' | 'ad' };
  /** Extra row under the actions (end of match: HUB · OUTRO JOGO). */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Popup (section 05): wood frame, cream core, a title tab coloured by the message, a red X outside the corner,
 * and one primary button. The backdrop/scrim and the panel motion belong to the route that shows it.
 */
export function Popup({
  title,
  intent = 'info',
  onClose,
  header,
  offer,
  primary,
  secondary,
  footer,
  children,
}: PopupProps) {
  const p = layout.popup;
  const tab = roles.popupTab[intent];
  const frame = roles.material.wood;
  const cream = roles.material.cream;
  return (
    <View
      style={[
        styles.wrap,
        {
          width: p.width + popupArt.touchMargin * 2,
          paddingTop: p.tabOverlap,
          paddingHorizontal: popupArt.touchMargin,
        },
      ]}>
      <Glossy
        tone={frame}
        depth="panel"
        radius={component.popup.r}
        contentStyle={[styles.frame, { padding: component.popup.pad, paddingTop: component.popup.padTop }]}>
        <Texture kind="wood" />
        {header}
        <View style={[styles.core, { borderColor: cream.s }]}>
          <LinearGradient colors={[cream.l, cream.b]} style={StyleSheet.absoluteFill} />
          {children}
        </View>
        {(offer || primary || secondary) && (
          <View style={styles.actions}>
            {offer && <Button size="md" {...offer} intent="ad" fullWidth />}
            {primary && <Button size="md" {...primary} fullWidth />}
            {secondary && <Button intent="secondary" size="md" {...secondary} fullWidth />}
          </View>
        )}
        {footer}
      </Glossy>

      <View style={styles.tabWrap} pointerEvents="none">
        <Glossy
          tone={tab}
          depth="chip"
          step={popupArt.tab.step}
          radius={popupArt.tab.r}
          contentStyle={[styles.tab, { height: p.tabHeight }]}>
          <OutlinedText variant="title" outline={tab.s} style={styles.tabText} numberOfLines={1}>
            {title}
          </OutlinedText>
        </Glossy>
      </View>

      {onClose && (
        <View
          style={[styles.close, { top: popupArt.close.top, right: popupArt.touchMargin + p.closeOffset }]}>
          <IconButton
            icon="x"
            intent="danger"
            size="sm"
            round
            onPress={onClose}
            accessibilityLabel={copy.ds.close}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', alignSelf: 'center' },
  frame: { gap: layout.popup.bodyGap },
  core: {
    borderRadius: popupArt.core.r,
    borderWidth: stroke.border,
    boxShadow: popupArt.core.shine,
    padding: popupArt.core.pad,
    alignItems: 'center',
    gap: space.xs,
    overflow: 'hidden',
  },
  actions: { gap: layout.popup.actionGap, marginTop: space.xxs },
  tabWrap: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  tab: { paddingHorizontal: popupArt.tab.padX, justifyContent: 'center' },
  tabText: { fontSize: popupArt.tab.font, lineHeight: popupArt.tab.lineHeight },
  close: { position: 'absolute' },
});
