import { wordArt } from '../art/glyphs';
import { type Anlaut, ANLAUTE, WORD_PICTURES } from '../art/pictures';
import { type Art, svgInline } from '../art/svg';
import { ICONS } from '../art/icons';
import { buildNameLevel, LEVELS_PER_STAGE, NAME_LEVEL_IDS, STAGES } from '../core/catalog';
import type { Level } from '../core/level';
import type { LevelRun, RunEvent } from '../core/run';
import { AnlautPicker } from '../game/anlaut-picker';
import { AudioEngine } from '../game/audio/engine';
import { RecordingStore } from '../game/audio/recordings';
import { Sfx } from '../game/audio/sfx';
import { Speech } from '../game/audio/speech';
import { BREAK_QUESTION, letterText, Voice } from '../game/audio/voice';
import type { GameHost } from '../game/host';
import type { PlayListener } from '../game/play-scene';
import type { Store } from '../store';
import { applyTheme } from '../theme/apply';
import type { World } from '../worlds';
import { el, holdButton, iconButton } from './dom';
import { Hud } from './hud';
import { ParentsScreen } from './parents';

export type ScreenName = 'start' | 'map' | 'play' | 'pause' | 'finish' | 'break' | 'sleep' | 'parents';

/** Nach so vielen Leveln schlägt die Figur eine Pause vor. */
const LEVELS_UNTIL_BREAK = 3;
export const PARENTS_HOLD_MS = 3000;
const LOGO_COLORS = ['#ffc83d', '#ff8fb1', '#66c7ff', '#8fdc7a'];

/** Steuert, welcher Bildschirm zu sehen ist, und verbindet Spiel, Ton und Spielstand. */
export class App implements PlayListener {
  readonly engine = new AudioEngine();
  readonly sfx = new Sfx(this.engine);
  readonly speech = new Speech();
  readonly voice = new Voice(this.engine, this.speech, new RecordingStore());
  readonly hud: Hud;
  screen: ScreenName = 'start';
  /** Die Welt, in der gerade gespielt wird. */
  world: World;
  /** Platz des Levels in seiner Welt, ab 0. Der letzte gehört dem Namen. */
  current = 0;

  private readonly screens: Record<Exclude<ScreenName, 'play'>, HTMLElement>;
  private readonly parents: ParentsScreen;
  private readonly map = el('div', { class: 'stages' });
  private readonly finishWord = el('div', { class: 'finish-word' });
  private readonly finishPicture = el('div', { class: 'finish-picture' });
  private readonly soundButton: HTMLButtonElement;
  /** Hier steht die Figur der jeweiligen Welt. */
  private readonly heroSlots: { readonly node: HTMLElement; readonly pose: 'heroFull' | 'heroSleeping' }[] = [];
  private levelsSinceBreak = 0;
  private lastSegment = -1;
  private readonly picker = new AnlautPicker();
  /** Wort und Bild zu jedem Buchstaben des laufenden Levels. Ein neuer Versuch behält sie. */
  private anlaute: readonly (Anlaut | null)[] = [];

  constructor(
    private readonly host: GameHost,
    private readonly store: Store,
    private readonly worlds: readonly [World, ...World[]],
    root: HTMLElement,
  ) {
    this.world = worlds[0];
    this.hud = new Hud(
      () => this.pause(),
      () => this.sayNext(),
    );
    this.soundButton = iconButton('sound', 'Ton an oder aus', 'round', () => this.toggleSound());
    this.parents = new ParentsScreen({
      store,
      voice: this.voice,
      speechAvailable: () => this.speech.available,
      onNameChange: (name) => store.setName(name, Object.values(NAME_LEVEL_IDS)),
      onClose: () => this.show('start'),
    });
    this.screens = {
      start: this.buildStart(),
      map: this.buildMap(),
      pause: this.buildPause(),
      finish: this.buildFinish(),
      break: this.buildBreak(),
      sleep: this.buildSleep(),
      parents: this.parents.root,
    };
    root.append(this.hud.root, ...Object.values(this.screens));

    this.applyMute();
    this.listen();
    void this.voice.load();
    this.show('start');
  }

