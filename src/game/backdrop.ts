import type Phaser from 'phaser';
import type { Theme } from '../theme/types';

/** Himmel, Sterne, Planeten und Hügel hinter der Spielwelt. Zieht langsamer vorbei als der Boden. */
export class Backdrop {
  private readonly sky: Phaser.GameObjects.Image;
  private readonly far: Phaser.GameObjects.TileSprite;
  private readonly near: Phaser.GameObjects.TileSprite;
  private readonly hills: Phaser.GameObjects.TileSprite;
  private readonly planets: readonly Phaser.GameObjects.Image[];
  private width = 1;
  private height = 1;
  private unit = 1;

  constructor(
    scene: Phaser.Scene,
    theme: Theme,
    private readonly texel: number,
  ) {
    this.sky = scene.add.image(0, 0, 'sky').setOrigin(0);
    this.far = scene.add.tileSprite(0, 0, 16, 16, 'starsFar').setOrigin(0);
    this.near = scene.add.tileSprite(0, 0, 16, 16, 'starsNear').setOrigin(0);
    this.planets = theme.art.planets.map((_, i) => scene.add.image(0, 0, `planet-${i}`).setAlpha(0.5));
    this.hills = scene.add.tileSprite(0, 0, 16, 16, 'hills').setOrigin(0, 1);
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
    this.planets.forEach((planet, i) => {
      const raw = this.width * (0.2 + i * 0.37) - cameraX * this.unit * (0.035 + i * 0.014);
      planet.setPosition((((raw % span) + span) % span) - 130 * this.unit, this.height * (0.3 + ((i * 7) % 3) * 0.075));
      planet.setScale(this.texel * this.unit * 0.8);
    });
  }
}
