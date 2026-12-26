import './style.css';
import { GameHost } from './game/host';
import { openStore } from './store';
import { theme } from './theme';
import { App } from './ui/app';

function applyThemeColors(): void {
  const { sky, ui } = theme.colors;
  const style = document.documentElement.style;
  sky.forEach((color, i) => style.setProperty(`--sky-${i}`, color));
  for (const [name, color] of Object.entries(ui)) {
    style.setProperty(`--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, color);
  }
}

async function main(): Promise<void> {
  const root = document.querySelector<HTMLElement>('#app');
  const canvas = document.querySelector<HTMLElement>('#game');
  if (!root || !canvas) throw new Error('Seite unvollständig');
  applyThemeColors();
  const host = await GameHost.create(canvas, theme);
  const app = new App(host, openStore(), theme, root);
  document.body.classList.add('ready');

  // Zugang für automatische Tests, ausschließlich mit ?test=1.
  if (new URLSearchParams(window.location.search).get('test') === '1') {
    const { installTestAccess } = await import('./test-access');
    installTestAccess(app, host);
  }
}

/** Legt das ganze Spiel auf dem Gerät ab, danach startet es ohne Netz. */
function enableOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Ohne Service Worker läuft das Spiel weiter, nur eben nicht offline.
  });
}

enableOffline();
void main();
