import {
  ALargeSmall,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bomb,
  Bug,
  Check,
  CircleCheck,
  ChevronLeft,
  CircleQuestionMark,
  Flame,
  Gamepad2,
  Copy,
  Droplet,
  Gem,
  Gift,
  Grid3x3,
  Heart,
  Hourglass,
  House,
  Image,
  Infinity as InfinityIcon,
  Info,
  Languages,
  Layers,
  Leaf,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  Lightbulb,
  Lock,
  MessageSquare,
  Package,
  PartyPopper,
  Pause,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  SearchX,
  Settings,
  ShoppingBag,
  Shuffle,
  Spade,
  Sparkles,
  Table2,
  Star,
  Trophy,
  Undo2,
  User,
  Volume2,
  WandSparkles,
  WholeWord,
  WifiOff,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { icon as iconTokens, semantic, stroke } from '../tokens';

/** Lucide names used by the design (sections 09, 13 `icon.ui` / `icon.category`, powers, feedback). */
const ICONS = {
  'a-large-small': ALargeSmall,
  'arrow-down': ArrowDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  bomb: Bomb,
  bug: Bug,
  check: Check,
  'circle-check': CircleCheck,
  copy: Copy,
  'chevron-left': ChevronLeft,
  'circle-help': CircleQuestionMark,
  flame: Flame,
  'gamepad-2': Gamepad2,
  droplet: Droplet,
  gem: Gem,
  gift: Gift,
  'grid-3x3': Grid3x3,
  heart: Heart,
  hourglass: Hourglass,
  house: House,
  image: Image,
  infinity: InfinityIcon,
  info: Info,
  languages: Languages,
  layers: Layers,
  leaf: Leaf,
  'layout-dashboard': LayoutDashboard,
  'layout-grid': LayoutGrid,
  'life-buoy': LifeBuoy,
  lightbulb: Lightbulb,
  lock: Lock,
  'message-square': MessageSquare,
  package: Package,
  'party-popper': PartyPopper,
  pause: Pause,
  play: Play,
  plus: Plus,
  puzzle: Puzzle,
  'rotate-ccw': RotateCcw,
  'search-x': SearchX,
  settings: Settings,
  'shopping-bag': ShoppingBag,
  shuffle: Shuffle,
  spade: Spade,
  sparkles: Sparkles,
  'table-2': Table2,
  star: Star,
  trophy: Trophy,
  'undo-2': Undo2,
  user: User,
  'volume-2': Volume2,
  'wand-sparkles': WandSparkles,
  'whole-word': WholeWord,
  'wifi-off': WifiOff,
  x: X,
  zap: Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export type IconProps = {
  name: IconName;
  /** 24, 32 or 48 (`icon.sizes`). */
  size?: number;
  /** The S tone of the coloured block behind: draws the icon white with a 2px outline in it. */
  outline?: string;
  /** Icon colour when not outlined. Defaults to the cream ink. */
  color?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * UI icon (section 09): Lucide, 3px round stroke. On colour it is white with a 2px outline in S;
 * on cream it uses the text brown.
 */
export function Icon({ name, size = iconTokens.sizes.sm, outline, color, style }: IconProps) {
  const Glyph = ICONS[name];
  // Lucide draws on a 24-unit grid. The design's 3px stroke is measured on the 40px safe area of the 48px box.
  const line = (iconTokens.stroke * 24) / iconTokens.safe;

  if (!outline) {
    return (
      <View style={style}>
        <Glyph size={size} color={color ?? semantic.text.onCream} strokeWidth={line} />
      </View>
    );
  }

  // On colour: white glyph over a copy in S, a little thicker and dropped by `onColor.dropShadow.y`
  // (the design's `invert(1)` + S shadow), which reads as the 2px outline without filling small shapes.
  const edge = (stroke.textSmall * 24) / size;
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Glyph
        size={size}
        color={outline}
        strokeWidth={line + edge}
        style={[StyleSheet.absoluteFill, { transform: [{ translateY: iconTokens.onColor.dropShadow.y }] }]}
      />
      <Glyph size={size} color={color ?? iconTokens.onColor.color} strokeWidth={line} />
    </View>
  );
}
