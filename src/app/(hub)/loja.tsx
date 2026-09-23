import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/copy/pt-BR';
import {
  Button,
  component,
  flyGems,
  font,
  formatFull,
  GemIcon,
  Glossy,
  Icon,
  OutlinedText,
  Panel,
  pct,
  hubArt,
  roles,
  space,
  Tag,
  type Trio,
} from '@/design-system';
import { adForGems, adsLeftToday, buy, type BuyOutcome } from '@/economy/actions';
import { AD_SPOTS, PRODUCTS, type Sku } from '@/economy/config';
import { useMonetization } from '@/state/monetization';
import { HubScreen } from '@/ui/hub-screen';
import { SectionHeader } from '@/ui/section-header';
import { showToast } from '@/ui/toast';

type PackSku = 'gemas_punhado' | 'gemas_saco' | 'gemas_bau' | 'gemas_cofre';

/** Shop shelf (section 04 "Loja de gemas"): volume grows with value, one seal per shelf, bonus in %. */
const PACKS: { sku: PackSku; tone: keyof typeof TONES; tag?: string }[] = [
  { sku: 'gemas_punhado', tone: 'cyan' },
  { sku: 'gemas_saco', tone: 'green' },
  { sku: 'gemas_bau', tone: 'gold', tag: copy.shop.bestSeller },
  { sku: 'gemas_cofre', tone: 'purple', tag: copy.shop.bestValue },
];
const TONES = {
  cyan: roles.popupTab.info,
  green: roles.popupTab.success,
  gold: roles.popupTab.reward,
  purple: roles.popupTab.offer,
} satisfies Record<string, Trio>;

/**
 * Shop (section 04): "Sem anúncios" always on top (the only promoted real-money offer), the one-time starter
 * pack, four gem packs, and gems for ads (5 a day). No countdown offers.
 */
export default function Loja() {
  const entitlements = useMonetization((s) => s.entitlements);
  const [busy, setBusy] = useState<Sku | 'ad' | null>(null);
  // Where the gems of each offer leave from when they fly to the wallet.
  const offerGem = useRef<View>(null);
  const starterGem = useRef<View>(null);
  const adButton = useRef<View>(null);
  const [adsLeft, setAdsLeft] = useState<number>(AD_SPOTS.gemas.perDay);

  useFocusEffect(
    useCallback(() => {
      adsLeftToday('gemas').then(setAdsLeft);
    }, []),
  );

  const purchase = async (sku: Sku, from: RefObject<View | null>) => {
    setBusy(sku);
    const r: BuyOutcome = await buy(sku);
    setBusy(null);
    if (r === 'purchased') {
      showToast(copy.shop.thanks);
      flyGems(from);
    }
    if (r === 'cancelled') showToast(copy.shop.cancelled, 'info');
    if (r === 'failed') showToast(copy.shop.failed, 'warning');
  };

  const watch = async () => {
    setBusy('ad');
    const r = await adForGems();
    setBusy(null);
    adsLeftToday('gemas').then(setAdsLeft);
    if (r === 'rewarded') {
      showToast(copy.shop.adGems(AD_SPOTS.gemas.gems));
      flyGems(adButton);
    }
    if (r === 'failed') router.push({ pathname: '/anuncio-falhou', params: { acao: 'gemas' } });
  };

  const premium = roles.popupTab.offer;
  const starter = PRODUCTS.pacote_inicial;

  return (
    <HubScreen>
      <SectionHeader title={copy.shop.title} />

      <Glossy tone={premium} depth="card" radius={component.card.r} contentStyle={styles.offer}>
        <Glossy
          tone={roles.material.cream}
          depth="chip"
          step={0}
          radius={component.iconBtn.r}
          contentStyle={styles.offerIcon}>
          <View ref={offerGem} collapsable={false}>
            <Icon
              name="infinity"
              size={Math.round(component.iconBtn.lg * pct(component.iconBtn.icon))}
              color={premium.s}
            />
          </View>
        </Glossy>
        <View style={styles.flex}>
          <OutlinedText variant="title" outline={premium.s} style={styles.offerTitle}>
            {copy.shop.removeAds}
          </OutlinedText>
          <OutlinedText variant="caption" outline={premium.s}>
            {copy.shop.removeAdsSub}
          </OutlinedText>
        </View>
        {entitlements.removeAds ? (
          <Tag label={copy.shop.owned} kind="featured" />
        ) : (
          <Button
            label={PRODUCTS.sem_anuncios.price}
            intent="purchase"
            size="sm"
            shine
            loading={busy === 'sem_anuncios'}
            onPress={() => purchase('sem_anuncios', offerGem)}
          />
        )}
      </Glossy>

      {!entitlements.starterPack && (
        <View>
          <Panel material="cream" contentStyle={styles.starter}>
            <View ref={starterGem} collapsable={false}>
              <GemIcon size="lg" />
            </View>
            <View style={styles.flex}>
              <OutlinedText variant="title" style={styles.offerTitle}>
                {copy.shop.starter}
              </OutlinedText>
              <OutlinedText variant="small" color={roles.ink.soft}>
                {copy.shop.starterSub(formatFull(starter.gems), starter.hints)}
              </OutlinedText>
            </View>
            <Button
              label={starter.price}
              intent="purchase"
              size="md"
              loading={busy === 'pacote_inicial'}
              onPress={() => purchase('pacote_inicial', starterGem)}
            />
          </Panel>
          <Tag label={copy.shop.discount(starter.discount)} kind="discount" style={styles.starterTag} />
        </View>
      )}

      <View>
        <SectionHeader title={copy.shop.gems} />
        <View style={styles.packs}>
          {PACKS.map((p, i) => (
            <PackCard
              key={p.sku}
              pack={p}
              gem={hubArt.packGem[i]}
              busy={busy === p.sku}
              onBuy={(from) => purchase(p.sku, from)}
            />
          ))}
        </View>
      </View>

      <Panel material="stone" contentStyle={styles.watch}>
        <View style={styles.flex}>
          <OutlinedText variant="title" style={styles.offerTitle}>
            {copy.shop.watchTitle}
          </OutlinedText>
          <OutlinedText variant="caption" color={roles.ink.soft}>
            {adsLeft > 0 ? copy.shop.watchLeft(adsLeft, AD_SPOTS.gemas.perDay) : copy.shop.watchNone}
          </OutlinedText>
        </View>
        <View ref={adButton} collapsable={false}>
          <Button
            label={copy.shop.watchReward(AD_SPOTS.gemas.gems)}
            intent="ad"
            size="md"
            disabled={adsLeft <= 0}
            loading={busy === 'ad'}
            onPress={watch}
          />
        </View>
      </Panel>
    </HubScreen>
  );
}

