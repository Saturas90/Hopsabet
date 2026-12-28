import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { letterArt, letterBubbleArt, wordArt } from '../../src/art/glyphs';
import { ANLAUTE, WORD_PICTURES } from '../../src/art/pictures';
import { buildNameLevel, levelId, LEVELS_PER_STAGE, NAME_LEVEL_IDS, STAGES, WORDS, WORLD_IDS } from '../../src/core/catalog';
import { LETTERS } from '../../src/core/letters';
import { clipName, clipUrl } from '../../src/game/audio/clips';
import { pickFormat } from '../../src/game/audio/recorder';
import { RecordingStore } from '../../src/game/audio/recordings';
import { pickVoice } from '../../src/game/audio/speech';
import { AnlautPicker } from '../../src/game/anlaut-picker';
import { BREAK_QUESTION, letterText } from '../../src/game/audio/voice';
import { PLAY_HEIGHT, viewLayout } from '../../src/game/view-layout';
import { readSaved, Store } from '../../src/store';
import { WORLDS } from '../../src/worlds';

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
    for (const [letter, word] of Object.entries(ANLAUTE).flatMap(([l, words]) => (words ?? []).map((w) => [l, w.word] as const))) {
      expect(word.startsWith(letter)).toBe(true);
      // Zwielaute und Sch/St/Sp/Ch/Pf/Ph/Qu klingen am Wortanfang anders als der Buchstabe.
      expect(word).not.toMatch(/^(Ei|Eu|Au|Äu|Ai|Sch|St|Sp|Ch|Pf|Ph|Qu|Th|Ps)/);
    }
  });

  test('jedes Wort hat ein Bild, und jeder seiner Buchstaben ein Anlautbild', () => {
    for (const word of Object.values(WORDS).flat()) {
      expect(WORD_PICTURES[levelId(word)]).toBeDefined();
      for (const letter of word) expect(ANLAUTE[letter]).toBeDefined();
    }
  });
});

describe('Wechselnde Anlautwörter', () => {
  const words = (letter: string): string[] => (ANLAUTE[letter] ?? []).map(({ word }) => word);
  const picks = (count: number, letter: string, level = '', random?: () => number): (string | undefined)[] => {
    const picker = new AnlautPicker(random);
    return Array.from({ length: count }, () => picker.pick(letter, level)?.word);
  };

  test('jeder Buchstabe mit Anlautbild hat mehrere verschiedene Wörter', () => {
    for (const letter of Object.keys(ANLAUTE)) {
      expect(words(letter).length).toBeGreaterThanOrEqual(2);
      expect(new Set(words(letter)).size).toBe(words(letter).length);
    }
  });

  test('alle Wörter kommen dran, bevor sich eines wiederholt, und nie zweimal nacheinander', () => {
    for (const letter of Object.keys(ANLAUTE)) {
      const all = words(letter);
      const heard = picks(all.length * 20, letter);
      for (let i = 0; i < heard.length; i += all.length) {
        expect(heard.slice(i, i + all.length).sort()).toEqual([...all].sort());
      }
      expect(heard.filter((word, i) => word === heard[i - 1])).toEqual([]);
    }
  });

  test('die Reihenfolge ist zufällig', () => {
    expect(picks(4, 'A', '', () => 0)).not.toEqual(picks(4, 'A', '', () => 0.99));
    expect(new Set(Array.from({ length: 200 }, () => picks(1, 'A')[0]))).toEqual(new Set(words('A')));
  });

  test('das Wort des Levels wird nicht verraten', () => {
    for (const level of Object.values(WORDS).flat()) {
      for (const letter of level) {
        const heard = picks(30, letter, level);
        expect(heard.map((word) => word?.toUpperCase())).not.toContain(level);
        expect(heard.filter((word, i) => word === heard[i - 1])).toEqual([]);
      }
    }
  });

  test('ohne Anlautbild gibt es kein Wort', () => {
    expect(new AnlautPicker().pick('ß', '')).toBeNull();
  });
});

