import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { letterArt, letterBubbleArt, wordArt } from '../../src/art/glyphs';
import { ANLAUTE, WORD_PICTURES } from '../../src/art/pictures';
import { buildNameLevel, levelId, WORDS } from '../../src/core/catalog';
import { LETTERS } from '../../src/core/letters';
import { pickFormat } from '../../src/game/audio/recorder';
import { RecordingStore } from '../../src/game/audio/recordings';
import { pickVoice } from '../../src/game/audio/speech';
import { PLAY_HEIGHT, viewLayout } from '../../src/game/view-layout';
import { readSaved, Store } from '../../src/store';

describe('Buchstaben und Bilder', () => {
  test('jeder Buchstabe hat eine Druckform', () => {
    for (const letter of LETTERS) {
      expect(letterArt(letter, '#fff').body).toContain('<path');
      expect(letterBubbleArt(letter, { fill: '#fff', ring: '#000', ink: '#000' }).body).toContain('<path');
    }
    expect(wordArt('GRÜßE', ['#fff']).w).toBeGreaterThan(300);
    expect(() => letterArt('1', '#fff')).toThrow();
  });

  test('genau C, Q, V, X, Y und ß haben kein Anlautbild', () => {
    expect(LETTERS.filter((l) => !ANLAUTE[l])).toEqual(['C', 'Q', 'V', 'X', 'Y', 'ß']);
  });

  test('jedes Anlautwort beginnt mit seinem Buchstaben und nicht mit einem anderen Laut', () => {
    for (const [letter, anlaut] of Object.entries(ANLAUTE)) {
      const word = anlaut?.word ?? '';
      expect(word.startsWith(letter)).toBe(true);
      // Zwielaute und Sch/St/Sp/Ch/Pf/Ph/Qu klingen am Wortanfang anders als der Buchstabe.
      expect(word).not.toMatch(/^(Ei|Eu|Au|Äu|Ai|Sch|St|Sp|Ch|Pf|Ph|Qu|Th|Ps)/);
    }
  });

  test('jedes Wort hat ein Bild, und jeder seiner Buchstaben ein Anlautbild', () => {
    for (const word of WORDS) {
      expect(WORD_PICTURES[levelId(word)]).toBeDefined();
      for (const letter of word) expect(ANLAUTE[letter]).toBeDefined();
    }
  });
});

describe('Bildaufteilung', () => {
  test.each([
    ['Handy quer', 863, 360, 82],
    ['kleines Handy quer', 640, 320, 82],
    ['Handy hoch', 412, 839, 160],
    ['kleines Handy hoch', 320, 568, 160],
    ['iPad quer', 1180, 820, 82],
    ['iPad hoch', 820, 1180, 82],
    ['PC', 1920, 1080, 82],
    ['breiter Monitor', 3440, 1440, 82],
  ])('%s: Der höchste Sprung bleibt unter der Leiste, der Boden im Bild', (_, width, height, hud) => {
    const { zoom, groundY, heroX } = viewLayout(width, height, hud);
    expect(groundY - PLAY_HEIGHT * zoom).toBeGreaterThanOrEqual(hud - 0.001);
    expect(groundY).toBeLessThan(height - 20);
    // Genug Vorausschau: mindestens zwei Sekunden Laufweg vor der Figur.
    expect((width - heroX) / zoom / 240).toBeGreaterThanOrEqual(2);
  });
});

describe('Ton', () => {
  const voice = (lang: string, localService = true, isDefault = false) => ({ lang, localService, default: isDefault });

  test('nimmt nur lokale deutsche Stimmen, am liebsten de-DE', () => {
    const at = voice('de-AT');
    const de = voice('de-DE');
    expect(pickVoice([voice('en-US'), at, de])).toBe(de);
    expect(pickVoice([voice('en-US'), at])).toBe(at);
    expect(pickVoice([voice('de_DE')])?.lang).toBe('de_DE');
    expect(pickVoice([voice('en-US'), voice('de-DE', false)])).toBeNull();
    expect(pickVoice([])).toBeNull();
  });

  test('prüft das Aufnahmeformat zur Laufzeit', () => {
    expect(pickFormat((t) => t.startsWith('audio/mp4'))).toBe('audio/mp4;codecs=mp4a.40.2');
    expect(pickFormat((t) => t === 'audio/mp4')).toBe('audio/mp4');
    expect(pickFormat((t) => t.includes('webm'))).toBe('audio/webm;codecs=opus');
    expect(pickFormat(() => false)).toBe('');
    expect(pickFormat(null)).toBeNull();
  });

  describe('Aufnahmespeicher', () => {
    beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));

    test('speichert, ersetzt und löscht pro Buchstabe', async () => {
      const data = (n: number): ArrayBuffer => new Uint8Array([n]).buffer;
      await new RecordingStore().put({ letter: 'Ä', mimeType: 'audio/mp4', data: data(1) });
      await new RecordingStore().put({ letter: 'Ä', mimeType: 'audio/mp4', data: data(2) });
      await new RecordingStore().put({ letter: 'M', mimeType: 'audio/webm', data: data(3) });
      const all = await new RecordingStore().all();
      expect(all.map((r) => r.letter).sort()).toEqual(['M', 'Ä']);
      expect(new Uint8Array(all.find((r) => r.letter === 'Ä')?.data ?? data(0))[0]).toBe(2);
      await new RecordingStore().delete('Ä');
      expect((await new RecordingStore().all()).map((r) => r.letter)).toEqual(['M']);
    });
  });
});

describe('Spielstand', () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };

  test('übersteht einen Neustart', () => {
    const storage = memory();
    const store = new Store(storage);
    store.markDone('mama');
    store.setName('MIA', 'name');
    store.muted = true;
    const again = new Store(storage);
    expect([again.isDone('mama'), again.isDone('oma'), again.name, again.muted]).toEqual([true, false, 'MIA', true]);
  });

  test('ein neuer Name ist ein neues Level', () => {
    const store = new Store(memory());
    store.setName('MIA', 'name');
    store.markDone('name');
    store.setName('MIA', 'name');
    expect(store.isDone('name')).toBe(true);
    store.setName('LEO', 'name');
    expect(store.isDone('name')).toBe(false);
  });

  test.each([null, '', '{', 'null', '[]', '{"done":7,"name":{}}', '{"done":[1,"mama"],"name":"<b>x</b>"}'])('liest %j ohne Absturz', (text) => {
    const saved = readSaved(text);
    expect(saved.done.every((id) => typeof id === 'string')).toBe(true);
    expect(saved.name).toMatch(/^[A-ZÄÖÜß]*$/);
  });

  test('gesperrter Speicher stört nicht', () => {
    const broken = {
      getItem: () => {
        throw new Error('gesperrt');
      },
      setItem: () => {
        throw new Error('voll');
      },
    };
    const store = new Store(broken);
    store.markDone('mama');
    expect(store.isDone('mama')).toBe(true);
  });

  test('das Namenslevel baut sich aus jedem gespeicherten Namen', () => {
    expect(buildNameLevel('ß').segments).toHaveLength(1);
  });
});
