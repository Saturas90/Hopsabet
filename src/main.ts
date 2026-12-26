import './style.css';
import { GameHost } from './game/host';
import { openStore } from './store';
import { App } from './ui/app';
import { WORLDS } from './worlds';

async function main(): Promise<void> {
  const root = document.querySelector<HTMLElement>('#app');
  const canvas = document.querySelector<HTMLElement>('#game');
  if (!root || !canvas) throw new Error('Seite unvollständig');
  const host = await GameHost.create(canvas, WORLDS[0].theme);
  const app = new App(host, openStore(), WORLDS, root);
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
