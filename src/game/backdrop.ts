import type Phaser from 'phaser';
import type { Theme } from '../theme/types';
import { textureKey } from './textures';

/** Himmel, Sterne oder Wolken, vorbeiziehende Dinge und Hügel hinter der Spielwelt. Zieht langsamer vorbei als der Boden. */
export class Backdrop {
  private readonly sky: Phaser.GameObjects.Image;
  private readonly far: Phaser.GameObjects.TileSprite;
  private readonly near: Phaser.GameObjects.TileSprite;
  private readonly hills: Phaser.GameObjects.TileSprite;
  private readonly floaters: readonly Phaser.GameObjects.Image[];
  private width = 1;
  private height = 1;
  private unit = 1;

  constructor(
    scene: Phaser.Scene,
    theme: Theme,
    private readonly texel: number,
  ) {
    const tiles = (part: string): Phaser.GameObjects.TileSprite => scene.add.tileSprite(0, 0, 16, 16, textureKey(theme, part)).setOrigin(0);
    this.sky = scene.add.image(0, 0, textureKey(theme, 'sky')).setOrigin(0);
    this.far = tiles('skyFar');
    this.near = tiles('skyNear');
    this.floaters = theme.art.floaters.map((_, i) => scene.add.image(0, 0, textureKey(theme, `floater-${i}`)).setAlpha(theme.floaterAlpha));
    this.hills = tiles('hills').setOrigin(0, 1);
  }

  destroy(): void {
    for (const part of [this.sky, this.far, this.near, ...this.floaters, this.hills]) part.destroy();
  }

  /** `unit` = Bildschirmpixel pro Weltpunkt. */
  resize(width: number, height: number, unit: number, groundY: number): void {
    this.width = width;
    this.height = height;
    this.unit = unit;
    this.sky.setDisplaySize(width, height);
    const tile = this.texel * unit;
    for (const layer of [this.far, this.near]) layer.setSize(width, height).setTileScale(tile);
    this.hills.setPosition(0, groundY + 24 * unit).setSize(width, 220 * unit).setTileScale(tile);
  }

  update(cameraX: number): void {
    const shift = (layer: Phaser.GameObjects.TileSprite, factor: number): void => {
      layer.tilePositionX = (cameraX * factor) / this.texel;
    };
    shift(this.far, 0.03);
    shift(this.near, 0.08);
    shift(this.hills, 0.22);
    const span = this.width + 260 * this.unit;
    this.floaters.forEach((floater, i) => {
      const raw = this.width * (0.2 + i * 0.37) - cameraX * this.unit * (0.035 + i * 0.014);
      floater.setPosition((((raw % span) + span) % span) - 130 * this.unit, this.height * (0.3 + ((i * 7) % 3) * 0.075));
      floater.setScale(this.texel * this.unit * 0.8);
    });
  }
}
