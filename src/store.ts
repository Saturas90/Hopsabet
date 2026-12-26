import { normalizeWord } from './core/letters';

/** Spielstand. Liegt nur im localStorage dieses Browsers. */
interface Saved {
  /** Kennungen der geschafften Level. */
  done: string[];
  /** Name des Kindes in Großbuchstaben, '' = noch keiner. */
  name: string;
  unlockAll: boolean;
  muted: boolean;
}

const KEY = 'hopsabet';

function fresh(): Saved {
  return { done: [], name: '', unlockAll: false, muted: false };
}

/** Liest auch beschädigte oder fremde Daten ohne Absturz. */
export function readSaved(text: string | null): Saved {
  const saved = fresh();
  try {
    const raw = JSON.parse(text ?? '{}') as Partial<Record<keyof Saved, unknown>> | null;
    if (Array.isArray(raw?.done)) saved.done = raw.done.filter((id): id is string => typeof id === 'string');
    if (typeof raw?.name === 'string') saved.name = normalizeWord(raw.name);
    saved.unlockAll = raw?.unlockAll === true;
    saved.muted = raw?.muted === true;
  } catch {
    // Unlesbar: neu anfangen.
  }
  return saved;
}

export class Store {
  private saved: Saved;

  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> | null) {
    let text: string | null = null;
    try {
      text = storage?.getItem(KEY) ?? null;
    } catch {
      // Speicher gesperrt: Der Stand gilt nur für diese Sitzung.
    }
    this.saved = readSaved(text);
  }

  private write(change: Partial<Saved>): void {
    this.saved = { ...this.saved, ...change };
    try {
      this.storage?.setItem(KEY, JSON.stringify(this.saved));
    } catch {
      // Voll oder gesperrt: weiterspielen geht trotzdem.
    }
  }

  get name(): string {
    return this.saved.name;
  }
  /** Ein neuer Name ist in jeder Welt ein neues Level und damit noch nicht geschafft. */
  setName(name: string, nameLevelIds: readonly string[]): void {
    if (name === this.saved.name) return;
    this.write({ name, done: this.saved.done.filter((id) => !nameLevelIds.includes(id)) });
  }

  get unlockAll(): boolean {
    return this.saved.unlockAll;
  }
  set unlockAll(value: boolean) {
    this.write({ unlockAll: value });
  }

  get muted(): boolean {
    return this.saved.muted;
  }
  set muted(value: boolean) {
    this.write({ muted: value });
  }

  isDone(id: string): boolean {
    return this.saved.done.includes(id);
  }
  markDone(id: string): void {
    if (!this.isDone(id)) this.write({ done: [...this.saved.done, id] });
  }
  resetProgress(): void {
    this.write({ done: [] });
  }
}

export function openStore(): Store {
  try {
    return new Store(window.localStorage);
  } catch {
    return new Store(null);
  }
}

/** Bittet den Browser, Spielstand und Aufnahmen nicht von selbst zu löschen. */
export function keepStorage(): void {
  if ('storage' in navigator && 'persist' in navigator.storage) void navigator.storage.persist().catch(() => false);
}
