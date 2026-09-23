import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Glossy } from '../primitives/glossy';
import { OutlinedText } from '../primitives/outlined-text';
import { Texture } from '../primitives/texture';
import { component, layout, primitives, radius, space, stroke } from '../tokens';
import { IconButton } from './icon-button';

/** Title tab colour by message: warning red, offer purple, success green, info cyan, reward gold. */
export type PopupIntent = 'warning' | 'offer' | 'success' | 'info' | 'reward';

const TAB = {
  warning: primitives.red,
  offer: primitives.purple,
  success: primitives.green,
  info: primitives.cyan,
  reward: primitives.gold,
} as const;

export type PopupProps = {
  title: string;
  intent?: PopupIntent;
  onClose?: () => void;
  /** The single primary action (and, at most, one secondary next to it). */
  actions?: ReactNode;
  children: ReactNode;
};

/**
 * Popup (section 05): wood frame, cream core, a title tab coloured by the message, a red X outside the corner,
 * and one primary button. The backdrop/scrim and the panel motion belong to the route that shows it.
 */
export function Popup({ title, intent = 'info', onClose, actions, children }: PopupProps) {
  const p = layout.popup;
  const tab = TAB[intent];
  return (
    <View style={[styles.wrap, { width: p.width, paddingTop: p.tabOverlap }]}>
      <Glossy
        tone={primitives.wood}
        depth="panel"
        radius={component.popup.r}
        contentStyle={[styles.frame, { padding: component.popup.pad, paddingTop: component.popup.padTop }]}>
        <Texture kind="wood" />
        <View style={styles.core}>
          <Texture kind="paper" />
          {children}
        </View>
        {actions && <View style={styles.actions}>{actions}</View>}
      </Glossy>

      <View style={styles.tabWrap} pointerEvents="none">
        <Glossy
          tone={tab}
          depth="chip"
          step={4}
          radius={radius.slot}
          contentStyle={[styles.tab, { height: p.tabHeight }]}>
          <OutlinedText variant="title" outline={tab.s} style={styles.tabText} numberOfLines={1}>
            {title}
          </OutlinedText>
        </Glossy>
      </View>

      {onClose && (
        <View style={[styles.close, { top: p.tabOverlap - 16, right: p.closeOffset }]}>
          <IconButton
            icon="x"
            intent="danger"
            size="sm"
            round
            onPress={onClose}
            accessibilityLabel="Fechar"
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
    borderRadius: radius.button,
    borderWidth: stroke.border,
    borderColor: primitives.cream.s,
    backgroundColor: primitives.cream.l,
    boxShadow: 'inset 0 3px 0 rgba(255,255,255,.8)',
    padding: space.md - 2,
    alignItems: 'center',
    gap: space.xs,
    overflow: 'hidden',
  },
  actions: { flexDirection: 'row', gap: layout.popup.actionGap, marginTop: space.xxs },
  tabWrap: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  tab: { paddingHorizontal: space.lg - 2, justifyContent: 'center' },
  tabText: { fontSize: 17, lineHeight: 22 },
  close: { position: 'absolute' },
});
