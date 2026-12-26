import type Phaser from 'phaser';
import { type Art, svgDocument } from '../art/svg';
import type { Theme } from '../theme/types';

/** Jedes Thema hat seine eigenen Texturen, so können mehrere gleichzeitig geladen sein. */
export function textureKey(theme: Theme, part: string): string {
  return `${theme.id}/${part}`;
}

/** Rastert SVG-Zeichnungen in Bildschirmauflösung und legt sie als Texturen ab. */
export class Textures {
  constructor(
    private readonly manager: Phaser.Textures.TextureManager,
    /** Texturpixel pro Weltpunkt. */
    readonly scale: number,
  ) {}

  async add(key: string, art: Art): Promise<void> {
    if (this.manager.exists(key)) return;
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgDocument(art, this.scale))}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(art.w * this.scale);
    canvas.height = Math.ceil(art.h * this.scale);
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    // Zwei gleichzeitige Aufrufe dürfen dieselbe Textur nicht doppelt anlegen.
    if (!this.manager.exists(key)) this.manager.addCanvas(key, canvas);
  }

  async addAll(arts: Readonly<Record<string, Art>>): Promise<void> {
    await Promise.all(Object.entries(arts).map(([key, art]) => this.add(key, art)));
  }
}
