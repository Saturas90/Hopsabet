import Phaser from 'phaser';
import { letterBubbleArt } from '../art/glyphs';
import { ICONS } from '../art/icons';
import type { Art } from '../art/svg';
import type { Level } from '../core/level';
import type { Theme } from '../theme/types';
import { type PlayListener, PlayScene } from './play-scene';
import { textureKey, Textures } from './textures';

/** Mehr als doppelte Auflösung sieht niemand, kostet aber viel Rechenzeit. */
const MAX_PIXEL_RATIO = 2;

/** Hält das Phaser-Spiel und passt es an den Bildschirm an. */
export class GameHost {
  /** Das zuletzt verlangte Thema. Sind seine Texturen da, zeigt es auch die Spielwelt. */
  private wanted: Theme;

  private constructor(
    private readonly game: Phaser.Game,
    readonly scene: PlayScene,
    private readonly textures: Textures,
    theme: Theme,
    private readonly parent: HTMLElement,
    private readonly pixelRatio: number,
  ) {
    this.wanted = theme;
  }

  static async create(parent: HTMLElement, theme: Theme): Promise<GameHost> {
    const pixelRatio = Math.min(MAX_PIXEL_RATIO, Math.max(1, window.devicePixelRatio));
    const longSide = Math.max(window.innerWidth, window.innerHeight);
    const texelsPerUnit = Math.min(3, Math.max(1.5, Math.ceil((longSide / 900) * pixelRatio * 2) / 2));
    const scene = new PlayScene(theme, { pixelRatio, texel: 1 / texelsPerUnit });

    const game = await new Promise<Phaser.Game>((resolve) => {
      new Phaser.Game({
        type: Phaser.AUTO,
        parent,
        banner: false,
        backgroundColor: theme.colors.sky[0],
        audio: { noAudio: true },
        disableContextMenu: true,
        input: { activePointers: 3 },
        scale: {
          mode: Phaser.Scale.NONE,
          width: Math.max(1, parent.clientWidth) * pixelRatio,
          height: Math.max(1, parent.clientHeight) * pixelRatio,
          zoom: 1 / pixelRatio,
        },
        callbacks: { postBoot: resolve },
      });
    });

    const textures = new Textures(game.textures, texelsPerUnit);
    await textures.addAll({
      hand: ICONS.hand,
      smoke: { w: 20, h: 20, body: '<circle cx="10" cy="10" r="9.500" fill="#fff"/>' },
      confetti: { w: 12, h: 8, body: '<rect width="12" height="8" rx="2" fill="#fff"/>' },
      ...themeTextures(theme),
    });

    const host = new GameHost(game, scene, textures, theme, parent, pixelRatio);
    await new Promise<void>((resolve) => {
      game.scene.add('play', scene, true);
      if (scene.sys.isActive()) resolve();
      else scene.events.once(Phaser.Scenes.Events.CREATE, () => resolve());
    });
    new ResizeObserver(() => host.fit()).observe(parent);
    host.fit();
    host.setPaused(true);
    return host;
  }

  /** Lädt die Texturen eines Themas und zeigt es. Bei schnellem Wechsel gewinnt das letzte. */
  async useTheme(theme: Theme): Promise<void> {
    this.wanted = theme;
    await this.textures.addAll(themeTextures(theme));
    if (this.wanted === theme) this.scene.useTheme(theme);
  }

  async play(level: Level, theme: Theme, listener: PlayListener): Promise<void> {
    const letters = new Set<string>();
    for (const { letter, normal, easy } of level.segments) {
      for (const l of [letter, ...normal.decoys.map((d) => d.letter), ...easy.decoys.map((d) => d.letter)]) letters.add(l);
    }
    await Promise.all([
      this.useTheme(theme),
      this.textures.addAll(
        Object.fromEntries([...letters].map((l) => [textureKey(theme, `letter-${l}`), letterBubbleArt(l, theme.colors.bubble)])),
      ),
    ]);
    // Inzwischen ist jemand in die andere Welt gewechselt.
    if (this.wanted !== theme) return;
    this.scene.start(level, listener);
    this.setPaused(false);
  }

  stop(): void {
    this.scene.clear();
    this.setPaused(true);
  }

  /** Angehalten steht auch die Zeichenschleife, das spart Strom. */
  setPaused(paused: boolean): void {
    this.scene.halted = paused;
    this.game.events.off(Phaser.Core.Events.POST_RENDER, this.sleep);
    this.game.resume();
    if (paused) this.game.events.once(Phaser.Core.Events.POST_RENDER, this.sleep);
  }

  private readonly sleep = (): void => {
    this.game.pause();
  };

  relayout(): void {
    this.scene.layout();
  }

  private fit(): void {
    const width = Math.round(this.parent.clientWidth * this.pixelRatio);
    const height = Math.round(this.parent.clientHeight * this.pixelRatio);
    if (width < 1 || height < 1) return;
    if (width === this.game.scale.width && height === this.game.scale.height) return;
    this.game.scale.resize(width, height);
    // Wird das Gerät in der Pause gedreht, muss das Bild trotzdem einmal neu entstehen.
    if (this.scene.halted) this.setPaused(true);
  }
}

/** Alle Texturen, die ein Thema für die Spielwelt braucht. Die Buchstaben kommen erst mit dem Level. */
function themeTextures(theme: Theme): Record<string, Art> {
  const { art, colors } = theme;
  const { hero, heroBlink, foot, thrust, stone, spark, skyFar, skyNear, hills } = art;
  const sky: Art = {
    w: 8,
    h: 512,
    body:
      `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colors.sky[0]}"/>` +
      `<stop offset=".55" stop-color="${colors.sky[1]}"/><stop offset="1" stop-color="${colors.sky[2]}"/></linearGradient></defs>` +
      '<rect width="8" height="512" fill="url(#s)"/>',
  };
  const parts: Record<string, Art> = { sky, hero, heroBlink, foot, thrust, stone, spark, skyFar, skyNear, hills };
  if (theme.propeller) parts.propeller = theme.propeller.art;
  art.floaters.forEach((floater, i) => (parts[`floater-${i}`] = floater));
  return Object.fromEntries(Object.entries(parts).map(([part, drawing]) => [textureKey(theme, part), drawing]));
}