/** One gem pack on the shelf; its gem is where the bought gems fly from. */
function PackCard({
  pack,
  gem,
  busy,
  onBuy,
}: {
  pack: (typeof PACKS)[number];
  gem: number;
  busy: boolean;
  onBuy: (from: RefObject<View | null>) => void;
}) {
  const gemRef = useRef<View>(null);
  const tone = TONES[pack.tone];
  const product = PRODUCTS[pack.sku];
  return (
    <View style={styles.pack}>
      <Panel material="cream" contentStyle={styles.packBody}>
        <View ref={gemRef} collapsable={false} style={styles.packGem}>
          <GemIcon size={gem} />
        </View>
        <OutlinedText variant="counter" color={tone.s}>
          {formatFull(product.gems)}
        </OutlinedText>
        <OutlinedText variant="caption" color={roles.ink.soft}>
          {'bonus' in product ? copy.shop.bonus(product.bonus) : copy.packs[pack.sku]}
        </OutlinedText>
        <Button
          label={product.price}
          intent="purchase"
          size="sm"
          fullWidth
          loading={busy}
          onPress={() => onBuy(gemRef)}
        />
      </Panel>
      {pack.tag && (
        <View style={styles.packTag} pointerEvents="none">
          <Tag label={pack.tag} kind={pack.tone === 'purple' ? 'new' : 'featured'} style={styles.center} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { alignSelf: 'center' },
  offer: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.sm },
  offerIcon: {
    width: component.iconBtn.lg,
    height: component.iconBtn.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offerTitle: { fontSize: hubArt.sectionTitle, lineHeight: hubArt.sectionTitle * font.lineHeight.snug },
  starter: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  starterTag: { position: 'absolute', top: -space.xs, right: space.sm },
  packs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  pack: { flexGrow: 1, flexBasis: '45%' },
  packBody: { alignItems: 'center', gap: space.xxs },
  packTag: { position: 'absolute', top: -space.xs, left: 0, right: 0, alignItems: 'center' },
  packGem: { height: component.gem.lg + space.xxs, justifyContent: 'center' },
  watch: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
