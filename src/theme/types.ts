import type { Art } from '../art/svg';

/**
 * Alles, was eine Spielwelt ausmacht: Farben und Zeichnungen. Regeln, Level,
 * Buchstaben und Anlautbilder bleiben bei jedem Thema gleich.
 */
export interface Theme {
  readonly id: string;
  readonly colors: {
    /** Himmel von oben nach unten. */
    readonly sky: readonly [string, string, string];
    readonly groundRim: number;
    readonly ground: number;
    readonly groundDeep: number;
    readonly groundSpot: number;
    readonly platformTop: number;
    readonly platformSide: number;
    readonly platformGlow: number;
    readonly bubble: { readonly fill: string; readonly ring: string; readonly ink: string };
    readonly confetti: readonly number[];
    /** Oberfläche der Menüs, wird zu CSS-Variablen. */
    readonly ui: {
      readonly panel: string;
      readonly button: string;
      readonly buttonShade: string;
      readonly buttonInk: string;
      readonly accent: string;
      readonly accentShade: string;
      readonly good: string;
      readonly muted: string;
      readonly text: string;
    };
  };
  readonly art: {
    /** Körper der Figur ohne Beine. Unterkante = Ansatz der Beine. */
    readonly hero: Art;
    /** Dieselbe Figur mit geschlossenen Augen. */
    readonly heroBlink: Art;
    readonly boot: Art;
    readonly flame: Art;
    /** Die ganze Figur für Menüs. */
    readonly heroFull: Art;
    readonly heroSleeping: Art;
    readonly stone: Art;
    /** Nahtlos kachelbar. */
    readonly starsFar: Art;
    readonly starsNear: Art;
    readonly hills: Art;
    readonly planets: readonly Art[];
    /** Bild für ein Level in der Übersicht, n = 0 bis 11. */
    readonly levelTile: (n: number) => Art;
  };
}
