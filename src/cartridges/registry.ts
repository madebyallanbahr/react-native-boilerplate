import { demo } from './demo';
import { numeros } from './numeros';
import { palavras } from './palavras';
import type { CartridgeDefinition } from './types';

/**
 * Registered cartridges by route id (`/partida/<id>`). A game in the hub catalog is playable only once it
 * is registered here. `demo` exists in development only, to exercise the match shell.
 */
const REGISTRY: Record<string, CartridgeDefinition> = {
  palavras,
  numeros,
  ...(__DEV__ ? { demo } : {}),
};

export const getCartridge = (id: string): CartridgeDefinition | undefined => REGISTRY[id];
