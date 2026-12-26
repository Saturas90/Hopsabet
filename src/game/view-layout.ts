/** Verteilt die Spielwelt auf den Bildschirm. Reine Rechnung, ohne Phaser prüfbar. */
export interface ViewLayout {
  /** CSS-Pixel pro Weltpunkt. */
  readonly zoom: number;
  /** Bodenlinie in CSS-Pixeln von oben. */
  readonly groundY: number;
  /** Abstand der Figur vom linken Rand in CSS-Pixeln. */
  readonly heroX: number;
}

/** So hoch über dem Boden spielt sich alles ab: höchste Plattform, höchster Sprung, höchster Buchstabe. */
export const PLAY_HEIGHT = 262;
/** Mindestens so viel Boden bleibt unten sichtbar. */
const GROUND_DEPTH = 62;

export function viewLayout(width: number, height: number, hudHeight: number): ViewLayout {
  const portrait = height > width;
  const wantedWidth = portrait ? 600 : 900;
  const zoom = Math.min(width / wantedWidth, (height - hudHeight) / (PLAY_HEIGHT + GROUND_DEPTH));
  const lowest = height - GROUND_DEPTH * zoom;
  const groundY = Math.min(lowest, Math.max(height * 0.72, hudHeight + PLAY_HEIGHT * zoom));
  return { zoom, groundY, heroX: width * (portrait ? 0.17 : 0.22) };
}