  // --- Bildschirme ---------------------------------------------------------

  private buildStart(): HTMLElement {
    const parents = el('button', {
      class: 'btn round parents-gate',
      svg:
        svgInline(ICONS.parents) +
        '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>',
      attrs: { type: 'button', 'aria-label': 'Elternbereich: drei Sekunden halten' },
    });
    holdButton(parents, PARENTS_HOLD_MS, () => this.openParents());
    const worlds = el('div', { class: 'worlds' }, this.worlds.map((world) => this.worldCard(world)));
    worlds.style.setProperty('--count', String(this.worlds.length));
    return el('section', { class: 'screen start', attrs: { 'aria-label': 'Start' } }, [
      el('div', { class: 'corner left' }, [this.soundButton]),
      el('div', { class: 'corner right' }, [parents]),
      el('h1', { class: 'logo', svg: svgInline(wordArt('HOPSABET', LOGO_COLORS)), attrs: { 'aria-label': 'Hopsabet' } }),
      worlds,
    ]);
  }

  /** Bildkarte einer Welt: Landschaft, Figur und Startzeichen. */
  private worldCard(world: World): HTMLElement {
    const { card, heroFull } = world.theme.art;
    const button = el('button', { class: 'world', attrs: { type: 'button', 'aria-label': `Spielen: ${world.title}`, 'data-world': world.id } }, [
      el('span', { class: 'world-scene', svg: svgInline(card) }),
      el('span', { class: 'world-hero', svg: svgInline(heroFull) }),
      el('span', { class: 'world-play', svg: svgInline(ICONS.play) }),
    ]);
    button.addEventListener('click', () => {
      button.blur();
      this.sfx.tap();
      this.enterWorld(world);
    });
    return button;
  }

  private enterWorld(world: World): void {
    this.world = world;
    this.current = 0;
    for (const { node, pose } of this.heroSlots) node.innerHTML = svgInline(world.theme.art[pose]);
    // Schon jetzt laden: Bis ein Level gewählt ist, steht die Landschaft.
    void this.host.useTheme(world.theme);
    this.show('map');
  }

  private heroSlot(className: string, pose: 'heroFull' | 'heroSleeping'): HTMLElement {
    const node = el('div', { class: className });
    this.heroSlots.push({ node, pose });
    return node;
  }

  private buildMap(): HTMLElement {
    return el('section', { class: 'screen map scroll', attrs: { 'aria-label': 'Level wählen' } }, [
      el('div', { class: 'corner left' }, [
        iconButton('home', 'Startseite', 'round', () => {
          this.sfx.tap();
          this.show('start');
        }),
      ]),
      this.map,
    ]);
  }

  private buildPause(): HTMLElement {
    return el('section', { class: 'screen overlay', attrs: { 'aria-label': 'Pause' } }, [
      el('div', { class: 'panel' }, [
        this.heroSlot('panel-hero', 'heroFull'),
        el('div', { class: 'row' }, [
          iconButton('map', 'Level wählen', 'mid', () => this.leaveTo('map')),
          iconButton('play', 'Weiterspielen', 'big accent', () => this.resume()),
          iconButton('again', 'Level neu beginnen', 'mid', () => void this.startLevel(this.current)),
        ]),
      ]),
    ]);
  }

  private buildFinish(): HTMLElement {
    const star = svgInline(ICONS.star);
    return el('section', { class: 'screen overlay finish', attrs: { 'aria-label': 'Geschafft' } }, [
      el('div', { class: 'panel' }, [
        el('div', { class: 'stars', svg: star + star + star }),
        this.finishPicture,
        this.finishWord,
        el('div', { class: 'row' }, [
          iconButton('map', 'Level wählen', 'mid', () => this.afterFinish('map')),
          iconButton('next', 'Nächstes Level', 'big accent', () => this.afterFinish('next')),
          iconButton('again', 'Noch einmal', 'mid', () => void this.startLevel(this.current)),
        ]),
      ]),
    ]);
  }

