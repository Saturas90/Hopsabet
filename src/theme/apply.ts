import type { Theme } from './types';

/** Gibt den Menüs die Farben eines Themas, als CSS-Variablen für src/style.css. */
export function applyTheme({ id, colors: { sky, ui } }: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = id;
  sky.forEach((color, i) => root.style.setProperty(`--sky-${i}`, color));
  for (const [name, color] of Object.entries(ui)) {
    root.style.setProperty(`--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, color);
  }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', sky[0]);
}
