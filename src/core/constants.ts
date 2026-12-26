/**
 * Maße und Kräfte des Spiels. Der Kern rechnet nur mit ganzen Zahlen:
 * waagerecht in Weltpunkten, senkrecht in 1/256 Weltpunkten, zeitlich in Ticks.
 */
export const TICKS_PER_SECOND = 60;

/** Unterteilung eines Weltpunkts für die senkrechte Bewegung. */
export const SUB = 256;

/** Weltpunkte pro Tick. Die Figur läuft immer gleich schnell. */
export const RUN_SPEED = 4;

/** Beides in 1/256 Weltpunkten (pro Tick bzw. pro Tick²). Ergibt rund 0,9 s Flug und 128 Punkte Höhe. */
export const JUMP_VELOCITY = 2349;
export const GRAVITY = 87;

/** Trefferfläche der Figur. x ist die Mitte, y sind die Füße. */
export const HERO_HALF_WIDTH = 18;
export const HERO_HEIGHT = 60;
/** Halbe Breite der Füße: So viel darf über eine Kante ragen. */
export const FOOT_HALF_WIDTH = 14;

/** So lange trägt die Luft hinter einer Kante, und so lange darf dort noch gesprungen werden. */
export const COYOTE_TICKS = 6;
/** So lange vor der Landung merkt sich das Spiel einen Tipp. */
export const BUFFER_TICKS = 8;

/** Halbe Kantenlänge der Trefferfläche eines Buchstabens. */
export const LETTER_HALF = 28;
/**
 * Bei falschen Buchstaben ist sie viel kleiner: Nur wer sie wirklich trifft, hat
 * sie gewählt. So lässt sich der richtige nehmen, ohne den falschen zu streifen.
 */
export const DECOY_HALF = 10;
/** Trefferfläche eines Steins. */
export const STONE_HALF_WIDTH = 14;
export const STONE_HEIGHT = 28;

/** Länge eines ganzen Sprungs auf flachem Boden in Ticks. */
export const AIR_TICKS = 55;

/** Am Anfang und am Ende jedes Segments ist der Boden mindestens so weit flach und leer. */
export const FLAT_START = 240;
export const FLAT_END = 240;

/** Jeder nötige Sprung lässt mindestens so lange Zeit: 18 Ticks = 300 ms. */
export const MIN_WINDOW_TICKS = 18;

/** Nach so vielen Fehlversuchen kommt die leichte Fassung mit Tipp-Hinweis. */
export const FAILS_UNTIL_EASY = 2;

/** Dauer von Sturz und Rückflug an den Segmentanfang. */
export const DOWN_TICKS = 42;
export const RETURN_TICKS = 42;