  private buildBreak(): HTMLElement {
    return el('section', { class: 'screen overlay', attrs: { 'aria-label': 'Pause machen?' } }, [
      el('div', { class: 'panel' }, [
        this.heroSlot('panel-hero wide', 'heroSleeping'),
        el('div', { class: 'row' }, [
          iconButton('play', 'Weiterspielen', 'mid', () => this.goOn()),
          iconButton('moon', 'Pause machen', 'big accent', () => {
            this.sfx.tap();
            this.show('sleep');
          }),
        ]),
      ]),
    ]);
  }

  private buildSleep(): HTMLElement {
    return el('section', { class: 'screen sleep', attrs: { 'aria-label': 'Pause' } }, [
      this.heroSlot('sleep-hero', 'heroSleeping'),
      iconButton('play', 'Weiterspielen', 'mid', () => this.goOn()),
    ]);
  }

  show(name: ScreenName): void {
    this.screen = name;
    if (name === 'map') this.fillMap();
    // Startbild und Elternbereich sehen immer gleich aus, der Rest wie die gewählte Welt.
    applyTheme(name === 'start' || name === 'parents' ? this.worlds[0].theme : this.world.theme);
    const inGame = name === 'play' || name === 'pause' || name === 'finish';
    document.body.dataset.screen = name;
    this.hud.root.hidden = !inGame;
    for (const [key, node] of Object.entries(this.screens)) node.hidden = key !== name;
    // Passt die Übersicht nicht ganz ins Bild, ist wenigstens das nächste Level zu sehen.
    if (name === 'map') (this.map.querySelector('.current') ?? this.map.querySelector('.planet'))?.scrollIntoView({ block: 'nearest' });
  }

  private openParents(): void {
    this.voice.stop();
    this.parents.open();
    this.show('parents');
  }

  // --- Übersicht -----------------------------------------------------------

  /** Alle festen Level der Welt und das Namenslevel. */
  private get levelCount(): number {
    return this.world.levels.length + 1;
  }

  /** Level für einen Platz, oder null, wenn es noch keinen Namen gibt. */
  private levelAt(index: number): Level | null {
    const { id, levels } = this.world;
    if (index < levels.length) return levels[index] ?? null;
    return this.store.name ? buildNameLevel(id, this.store.name) : null;
  }

  private idAt(index: number): string {
    return this.world.levels[index]?.id ?? NAME_LEVEL_IDS[this.world.id];
  }

  /** Jede Stufe beginnt mit einem offenen Level, danach geht es der Reihe nach. Das Namenslevel braucht nur einen Namen. */
  private isOpen(index: number): boolean {
    if (index === this.levelCount - 1) return this.store.name !== '';
    return this.store.unlockAll || index % LEVELS_PER_STAGE === 0 || this.store.isDone(this.idAt(index)) || this.store.isDone(this.idAt(index - 1));
  }

  private fillMap(): void {
    const all = Array.from({ length: this.levelCount }, (_, index) => index);
    // Hervorgehoben wird, was in der zuletzt gespielten Stufe als Nächstes dran ist, sonst das Nächste danach.
    const stageStart = this.current - (this.current % LEVELS_PER_STAGE);
    const next = [...all.slice(stageStart), ...all.slice(0, stageStart)].find((index) => this.isOpen(index) && !this.store.isDone(this.idAt(index)));
    const buttons = all.map((index) => this.levelButton(index, index === next));
    this.map.replaceChildren(
      ...STAGES.map(({ id, title }, i) => stageGroup(id, title, ICONS[id], buttons.slice(i * LEVELS_PER_STAGE, (i + 1) * LEVELS_PER_STAGE))),
      stageGroup('name', 'Name', ICONS.child, buttons.slice(STAGES.length * LEVELS_PER_STAGE)),
    );
  }

