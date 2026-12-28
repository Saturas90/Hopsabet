import type { Art } from '../art/svg';

/** So sieht der Boden aus. Jede Art bringt ihre eigenen Farben mit, gezeichnet wird in src/game/ground.ts. */
export type GroundStyle =
  /** Heller Rand, darunter Mondgestein mit Kratern. */
  | { readonly kind: 'moon'; readonly rim: number; readonly body: number; readonly deep: number; readonly crater: number }
  /** Schiene auf Schwellen und Schotter, darunter Erde. */
  | {
      readonly kind: 'track';
      readonly rail: number;
      readonly railShade: number;
      readonly sleeper: number;
      readonly ballast: number;
      readonly pebbles: readonly [number, number];
      readonly earth: number;
      readonly earthSpot: number;
    }
  /** Startbahn mit weißer Mittellinie, darunter Kies und Erde. */
  | {
      readonly kind: 'runway';
      readonly edge: number;
      readonly asphalt: number;
      readonly mark: number;
      readonly gravel: number;
      readonly earth: number;
      readonly earthSpot: number;
    };

/** So sieht aus, worauf man springen kann. Gezeichnet in src/game/platforms.ts. */
export type PlatformStyle =
  /** Schwebende Platte. */
  | { readonly kind: 'hover'; readonly top: number; readonly side: number; readonly glow: number }
  /** Waggon auf dem Nachbargleis, die Figur fährt davor vorbei oder springt auf sein Dach. */
  | {
      readonly kind: 'wagon';
      readonly bodies: readonly (readonly [body: number, shade: number])[];
      readonly roof: number;
      readonly frame: number;
      readonly wheel: number;
      readonly hub: number;
    }
  /** Schwebende Wolke mit flacher Oberseite. Der Rand hebt sie von den Wolken am Himmel ab. */
  | { readonly kind: 'cloud'; readonly top: number; readonly side: number; readonly outline: number };

/**
 * Alles, was eine Spielwelt ausmacht: Farben und Zeichnungen. Regeln,
 * Buchstaben und Anlautbilder bleiben bei jedem Thema gleich.
 */
export interface Theme {
  readonly id: string;
  readonly colors: {
    /** Himmel von oben nach unten. */
    readonly sky: readonly [string, string, string];
    readonly ground: GroundStyle;
    readonly platform: PlatformStyle;
    /** Tiefe in den Löchern. Sie beginnt bei `top` unter der Lauffläche, damit sie nicht über runde Kanten schaut. */
    readonly hole: { readonly color: number; readonly alpha: number; readonly top: number };
    /** Streifen am Boden, der beim Tipp-Hinweis zeigt, wo gesprungen wird. */
    readonly tapZone: number;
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
      /** Schrift direkt auf dem Himmel. */
      readonly text: string;
      /** Wortleiste und Abdunkeln hinter Tafeln, als "rot grün blau". */
      readonly shade: string;
    };
  };
  /** Die Figur läuft auf zwei Stiefeln, rollt auf zwei Rädern mit Kuppelstange oder auf einem Fahrwerk, das sie im Flug einzieht. */
  readonly gait: 'legs' | 'wheels' | 'gear';
  /** Hier steigt Rauch auf, gemessen ab der Mitte der Füße. */
  readonly chimney: { readonly x: number; readonly y: number } | null;
  /** Propeller von der Seite. Seine Mitte wird gemessen wie der Schornstein. */
  readonly propeller: { readonly art: Art; readonly x: number; readonly y: number } | null;
  /** Klang, wenn das Wort fertig ist. */
  readonly cheer: 'fanfare' | 'whistle' | 'gong';
  /** Deckkraft der Dinge am Himmel. */
  readonly floaterAlpha: number;
  readonly art: {
    /** Körper der Figur ohne Beine oder Räder. Unterkante = Ansatz der Beine. */
    readonly hero: Art;
    /** Dieselbe Figur mit geschlossenen Augen. */
    readonly heroBlink: Art;
    /** Stiefel oder Rad. */
    readonly foot: Art;
    /** Rückstoß beim Springen. */
    readonly thrust: Art;
    /** Die ganze Figur für Menüs. */
    readonly heroFull: Art;
    readonly heroSleeping: Art;
    readonly stone: Art;
    /** Wegweiser auf der Flugbahn und Funken beim Einsammeln. */
    readonly spark: Art;
    /** Himmel hinten und vorn, beide nahtlos kachelbar. */
    readonly skyFar: Art;
    readonly skyNear: Art;
    /** Horizont, waagerecht nahtlos kachelbar. */
    readonly hills: Art;
    /** Drei Dinge, die langsam vorbeiziehen. */
    readonly floaters: readonly Art[];
    /** Hintergrund der Bildkarte auf dem Startbild, 250 × 200. Die Figur steht davor. */
    readonly card: Art;
    /** Bild für ein Level in der Übersicht, n zählt ab 0 durch alle Stufen. */
    readonly levelTile: (n: number) => Art;
  };
}
