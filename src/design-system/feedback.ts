/**
 * Every tap responds with a sound (section 02 "Faça"). The design system cannot import services, so the app
 * registers the handler once at startup (see the game-feel skill) and pressables call `tapFeedback()`.
 */
let onTap: (() => void) | null = null;

export function setTapFeedback(handler: (() => void) | null) {
  onTap = handler;
}

export function tapFeedback() {
  onTap?.();
}