  private levelButton(index: number, current: boolean): HTMLElement {
    const { theme, levels } = this.world;
    const id = this.idAt(index);
    const word = levels[index]?.word ?? this.store.name;
    const open = this.isOpen(index);
    const done = this.store.isDone(id);
    const picture = WORD_PICTURES[id] ?? theme.art.heroFull;
    const button = el(
      'button',
      {
        class: `planet${open ? '' : ' locked'}${done ? ' done' : ''}${current ? ' current' : ''}`,
        attrs: { type: 'button', 'aria-label': `Level ${index + 1}${word ? `: ${word}` : ''}${open ? '' : ' (noch zu)'}`, 'data-level': String(index + 1) },
      },
      [
        el('span', { class: 'ball', svg: svgInline(theme.art.levelTile(index), 'tile-bg') + svgInline(picture, 'tile-art') }),
        el('span', { class: 'planet-word', svg: word ? svgInline(wordArt(word, ['currentColor'])) : '' }),
        ...(done ? [el('span', { class: 'mark star', svg: svgInline(ICONS.star) })] : []),
        ...(open ? [] : [el('span', { class: 'mark lock', svg: svgInline(ICONS.lock) })]),
      ],
    );
    button.addEventListener('click', () => {
      if (this.isOpen(index)) {
        this.sfx.tap();
        void this.startLevel(index);
        return;
      }
      this.sfx.nope();
      button.classList.remove('shake');
      button.getBoundingClientRect(); // erzwingt den Neustart der Animation
      button.classList.add('shake');
    });
    return button;
  }

  // --- Spielablauf ---------------------------------------------------------

  async startLevel(index: number): Promise<void> {
    const level = this.levelAt(index);
    if (!level) {
      this.show('map');
      return;
    }
    this.current = index;
    this.lastSegment = -1;
    this.voice.stop();
    this.anlaute = level.segments.map(({ letter }) =>
      // Eine eigene Aufnahme gehört zu dem Bild, das im Elternbereich daneben steht.
      this.voice.hasRecording(letter) ? (ANLAUTE[letter]?.[0] ?? null) : this.picker.pick(letter, level.word),
    );
    this.voice.prepare(
      level.word,
      level.segments.flatMap(({ letter }, i) => (this.anlaute[i] ? [letterText(letter, this.anlaute[i].word)] : [])),
    );
    this.hud.setWord(level.word);
    this.showNext(level, 0, 0);
    this.show('play');
    await this.host.play(level, this.world.theme, this);
    // Während die Buchstaben geladen wurden, kann schon wieder pausiert worden sein.
    if (this.screen !== 'play') this.host.setPaused(true);
  }

  pause(): void {
    if (this.screen !== 'play') return;
    this.voice.stop();
    this.host.setPaused(true);
    this.show('pause');
  }

  private resume(): void {
    this.show('play');
    this.host.setPaused(false);
  }

  private leaveTo(screen: ScreenName): void {
    this.sfx.tap();
    this.voice.stop();
    this.host.stop();
    this.show(screen);
  }

  private afterFinish(goal: 'map' | 'next'): void {
    this.voice.stop();
    this.host.stop();
    const next = this.current + 1;
    this.pendingLevel = goal === 'next' && next < this.levelCount && this.isOpen(next) ? next : null;
    if (this.levelsSinceBreak >= LEVELS_UNTIL_BREAK) {
      this.levelsSinceBreak = 0;
      this.show('break');
      void this.voice.sayText(BREAK_QUESTION);
      return;
    }
    this.goOn();
  }

  private pendingLevel: number | null = null;

  private goOn(): void {
    this.sfx.tap();
    this.voice.stop();
    if (this.pendingLevel === null) this.show('map');
    else void this.startLevel(this.pendingLevel);
  }

  private sayNext(): void {
    const stage = this.host.scene.run?.stage;
    if (stage) this.sayLetter(stage.index, stage.letter);
  }

  private sayLetter(index: number, letter: string): void {
    void this.voice.sayLetter(letter, this.anlaute[index]?.word);
  }

  /** `index` ist der nächste Buchstabe. Am Ende des Worts gibt es keinen mehr. */
  private showNext(level: Level, collected: number, index: number): void {
    this.hud.setProgress(collected, level.segments[index]?.letter ?? null, this.anlaute[index]);
  }

  // --- Ereignisse aus dem Spiel ---------------------------------------------