describe('Welten', () => {
  test('jede hat ihre Karte, sechs Level pro Stufe und eigene Kennungen', () => {
    expect(WORLDS.map((w) => w.id)).toEqual(WORLD_IDS);
    for (const { id, theme, levels } of WORLDS) {
      expect(theme.id).toBe(id);
      expect(levels.map((l) => l.word)).toEqual(WORDS[id]);
      expect(levels).toHaveLength(STAGES.length * LEVELS_PER_STAGE);
    }
    // Der Spielstand merkt sich nur Kennungen: Zwei Level mit derselben würden zusammen als geschafft gelten.
    const ids = [...WORLDS.flatMap((w) => w.levels.map((l) => l.id)), ...Object.values(NAME_LEVEL_IDS)];
    expect(ids).toHaveLength(57);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('jedes Thema bringt gültige Zeichnungen mit', () => {
    for (const { theme } of WORLDS) {
      const { levelTile, floaters, ...single } = theme.art;
      const arts = [...Object.values(single), ...(theme.propeller ? [theme.propeller.art] : []), ...floaters, ...Array.from({ length: 19 }, (_, n) => levelTile(n))];
      expect(floaters).toHaveLength(3);
      for (const { w, h, body } of arts) {
        expect(w).toBeGreaterThan(0);
        expect(h).toBeGreaterThan(0);
        expect(body).toContain('<');
        expect(body).not.toMatch(/NaN|undefined/);
      }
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
  const voice = (lang: string, localService = true, isDefault = false, name = 'Anna') => ({ lang, localService, default: isDefault, name, voiceURI: name });

  test('nimmt nur lokale deutsche Stimmen, am liebsten de-DE', () => {
    const at = voice('de-AT');
    const de = voice('de-DE');
    expect(pickVoice([voice('en-US'), at, de])).toBe(de);
    expect(pickVoice([voice('en-US'), at])).toBe(at);
    expect(pickVoice([voice('de_DE')])?.lang).toBe('de_DE');
    expect(pickVoice([voice('en-US'), voice('de-DE', false)])).toBeNull();
    expect(pickVoice([])).toBeNull();
  });

  test('nimmt eine weibliche Stimme, wenn es eine gibt', () => {
    const martin = voice('de-DE', true, true, 'Martin');
    expect(pickVoice([martin, voice('de-DE')])?.name).toBe('Anna');
    expect(pickVoice([martin, voice('de-AT')])?.name).toBe('Anna');
    expect(pickVoice([martin, voice('en-US')])).toBe(martin);
    expect(pickVoice([martin, voice('de-DE', false, false, 'Katja Online')])).toBe(martin);
    // Apples Stimmen liegen auf dem Gerät, auch wenn localService etwas anderes sagt.
    const apple = { ...voice('de-DE', false), voiceURI: 'com.apple.voice.compact.de-DE.Anna' };
    expect(pickVoice([apple])).toBe(apple);
  });

  test('zu jedem Buchstaben mit Anlautbild, jedem festen Wort und der Pausenfrage gibt es eine Ansage', () => {
    expect(clipName('Güterzug')).toBe('gueterzug');
    expect(clipName('Straße, bitte!')).toBe('strasse-bitte');
    const words = Object.values(WORDS).flat().map((word) => word.charAt(0) + word.slice(1).toLowerCase());
    expect(letterText('Ö', 'Öl')).toBe('Ö wie Öl');
    const letters = Object.entries(ANLAUTE).flatMap(([letter, words]) => (words ?? []).map(({ word }) => letterText(letter, word)));
    const texts = [...letters, ...words, BREAK_QUESTION];
    expect(texts.filter((text) => !clipUrl(text))).toEqual([]);
    expect(clipUrl('Name')).toBeNull();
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
  const NAME_IDS = Object.values(NAME_LEVEL_IDS);
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };

  test('übersteht einen Neustart', () => {
    const storage = memory();
    const store = new Store(storage);
    store.markDone('mama');
    store.setName('MIA', NAME_IDS);
    store.muted = true;
    const again = new Store(storage);
    expect([again.isDone('mama'), again.isDone('oma'), again.name, again.muted]).toEqual([true, false, 'MIA', true]);
  });

  test('ein neuer Name ist in jeder Welt ein neues Level', () => {
    const store = new Store(memory());
    store.setName('MIA', NAME_IDS);
    for (const id of [...NAME_IDS, 'lok']) store.markDone(id);
    store.setName('MIA', NAME_IDS);
    expect(NAME_IDS.map((id) => store.isDone(id))).toEqual([true, true, true]);
    store.setName('LEO', NAME_IDS);
    expect(NAME_IDS.map((id) => store.isDone(id))).toEqual([false, false, false]);
    expect(store.isDone('lok')).toBe(true);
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
    for (const world of WORLD_IDS) expect(buildNameLevel(world, 'ß').segments).toHaveLength(1);
  });
});
