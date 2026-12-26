import { type Bot, idleBot, nextJump, perfectBot } from './core/bots';
import type { WorldId } from './core/catalog';
import type { RunPhase } from './core/run';
import type { Spoken } from './game/audio/voice';
import type { GameHost } from './game/host';
import type { App, ScreenName } from './ui/app';

export interface TestState {
  readonly screen: ScreenName;
  readonly world: WorldId;
  readonly level: string | null;
  readonly phase: RunPhase | null;
  readonly letterIndex: number;
  readonly collected: number;
  readonly fails: number;
  readonly easy: boolean;
  /** Ort der Figur im Segment und das Fenster des nächsten nötigen Sprungs. */
  readonly x: number;
  readonly window: { readonly from: number; readonly to: number } | null;
  readonly ticks: number;
  readonly jumps: number;
  /** So viele falsche Buchstaben wurden im laufenden Spiel berührt. */
  readonly wrong: number;
  readonly spoken: readonly Spoken[];
}

export interface TestAccess {
  state(): TestState;
  /** Der Bot tippt mit echten Eingabe-Ereignissen auf die Spielfläche. */
  autoplay(on: boolean): void;
  setSpeed(factor: number): void;
  /** Hält das Spiel an, sobald die Figur im Segment `index` diesen Ort erreicht. Für Bildschirmfotos. */
  freezeAt(index: number, x: number): void;
  release(): void;
}

declare global {
  interface Window {
    hopsabetTest?: TestAccess;
  }
}

/** Nur mit ?test=1 geladen. Liest den Zustand und spielt mit dem Solver, ändert aber keine Regeln. */
export function installTestAccess(app: App, host: GameHost): void {
  const { scene } = host;
  let bot: Bot = idleBot();
  let taps = 0;
  let freeze: { index: number; x: number } | null = null;

  scene.tickHook = (run) => {
    if (freeze && run.stage.index === freeze.index && run.body.x >= freeze.x) {
      freeze = null;
      host.setPaused(true);
      return;
    }
    if (!bot.tap(run)) return;
    taps += 1;
    // Abwechselnd Berührung und Leertaste, beide durch die echte Eingabe von Phaser.
    if (taps % 2 === 1) touch(scene.game.canvas);
    else pressSpace();
  };

  window.hopsabetTest = {
    state: () => {
      const { run } = scene;
      return {
        screen: app.screen,
        world: app.world.id,
        level: run?.level.word ?? null,
        phase: run?.phase ?? null,
        letterIndex: run?.stage.index ?? -1,
        collected: run?.collectedCount ?? 0,
        fails: run?.fails ?? 0,
        easy: run?.stage.easy ?? false,
        x: run?.body.x ?? 0,
        window: run?.phase === 'run' ? nextJump(run) : null,
        ticks: run?.ticks ?? 0,
        jumps: taps,
        wrong: scene.wrongCount,
        spoken: app.voice.log,
      };
    },
    autoplay: (on) => {
      bot = on ? perfectBot() : idleBot();
    },
    setSpeed: (factor) => {
      scene.speed = factor;
    },
    freezeAt: (index, x) => {
      freeze = { index, x };
    },
    release: () => {
      host.setPaused(false);
    },
  };
}

function touch(canvas: HTMLCanvasElement): void {
  const box = canvas.getBoundingClientRect();
  const at = { bubbles: true, cancelable: true, clientX: box.width / 2, clientY: box.height * 0.6, button: 0 };
  canvas.dispatchEvent(new MouseEvent('mousedown', { ...at, buttons: 1 }));
  canvas.dispatchEvent(new MouseEvent('mouseup', { ...at, buttons: 0 }));
}

function pressSpace(): void {
  const init = { key: ' ', code: 'Space', keyCode: 32, which: 32, bubbles: true, cancelable: true };
  window.dispatchEvent(new KeyboardEvent('keydown', init));
  window.dispatchEvent(new KeyboardEvent('keyup', init));
}