  onEvent(event: RunEvent, run: LevelRun): void {
    switch (event.type) {
      case 'segment':
        this.showNext(run.level, run.collectedCount, event.stage.index);
        // Neuer Buchstabe oder neuer Versuch: noch einmal ansagen.
        if (event.stage.id !== this.lastSegment) this.sayLetter(event.stage.index, event.stage.letter);
        this.lastSegment = event.stage.id;
        break;
      case 'jump':
        this.sfx.jump();
        break;
      case 'land':
        this.sfx.land();
        break;
      case 'collect':
        this.sfx.collect(event.index);
        this.showNext(run.level, run.collectedCount, event.index + 1);
        // Nur der Erfolgston: Die Ansage noch einmal zu hören, verwirrt.
        this.voice.stop();
        break;
      case 'decoy':
        this.sfx.decoy();
        // Spürbar, wo es das Gerät kann (Android). In WebKit gibt es den Namen, aber keine Funktion dahinter.
        if (typeof navigator.vibrate === 'function' && !this.store.muted) navigator.vibrate([60, 50, 60]);
        break;
      case 'fall':
        this.sfx.fall();
        break;
      case 'stumble':
        this.sfx.stumble();
        break;
      case 'miss':
        break;
      case 'done':
        this.store.markDone(run.level.id);
        this.levelsSinceBreak += 1;
        this.sfx[this.world.theme.cheer]();
        break;
    }
  }

  onCelebrated(run: LevelRun): void {
    const { word, id } = run.level;
    this.finishPicture.innerHTML = svgInline(WORD_PICTURES[id] ?? this.world.theme.art.heroFull);
    this.finishWord.innerHTML = svgInline(wordArt(word, ['currentColor']));
    this.finishWord.setAttribute('aria-label', word);
    this.host.setPaused(true);
    this.show('finish');
    void this.voice.sayWord(word);
  }

  letterSlot(index: number): { x: number; y: number } | null {
    return this.hud.slotCenter(index);
  }

  hudHeight(): number {
    return this.hud.bottom;
  }

  // --- Gerät ---------------------------------------------------------------

  private toggleSound(): void {
    this.store.muted = !this.store.muted;
    this.applyMute();
    this.sfx.tap();
  }

  private applyMute(): void {
    const { muted } = this.store;
    this.engine.setMuted(muted);
    this.speech.muted = muted;
    if (muted) this.voice.stop();
    this.soundButton.innerHTML = svgInline(muted ? ICONS.mute : ICONS.sound);
    this.soundButton.setAttribute('aria-pressed', String(muted));
  }

  private listen(): void {
    const unlock = (): void => {
      this.engine.unlock();
      this.speech.unlock();
    };
    // pointerdown fehlt mit Absicht: Safari zählt erst das Ende der Berührung als Bedienung.
    for (const type of ['pointerup', 'touchend', 'click', 'keydown'] as const) {
      window.addEventListener(type, unlock, { capture: true, passive: true });
    }

    const away = (): void => {
      this.pause();
      this.parents.stopRecording();
      this.voice.stop();
      this.engine.suspend();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) away();
      else this.engine.unlock();
    });
    window.addEventListener('pagehide', away);

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.pause();
    });
    // iPads zoomen sonst trotz viewport-Angabe mit zwei Fingern oder Doppeltipp.
    for (const type of ['gesturestart', 'gesturechange', 'dblclick'] as const) {
      document.addEventListener(type, (event) => event.preventDefault(), { passive: false });
    }
    document.addEventListener(
      'touchmove',
      (event) => {
        if (!(event.target instanceof Element && event.target.closest('.scroll'))) event.preventDefault();
      },
      { passive: false },
    );
    document.addEventListener('contextmenu', (event) => event.preventDefault());
  }
}

/** Eine Stufe in der Übersicht: Schild mit Zeichen und Wort, darunter ihre Level. */
function stageGroup(id: string, title: string, icon: Art, buttons: readonly HTMLElement[]): HTMLElement {
  return el('section', { class: `stage ${id}`, attrs: { 'aria-label': title } }, [
    el('h2', { class: 'stage-sign' }, [el('span', { class: 'stage-icon', svg: svgInline(icon) }), el('span', { text: title })]),
    el('div', { class: 'planets' }, [...buttons]),
  ]);
}
