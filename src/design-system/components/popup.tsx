import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { Texture } from '../primitives/texture';
import { component, layout, popupArt, roles, space, stroke } from '../tokens';
import { Button, type ButtonIntent } from './button';
import { IconButton } from './icon-button';

/** Title tab colour by message: warning red, offer purple, success green, info cyan, reward gold. */
export type PopupIntent = keyof typeof roles.popupTab;

export type PopupAction = { label: string; intent?: ButtonIntent; onPress: () => void; loading?: boolean };

export type PopupProps = {
  title: string;
  intent?: PopupIntent;
  onClose?: () => void;
  /** The one main action of the popup (section 05: "Um botão principal por popup"). */
  primary?: PopupAction;
  /**
   * Optional second action below it: wood ("AGORA NÃO", "VOLTAR") by default, or gold when it is the
   * alternative price of the same thing ("800 gemas" next to "▶ 24 horas").
   */
  secondary?: Omit<PopupAction, 'intent'> & { intent?: 'secondary' | 'purchase' };
  children: ReactNode;
};

/**
 * Popup (section 05): wood frame, cream core, a title tab coloured by the message, a red X outside the corner,
 * and one primary button. The backdrop/scrim and the panel motion belong to the route that shows it.
 */
export function Popup({ title, intent = 'info', onClose, primary, secondary, children }: PopupProps) {
  const p = layout.popup;
  const tab = roles.popupTab[intent];
  const frame = roles.material.wood;
  const cream = roles.material.cream;
  return (
    <View style={[styles.wrap, { width: p.width, paddingTop: p.tabOverlap }]}>
      <Glossy
        tone={frame}
        depth="panel"
        radius={component.popup.r}
        contentStyle={[styles.frame, { padding: component.popup.pad, paddingTop: component.popup.padTop }]}>
        <Texture kind="wood" />
        <View style={[styles.core, { borderColor: cream.s }]}>
          <LinearGradient colors={[cream.l, cream.b]} style={StyleSheet.absoluteFill} />
          {children}
        </View>
        {(primary || secondary) && (
          <View style={styles.actions}>
            {primary && <Button {...primary} size="md" fullWidth />}
            {secondary && <Button intent="secondary" {...secondary} size="md" fullWidth />}
          </View>
        )}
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
        <View style={[styles.close, { top: popupArt.close.top, right: p.closeOffset }]}>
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
