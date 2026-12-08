import type { ImplantDef, ModId, OverclockMod } from '../data/defs';
import { saveSettings, type Settings } from '../input/input';
import { IAP_PRICE_LABEL } from '../platform/iap';
import {
  ACHIEVEMENTS,
  SUITS,
  UPGRADES,
  profile,
  type Difficulty,
  type GameMode,
  type OfflineHarvest,
  type SuitId,
  type ThemeMode,
  type UpgradeId,
} from '../platform/profile';

export type ScreenId =
  | 'splash1'
  | 'splash2'
  | 'loading'
  | 'onboarding'
  | 'offline'
  | 'title'
  | 'armory'
  | 'achievements'
  | 'about'
  | 'pause'
  | 'settings'
  | 'howto'
  | 'implant'
  | 'modpick'
  | 'dead'
  | 'won';

const h = (html: string) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
};

const btn = (label: string, act: string, cls = '') =>
  `<div class="btn${cls ? ' ' + cls : ''}" data-act="${act}"><span>${label}</span><i></i></div>`;

const MARK = `<svg class="emblem" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h28l9 9v33H15l-9-9z"/><path d="M27 10L16 26h9l-3 12 12-16h-9z" fill="currentColor" stroke="none"/></svg>`;
const WORD = `<div class="wordmark">${MARK}<span>VOLT<em>CORE</em></span></div>`;

const ICONS: Record<string, string> = {
  reflex: '<path d="M4 6l6 6-6 6"/><path d="M11 6l6 6-6 6"/><path d="M20 5v14"/>',
  frame: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M12 8.5v7"/><path d="M8.5 12h7"/>',
  weave: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 3v18"/><path d="M4.2 7.5l15.6 9"/><path d="M19.8 7.5l-15.6 9"/>',
  target: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2v5"/><path d="M12 17v5"/><path d="M2 12h5"/><path d="M17 12h5"/><path d="M12 11.2v1.6"/>',
  cycler: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 3.5v4h-4"/><path d="M12 8v4l3 2"/>',
  mags: '<path d="M8 3h7l2 18h-8z"/><path d="M9 7.5h7"/><path d="M9.3 11.5h7"/><path d="M9.6 15.5h7"/>',
  nanite: '<path d="M2 13h5l2.2-5 3.6 10 2.2-5H22"/>',
  leech: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M12 11v6"/><path d="M9 14h6"/>',
  servo: '<path d="M3 8h8"/><path d="M1.5 12h9.5"/><path d="M3 16h8"/><path d="M14 6l6 6-6 6"/>',
  scav: '<path d="M4 8l8-4 8 4v8.5l-8 4-8-4z"/><path d="M4 8l8 4 8-4"/><path d="M12 12v8.5"/>',
  crit: '<path d="M12 2l2.6 6.2L21 9.5l-4.8 4.2L17.6 20 12 16.5 6.4 20l1.4-6.3L3 9.5l6.4-1.3z"/>',
  overcharge: '<path d="M13 2L4 14h7l-1 8 10-12h-7z"/>',
  shockroll: '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  cryo: '<path d="M12 2v20"/><path d="M3.5 7l17 10"/><path d="M20.5 7l-17 10"/><circle cx="12" cy="12" r="3"/>',
  drone: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="9" stroke-dasharray="4 4"/>',
  ricochet: '<path d="M3 19L10 6l5 12 6-11"/><path d="M17 7h4v4"/>',
  twin: '<path d="M6 19V5M18 19V5M3 9l3-4 3 4M15 9l3-4 3 4"/>',
  nova: '<circle cx="12" cy="12" r="3"/><path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>',
  seeker: '<path d="M4 20c2-8 6-12 16-14"/><path d="M15 4l5 2-2 5"/>',
  turbo: '<path d="M13 2L4 14h6l-1 8 11-12h-6z"/>',
};
const icon = (id: string) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square">${ICONS[id] ?? ICONS.target}</svg>`;

interface Row {
  label: HTMLElement;
  adjust: (dir: number) => void;
}

export interface RunStats {
  kills: number;
  shots: number;
  hits: number;
  time: number;
  damage: number;
  floors: number;
  score?: number;
}

export interface SummaryExtras {
  score: number;
  shards: number;
  grade: 'S' | 'A' | 'B' | 'C';
  isNewBest: boolean;
  canRevive: boolean;
  canDoubleShards: boolean;
  extracted?: boolean;
  riskMul?: number;
}

const ONBOARD_SLIDES = [
  {
    eyebrow: 'STEP 1 OF 3 · CONTROLS',
    title: 'MOVE, AIM & ROLL',
    body: 'Use the left thumbstick to move and drag the right thumbstick to aim and fire automatically. Tap ROLL to phase invulnerably straight through enemy plasma rings, and unleash ARC Pulse, Thermite Flare, and Overdrive when surrounded.',
  },
  {
    eyebrow: 'STEP 2 OF 3 · VOLT COUNTER & MODS',
    title: 'DODGE & OVERCLOCK',
    body: 'Rolling right through hostile bullets triggers VOLT COUNTER slow-motion, refunds ARC energy, and fires counter-lightning. Collect glowing Volt Orbs from defeated machines to level up mid-run and install Orbit Turret Drones or Ricochet Coils.',
  },
  {
    eyebrow: 'STEP 3 OF 3 · ARMORY & REACTOR',
    title: 'UPGRADE & EXTRACT',
    body: 'Bring any floor lift online to Extract Safe with your Core Shards, or descend deeper to multiply rewards up to 3.4×. Spend Core Shards in the Armory for permanent upgrades—and return anytime to harvest passive Shards from your Offline Reactor.',
  },
];

export class Screens {
  current: ScreenId | null = null;
  private els = new Map<ScreenId, HTMLElement>();
  private focus = 0;
  private back: ScreenId | null = null;
  private rows: Row[] = [];
  private padPrev: boolean[] = [];
  private padRepeat = 0;
  private shownAt = 0;
  private onboardStep = 0;
  private busyEl: HTMLElement;
  private toastEl: HTMLElement;
  private toastTimer = 0;
  onAct: (act: string) => void = () => {};
  onSettings: (s: Settings) => void = () => {};
  onTheme: (t: ThemeMode) => void = () => {};
  onSound: (name: string) => void = () => {};
  private implantPick: ((id: string) => void) | null = null;
  private modPickCb: ((id: ModId) => void) | null = null;

  constructor(
    private settings: Settings,
    titleArt: string,
    private readonly topdown = true,
  ) {
    // Dual Splash #1: VOLT CORE game logo splash
    this.add(
      'splash1',
      `<div class="screen splash-screen" id="splash1">
        <div class="splash-card">
          <img class="splash-icon" src="./icon-512.png" alt="VOLT CORE" />
          ${WORD}
          <div class="splash-sub">HIGH-VOLTAGE 3D ACTION ROGUELITE</div>
        </div>
        <div class="splash-skip">TAP TO SKIP</div>
      </div>`,
    );

    // Dual Splash #2: Official F7 Developer animated brand ident (from G:\My Drive\F7 Developer - Content\F7 Brand)
    this.add(
      'splash2',
      `<div class="screen splash-screen f7-splash" id="splash2">
        <video class="f7-video" playsinline muted preload="auto"></video>
        <div class="f7-fallback"><img src="./assets/brand/f7_mark.svg" alt="F7 Developer" /><span>F7 DEVELOPER</span></div>
        <div class="splash-skip">TAP TO SKIP</div>
      </div>`,
    );

    this.add(
      'loading',
      `<div class="screen" id="loading">${WORD}<div class="bar panel"><i style="width:0%"></i></div><div class="what">INITIALIZING CORE</div></div>`,
    );

    // First-Launch Interactive Onboarding (Standar F7 Developer — justified narrative, zero clutter)
    this.add(
      'onboarding',
      `<div class="screen" id="onboarding">
        <div class="modal-card">
          <div class="eyebrow" data-ob-eye>STEP 1 OF 3</div>
          <h2 class="head" data-ob-title>MOVE, AIM &amp; ROLL</h2>
          <p class="narrative" data-ob-body></p>
          <div class="ob-dots" data-ob-dots></div>
          <div class="menu row-menu">
            ${btn('SKIP', 'ob_done')}
            ${btn('NEXT', 'ob_next', 'primary')}
          </div>
        </div>
      </div>`,
    );

    // Offline Progression Harvest Modal (Standar F7 Developer)
    this.add(
      'offline',
      `<div class="screen" id="offline">
        <div class="modal-card">
          <div class="eyebrow">OFFLINE REACTOR COLLECTOR</div>
          <h2 class="head">WELCOME BACK</h2>
          <p class="narrative" data-off-text></p>
          <div class="off-amount" data-off-amt>+0 CORE SHARDS</div>
          <div class="menu">
            ${btn('CLAIM SHARDS', 'off_claim', 'primary')}
            ${btn('CLAIM 2× SHARDS (WATCH AD)', 'off_claim_2x', 'reward')}
          </div>
        </div>
      </div>`,
    );

    this.add(
      'title',
      `<div class="screen" id="title">
        <div class="art" style="background-image:url('${titleArt}')"></div><div class="shade"></div>
        <div class="title-top">
          <div class="stat-pill"><span class="k">SHARDS</span><b class="v" data-shards>0</b></div>
          <div class="stat-pill"><span class="k">BEST</span><b class="v" data-best-score>0</b></div>
          <div class="stat-pill"><span class="k">SECTOR</span><b class="v" data-best-floor>—</b></div>
          <div class="pill-btn daily-btn" data-act="daily"><span>DAILY DROP</span></div>
          <div class="pill-btn iap-pill" data-act="buy_remove_ads" data-iap-pill><span>REMOVE ADS · ${IAP_PRICE_LABEL}</span></div>
        </div>
        <div class="title-body">
          <div class="logo">${WORD}<div class="line">NINE SECTORS · ORBIT DRONES · VOLT COUNTER</div></div>
          <div class="loadout-bar">
            <div class="seg-group" data-mode-group>
              <button type="button" class="seg" data-act="mode:descent">CORE DESCENT</button>
              <button type="button" class="seg" data-act="mode:blitz">OVERDRIVE BLITZ</button>
            </div>
            <div class="seg-group diff" data-diff-group>
              <button type="button" class="seg" data-act="diff:standard">STANDARD</button>
              <button type="button" class="seg" data-act="diff:veteran">VETERAN</button>
              <button type="button" class="seg" data-act="diff:chaos">CHAOS</button>
            </div>
          </div>
          <div class="suit-strip" data-suits></div>
          <div class="menu title-menu">
            ${btn('PLAY NOW', 'start', 'primary')}
            <div class="menu-sub six">
              ${btn('ARMORY', 'armory')}
              ${btn('BADGES', 'achievements')}
              ${btn('SETTINGS', 'settings')}
              ${btn('ABOUT', 'about')}
              ${btn('RATE', 'rate')}
              ${btn('SHARE', 'share')}
            </div>
          </div>
        </div>
      </div>`,
    );

    this.add(
      'armory',
      `<div class="screen" id="armory">
        <div class="eyebrow">PERMANENT SUIT UPGRADES</div>
        <h2 class="head">TACTICAL ARMORY</h2>
        <div class="armory-bar">
          <div class="stat-pill"><span class="k">CORE SHARDS</span><b class="v" data-armory-shards>0</b></div>
          <div class="stat-pill"><span class="k">OFFLINE REACTOR</span><b class="v" data-reactor-rate>24/HR</b></div>
          <div class="pill-btn ad-pill" data-act="ad_shards"><span>+150 SHARDS (WATCH AD)</span></div>
        </div>
        <div class="armory-grid" data-armory-grid></div>
        <div class="menu">${btn('BACK', 'back')}</div>
      </div>`,
    );

    this.add(
      'achievements',
      `<div class="screen" id="achievements">
        <div class="eyebrow" data-ach-count>0 / 10 UNLOCKED</div>
        <h2 class="head">OPERATIVE BADGES</h2>
        <div class="ach-grid" data-ach-grid></div>
        <div class="menu">${btn('BACK', 'back')}</div>
      </div>`,
    );

    this.add(
      'about',
      `<div class="screen" id="about">
        <div class="modal-card about-card">
          <div class="about-brand">
            <img src="./assets/brand/f7_mark.svg" alt="F7 Developer" />
            <div>
              <div class="eyebrow">F7 DEVELOPER</div>
              <h2 class="head">VOLT CORE · v1.0.0</h2>
            </div>
          </div>
          <p class="narrative">
            VOLT CORE is a fast-paced 3D cyberpunk top-down bullet-hell roguelite crafted by F7 Developer for smooth, responsive Android gameplay. Descend through nine procedurally generated subterranean sectors, deploy autonomous orbiting turret drones, trigger Volt Counter perfect-dodge slow-motion, and choose whether to extract safely or push deeper for multiplied Core Shard payouts.
          </p>
          <p class="narrative">
            Designed with clean, distraction-free accessibility: Light Mode default with Dark and Cyber themes, reliable local and native save persistence, offline reactor progression, and zero instrumental background music—featuring pure atmospheric ambience and crisp procedural sci-fi sound effects.
          </p>
          <div class="menu row-menu">
            ${btn('HOW TO PLAY', 'howto_about')}
            ${btn('RATE APP', 'rate')}
            ${btn('SHARE', 'share')}
            ${btn('BACK', 'back', 'primary')}
          </div>
        </div>
      </div>`,
    );

    this.add(
      'pause',
      `<div class="screen" id="pause"><div class="eyebrow">SECTOR HELD</div><h2 class="head">PAUSED</h2>
        <div class="menu">${btn('RESUME', 'resume', 'primary')}${btn('SETTINGS', 'settings')}${btn('HOW TO PLAY', 'howto')}${btn('QUIT TO TITLE', 'quit')}</div></div>`,
    );

    this.add(
      'settings',
      `<div class="screen" id="settings">
        <h2 class="head">SETTINGS</h2>
        <div class="settings"></div>
        <div class="iap-box" data-settings-iap></div>
        <div class="menu">${btn('BACK', 'back')}</div>
      </div>`,
    );

    const controls = this.topdown
      ? `<span>TOUCH</span><span>Left thumb: move. Right thumb: drag to aim and fire.</span>
          <span></span><span>ROLL dodges · ARC, FLARE &amp; OD trigger tech · tap ammo to reload, chips to swap guns</span>
          <span class="kb">KEYBOARD</span><span class="kb">WASD / Arrows move · mouse aim &amp; click fire · Space/RMB roll · Q/E/F tech · X extract · P pause</span>`
      : `<span>TOUCH</span><span>Left thumb: move. Right side: drag to look. FIRE: hold to shoot.</span>`;
    this.add(
      'howto',
      `<div class="screen" id="howto"><h2 class="head">HOW TO PLAY</h2>
        <p class="narrative howto-intro">Weave through glowing plasma patterns, phase-roll through incoming fire to activate Volt Counter slow-motion, collect magnetic Volt Orbs to install mid-run Overclock Mods, and extract safely at any online lift or descend deeper for up to 3.4× rewards.</p>
        <div class="howto">
          ${controls}
          <span>TECH SKILLS</span><span>ARC Pulse chains lightning across packs. Thermite Flare ignites the floor. Overdrive clears all bullets and shocks nearby targets.</span>
          <span>EXTRACTION</span><span>Clear the sector to power the lift, then tap EXTRACT SAFE to bank 100% Shards or descend to boost your multiplier.</span>
          <span>OFFLINE REACTOR</span><span>Your base reactor passively generates Core Shards while you are away (up to 12 hours).</span>
        </div>
        <div class="menu">${btn('BACK', 'back')}</div></div>`,
    );

    this.add(
      'implant',
      `<div class="screen" id="implant"><div class="eyebrow what"></div><h2 class="head">INSTALL IMPLANT</h2>
        <div class="cards"></div></div>`,
    );
    this.add(
      'modpick',
      `<div class="screen" id="modpick"><div class="eyebrow what">COMBAT LEVEL UP!</div><h2 class="head">CHOOSE OVERCLOCK MOD</h2>
        <div class="cards"></div></div>`,
    );
    this.add(
      'dead',
      `<div class="screen" id="dead">
        <div class="eyebrow red">OPERATIVE DOWN</div>
        <h2 class="head big red">SIGNAL LOST</h2>
        <div class="summary-top" data-dead-top></div>
        <div class="stats"></div>
        <div class="menu summary-menu" data-dead-menu></div>
      </div>`,
    );
    this.add(
      'won',
      `<div class="screen" id="won">
        <div class="eyebrow">B9 · THE VOLT CORE</div>
        <h2 class="head big">CORE SILENCED</h2>
        <div class="summary-top" data-won-top></div>
        <div class="stats"></div>
        <div class="menu summary-menu" data-won-menu></div>
      </div>`,
    );

    this.busyEl = h(`<div class="ad-busy"><div class="spinner"></div><span class="busy-txt">LOADING...</span></div>`);
    document.body.appendChild(this.busyEl);

    this.toastEl = h(`<div class="ach-toast"><div class="toast-k">BADGE UNLOCKED</div><div class="toast-t"></div><div class="toast-s"></div></div>`);
    document.body.appendChild(this.toastEl);

    this.buildSettings();

    window.addEventListener('keydown', (e) => {
      if (!this.current || this.current === 'loading' || this.current === 'splash1' || this.current === 'splash2' || this.busyEl.classList.contains('on')) return;
      const k = e.code;
      if (k === 'ArrowDown' || k === 'KeyS') this.move(1, 0);
      else if (k === 'ArrowUp' || k === 'KeyW') this.move(-1, 0);
      else if (k === 'ArrowLeft' || k === 'KeyA') this.move(0, -1);
      else if (k === 'ArrowRight' || k === 'KeyD') this.move(0, 1);
      else if (k === 'Enter' || k === 'Space' || k === 'NumpadEnter') this.activate();
      else if (k === 'Escape' || k === 'Backspace' || k === 'KeyP') this.cancel();
      else if ((this.current === 'implant' || this.current === 'modpick') && /^Digit[1-3]$/.test(k)) this.pickCard(Number(k.slice(5)) - 1);
      else return;
      e.preventDefault();
    });
  }

  private add(id: ScreenId, html: string) {
    const el = h(html);
    document.body.appendChild(el);
    this.els.set(id, el);
    el.addEventListener('click', (e) => {
      if (this.busyEl.classList.contains('on')) return;
      const b = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!b || !el.contains(b)) return;
      this.choose(b);
    });
    el.addEventListener('pointermove', (e) => {
      const b = (e.target as HTMLElement).closest('.btn, .card') as HTMLElement | null;
      if (!b) return;
      const i = this.items().indexOf(b);
      if (i >= 0 && i !== this.focus) {
        this.focus = i;
        this.paint();
      }
    });
  }

  /** Plays the mandatory Dual Splash sequence: 1) VOLT CORE logo -> 2) Official F7 Developer video */
  async playDualSplash(): Promise<void> {
    // Splash 1: VOLT CORE Logo
    await new Promise<void>((resolve) => {
      let done = false;
      const el = this.get('splash1');
      const finish = () => {
        if (done) return;
        done = true;
        el.removeEventListener('pointerdown', finish);
        resolve();
      };
      this.show('splash1');
      el.addEventListener('pointerdown', finish);
      setTimeout(finish, 1550);
    });

    // Splash 2: Official F7 Developer Brand Video (silent, orientation-matched, tap-to-skip, 4.5s guard)
    await new Promise<void>((resolve) => {
      let done = false;
      const el = this.get('splash2');
      const vid = el.querySelector('.f7-video') as HTMLVideoElement;
      const fb = el.querySelector('.f7-fallback') as HTMLElement;
      const isPort = window.innerHeight > window.innerWidth;
      vid.src = isPort ? './assets/brand/f7_splash_port.mp4' : './assets/brand/f7_splash_land.mp4';
      vid.muted = true;
      vid.currentTime = 0;
      fb.style.display = 'none';

      const finish = () => {
        if (done) return;
        done = true;
        el.removeEventListener('pointerdown', finish);
        vid.onended = null;
        vid.onerror = null;
        try {
          vid.pause();
        } catch {
        }
        resolve();
      };

      this.show('splash2');
      el.addEventListener('pointerdown', finish);
      vid.onended = finish;
      vid.onerror = () => {
        fb.style.display = 'flex';
        setTimeout(finish, 1400);
      };
      void vid.play().catch(() => {
        fb.style.display = 'flex';
        setTimeout(finish, 1400);
      });
      setTimeout(finish, 4600);
    });
  }

  showOnboarding() {
    this.onboardStep = 0;
    this.paintOnboarding();
    this.show('onboarding');
  }

  private paintOnboarding() {
    const el = this.get('onboarding');
    const s = ONBOARD_SLIDES[this.onboardStep];
    (el.querySelector('[data-ob-eye]') as HTMLElement).textContent = s.eyebrow;
    (el.querySelector('[data-ob-title]') as HTMLElement).textContent = s.title;
    (el.querySelector('[data-ob-body]') as HTMLElement).textContent = s.body;
    (el.querySelector('[data-ob-dots]') as HTMLElement).innerHTML = ONBOARD_SLIDES.map((_, i) => `<i class="${i === this.onboardStep ? 'on' : ''}"></i>`).join('');
    const nextBtn = el.querySelector('[data-act="ob_next"] span') as HTMLElement;
    nextBtn.textContent = this.onboardStep === ONBOARD_SLIDES.length - 1 ? 'START PLAYING' : 'NEXT';
  }

  advanceOnboarding(): boolean {
    if (this.onboardStep < ONBOARD_SLIDES.length - 1) {
      this.onboardStep++;
      this.paintOnboarding();
      return false;
    }
    return true;
  }

  showOfflineHarvest(hInfo: OfflineHarvest) {
    const el = this.get('offline');
    const hrs = Math.floor(hInfo.minutes / 60);
    const mins = hInfo.minutes % 60;
    const dur = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    (el.querySelector('[data-off-text]') as HTMLElement).textContent =
      `Your subterranean base reactor stayed active for ${dur} while you were offline (generating ${hInfo.ratePerHour} Shards/hr, capped at 12 hours). Collect your Core Shards now to upgrade your Tactical Armory.`;
    (el.querySelector('[data-off-amt]') as HTMLElement).textContent = `+${hInfo.shards} CORE SHARDS`;
    this.show('offline');
  }

  setBusy(on: boolean, text = 'LOADING...') {
    this.busyEl.classList.toggle('on', on);
    (this.busyEl.querySelector('.busy-txt') as HTMLElement).textContent = text;
  }

  toast(title: string, sub: string, kind = 'BADGE UNLOCKED') {
    (this.toastEl.querySelector('.toast-k') as HTMLElement).textContent = kind;
    (this.toastEl.querySelector('.toast-t') as HTMLElement).textContent = title;
    (this.toastEl.querySelector('.toast-s') as HTMLElement).textContent = sub;
    this.toastEl.classList.add('on');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('on'), 3200);
  }

  refreshTitle() {
    const el = this.get('title');
    const p = profile.data;
    (el.querySelector('[data-shards]') as HTMLElement).textContent = String(p.shards);
    (el.querySelector('[data-best-score]') as HTMLElement).textContent = p.bestScore.toLocaleString();
    (el.querySelector('[data-best-floor]') as HTMLElement).textContent = p.bestFloor ? `B${p.bestFloor}` : '—';

    const daily = el.querySelector('.daily-btn') as HTMLElement;
    if (profile.canClaimDaily()) {
      const next = profile.nextDailyReward();
      daily.classList.add('ready');
      daily.classList.remove('claimed');
      daily.innerHTML = `<span>DAILY DAY ${next.day} · +${next.amount}</span>`;
    } else {
      daily.classList.remove('ready');
      daily.classList.add('claimed');
      daily.innerHTML = `<span>DAILY ✓</span>`;
    }

    const iapPill = el.querySelector('[data-iap-pill]') as HTMLElement;
    if (p.adsRemoved) {
      iapPill.classList.add('pro');
      iapPill.innerHTML = `<span>AD-FREE PRO ✓</span>`;
    } else {
      iapPill.classList.remove('pro');
      iapPill.innerHTML = `<span>REMOVE ADS · ${IAP_PRICE_LABEL}</span>`;
    }

    el.querySelectorAll<HTMLElement>('[data-mode-group] .seg').forEach((b) => {
      const m = b.dataset.act?.split(':')[1] as GameMode;
      b.classList.toggle('on', m === p.mode);
    });
    el.querySelectorAll<HTMLElement>('[data-diff-group] .seg').forEach((b) => {
      const d = b.dataset.act?.split(':')[1] as Difficulty;
      b.classList.toggle('on', d === p.difficulty);
    });

    const strip = el.querySelector('[data-suits]') as HTMLElement;
    strip.innerHTML = SUITS.map((s) => {
      const owned = p.unlockedSuits.includes(s.id);
      const active = p.suit === s.id;
      const afford = p.shards >= s.cost;
      const status = active ? 'EQUIPPED' : owned ? 'SELECT' : `${s.cost} SHARDS`;
      return `<div class="suit-card${active ? ' active' : ''}${!owned ? ' locked' : ''}${!owned && afford ? ' buyable' : ''}" style="--sa:${s.accent}" data-act="suit:${s.id}">
        <div class="sc-top"><span class="sc-dot"></span><span class="sc-nm">${s.name}</span><span class="sc-st">${status}</span></div>
        <div class="sc-desc">${s.desc}</div>
      </div>`;
    }).join('');
  }

  refreshSettingsIap() {
    const box = this.get('settings').querySelector('[data-settings-iap]') as HTMLElement;
    if (!box) return;
    if (profile.data.adsRemoved) {
      box.innerHTML = `<div class="pro-banner">AD-FREE PRO ACTIVE ✓ · THANK YOU FOR SUPPORTING F7 DEVELOPER</div>`;
    } else {
      box.innerHTML = `
        <div class="iap-row">
          ${btn(`REMOVE ADS · ${IAP_PRICE_LABEL}`, 'buy_remove_ads', 'reward')}
          ${btn('RESTORE PURCHASE', 'restore_iap')}
        </div>`;
    }
    const sel = this.get('settings').querySelector<HTMLSelectElement>('[data-theme-sel]');
    if (sel) sel.value = profile.data.theme;
  }

  refreshArmory() {
    const el = this.get('armory');
    const p = profile.data;
    (el.querySelector('[data-armory-shards]') as HTMLElement).textContent = String(p.shards);
    (el.querySelector('[data-reactor-rate]') as HTMLElement).textContent = `${profile.offlineRatePerHour()}/HR`;
    const grid = el.querySelector('[data-armory-grid]') as HTMLElement;
    grid.innerHTML = UPGRADES.map((u) => {
      const rank = p.upgrades[u.id] ?? 0;
      const maxed = rank >= u.maxRank;
      const cost = profile.upgradeCost(u.id);
      const canBuy = !maxed && p.shards >= cost;
      const pips = Array.from({ length: u.maxRank }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('');
      return `<div class="arm-card${maxed ? ' maxed' : ''}${canBuy ? ' can' : ''}" data-act="buy:${u.id}">
        <div class="arm-hd"><span class="arm-nm">${u.name}</span><span class="arm-rk">MK ${rank}/${u.maxRank}</span></div>
        <div class="arm-pips">${pips}</div>
        <div class="arm-desc">${u.desc}</div>
        <div class="arm-ft"><span class="arm-cur">${rank > 0 ? u.perRankLabel(rank) : 'BASE'}</span><span class="arm-cost">${maxed ? 'MAXED' : `${cost} SHARDS`}</span></div>
      </div>`;
    }).join('');
  }

  refreshAchievements() {
    const el = this.get('achievements');
    const got = profile.data.achievements;
    (el.querySelector('[data-ach-count]') as HTMLElement).textContent = `${got.length} / ${ACHIEVEMENTS.length} UNLOCKED`;
    const grid = el.querySelector('[data-ach-grid]') as HTMLElement;
    grid.innerHTML = ACHIEVEMENTS.map((a) => {
      const ok = got.includes(a.id);
      return `<div class="ach-card${ok ? ' done' : ''}">
        <div class="ach-hd"><span class="ach-nm">${a.name}</span><span class="ach-rw">${ok ? 'UNLOCKED ✓' : `+${a.reward} SHARDS`}</span></div>
        <div class="ach-desc">${a.desc}</div>
      </div>`;
    }).join('');
  }

  get(id: ScreenId) {
    return this.els.get(id)!;
  }

  show(id: ScreenId | null, back: ScreenId | null = null) {
    if (id === 'title') this.refreshTitle();
    if (id === 'armory') this.refreshArmory();
    if (id === 'achievements') this.refreshAchievements();
    if (id === 'settings') this.refreshSettingsIap();
    for (const [k, el] of this.els) el.classList.toggle('on', k === id);
    this.current = id;
    this.back = back;
    this.focus = 0;
    this.shownAt = performance.now();
    this.paint();
  }

  loading(p: number, what: string) {
    const el = this.get('loading');
    (el.querySelector('.bar i') as HTMLElement).style.width = `${Math.round(p * 100)}%`;
    (el.querySelector('.what') as HTMLElement).textContent = what;
  }

  implant(choices: ImplantDef[], levels: Record<string, number>, floor: number, pick: (id: string) => void) {
    const el = this.get('implant');
    (el.querySelector('.what') as HTMLElement).textContent = `BEFORE SECTOR B${floor}`;
    const cards = el.querySelector('.cards') as HTMLElement;
    cards.innerHTML = '';
    choices.forEach((c, i) => {
      const lv = levels[c.id] ?? 0;
      const card = h(
        `<div class="card" data-act="implant:${c.id}"><span class="key">${i + 1}</span>${icon(c.id)}<span class="nm">${c.name}</span><span class="tx">${c.text}</span><span class="lv">${lv ? `MK ${lv} → MK ${lv + 1}` : 'NEW'}</span></div>`,
      );
      cards.appendChild(card);
    });
    this.implantPick = pick;
    this.show('implant');
  }

  modpick(choices: OverclockMod[], ranks: Record<ModId, number>, level: number, pick: (id: ModId) => void) {
    const el = this.get('modpick');
    (el.querySelector('.what') as HTMLElement).textContent = `COMBAT LEVEL ${level}  ·  INSTANT OVERCLOCK`;
    const cards = el.querySelector('.cards') as HTMLElement;
    cards.innerHTML = '';
    choices.forEach((c, i) => {
      const lv = ranks[c.id] ?? 0;
      const card = h(
        `<div class="card mod-card" data-act="mod:${c.id}"><span class="key">${i + 1}</span>${icon(c.id)}<span class="mod-tag">${c.tag}</span><span class="nm">${c.name}</span><span class="tx">${c.text}</span><span class="lv">${lv ? `RANK ${lv} → ${lv + 1}/${c.maxRank}` : `NEW · MAX ${c.maxRank}`}</span></div>`,
      );
      cards.appendChild(card);
    });
    this.modPickCb = pick;
    this.show('modpick');
  }

  stats(id: 'dead' | 'won', s: RunStats, extra: SummaryExtras) {
    const scr = this.get(id);
    if (id === 'won') {
      (scr.querySelector('.eyebrow') as HTMLElement).textContent = extra.extracted ? `SECTOR B${s.floors} · SAFE EXTRACTION` : 'B9 · THE VOLT CORE';
      (scr.querySelector('.head') as HTMLElement).textContent = extra.extracted ? 'EXTRACTION COMPLETE' : 'CORE SILENCED';
    }
    const top = scr.querySelector(`[data-${id}-top]`) as HTMLElement;
    top.innerHTML = `
      <div class="grade-badge g-${extra.grade.toLowerCase()}">${extra.grade}</div>
      <div class="sum-meta">
        <div class="sum-score">${extra.score.toLocaleString()} PTS ${extra.isNewBest ? '<em class="new-best">NEW BEST!</em>' : ''}</div>
        <div class="sum-shards">+${extra.shards} CORE SHARDS EARNED${extra.riskMul && extra.riskMul > 1 ? ` (×${extra.riskMul.toFixed(1)} RISK)` : ''}</div>
      </div>
    `;

    const el = scr.querySelector('.stats') as HTMLElement;
    const m = Math.floor(s.time / 60);
    const sec = Math.floor(s.time % 60);
    const acc = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
    const rows: [string, string][] = [
      ['DEEPEST SECTOR', `B${s.floors}`],
      ['HOSTILES DOWN', String(s.kills)],
      ['ACCURACY', `${acc}%`],
      ['DAMAGE TAKEN', String(Math.round(s.damage))],
      ['TIME', `${m}:${String(sec).padStart(2, '0')}`],
    ];
    el.innerHTML = rows.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('');

    const menu = scr.querySelector(`[data-${id}-menu]`) as HTMLElement;
    const parts: string[] = [];
    if (id === 'dead' && extra.canRevive) parts.push(btn('SECOND CHANCE · REVIVE (AD)', 'revive', 'reward'));
    if (extra.canDoubleShards) parts.push(btn(`CLAIM 2× SHARDS (+${extra.shards}) (AD)`, 'double_shards', 'reward'));
    if (id === 'dead') parts.push(btn('RETRY THIS FLOOR', 'retry', 'primary'));
    parts.push(btn('NEW DESCENT', 'new', id === 'won' ? 'primary' : ''));
    parts.push(btn('ARMORY', 'armory_over'));
    parts.push(btn('SHARE SCORE', 'share'));
    parts.push(btn('TITLE', 'title'));
    menu.innerHTML = parts.join('');
    this.paint();
  }

  poll(dt: number) {
    if (this.busyEl.classList.contains('on')) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp: Gamepad | null = null;
    for (const p of pads) if (p && p.connected) gp = p;
    if (!gp) return;
    if (!this.current || this.current === 'loading') {
      this.padPrev = gp.buttons.map((x) => x.pressed);
      return;
    }
    const b = (i: number) => !!gp!.buttons[i]?.pressed;
    const edge = (i: number) => b(i) && !this.padPrev[i];
    const ly = gp.axes[1] ?? 0;
    const lx = gp.axes[0] ?? 0;
    const up = b(12) || ly < -0.6;
    const down = b(13) || ly > 0.6;
    const left = b(14) || lx < -0.6;
    const right = b(15) || lx > 0.6;
    this.padRepeat -= dt;
    if ((up || down || left || right) && this.padRepeat <= 0) {
      this.padRepeat = this.padRepeat < -0.5 ? 0.28 : 0.16;
      if (up) this.move(-1, 0);
      else if (down) this.move(1, 0);
      else if (left) this.move(0, -1);
      else this.move(0, 1);
    }
    if (!(up || down || left || right)) this.padRepeat = -1;
    if (edge(0)) this.activate();
    if (edge(1)) this.cancel();
    if (edge(9) && this.current === 'pause') this.onAct('resume');
    this.padPrev = gp.buttons.map((x) => x.pressed);
  }

  private items(): HTMLElement[] {
    if (!this.current) return [];
    const el = this.get(this.current);
    const list: HTMLElement[] = [];
    if (this.current === 'settings') for (const r of this.rows) list.push(r.label);
    list.push(...(Array.from(el.querySelectorAll('.btn, .card')) as HTMLElement[]));
    return list;
  }

  private paint() {
    const items = this.items();
    if (!this.current) return;
    const el = this.get(this.current);
    for (const x of Array.from(el.querySelectorAll('.focus'))) x.classList.remove('focus');
    const f = items[this.focus];
    if (f) f.classList.add('focus');
  }

  private move(dy: number, dx: number) {
    const items = this.items();
    if (!items.length) return;
    if (this.current === 'implant' || this.current === 'modpick') {
      const d = dx || dy;
      this.focus = (this.focus + d + items.length) % items.length;
    } else if (dx && this.current === 'settings' && this.focus < this.rows.length) {
      this.rows[this.focus].adjust(dx);
      return;
    } else if (dy) {
      this.focus = (this.focus + dy + items.length) % items.length;
    } else return;
    this.onSound('ui_tap');
    this.paint();
  }

  private activate() {
    if (performance.now() - this.shownAt < 250) return;
    const items = this.items();
    const f = items[this.focus];
    if (!f) return;
    if (this.current === 'settings' && this.focus < this.rows.length) {
      this.rows[this.focus].adjust(1);
      return;
    }
    this.choose(f);
  }

  cancel() {
    if (performance.now() - this.shownAt < 200) return;
    if (this.current === 'settings' || this.current === 'howto' || this.current === 'armory' || this.current === 'achievements' || this.current === 'about') {
      this.onAct('back');
    } else if (this.current === 'pause') {
      this.onAct('resume');
    }
  }

  private pickCard(i: number) {
    const cards = this.items();
    if (cards[i]) this.choose(cards[i]);
  }

  private choose(b: HTMLElement) {
    const act = b.dataset.act;
    if (!act) return;
    this.onSound('ui_ok');
    if (act.startsWith('implant:')) {
      const pick = this.implantPick;
      this.implantPick = null;
      if (pick) pick(act.slice(8));
      return;
    }
    if (act.startsWith('mod:')) {
      const pick = this.modPickCb;
      this.modPickCb = null;
      if (pick) pick(act.slice(4) as ModId);
      return;
    }
    if (act.startsWith('mode:')) {
      profile.data.mode = act.slice(5) as GameMode;
      profile.save();
      this.refreshTitle();
      return;
    }
    if (act.startsWith('diff:')) {
      profile.data.difficulty = act.slice(5) as Difficulty;
      profile.save();
      this.refreshTitle();
      return;
    }
    if (act.startsWith('suit:')) {
      const id = act.slice(5) as SuitId;
      const res = profile.selectOrBuySuit(id);
      if (res === 'locked') this.toast('INSUFFICIENT SHARDS', 'Earn more Core Shards in combat or Armory.', 'SUIT LOCKED');
      else if (res === 'unlocked') this.toast('SUIT UNLOCKED', `${SUITS.find((s) => s.id === id)?.name} equipped!`, 'NEW LOADOUT');
      this.refreshTitle();
      return;
    }
    if (act.startsWith('buy:')) {
      const id = act.slice(4) as UpgradeId;
      if (!profile.buyUpgrade(id)) {
        const u = UPGRADES.find((x) => x.id === id)!;
        if ((profile.data.upgrades[id] ?? 0) >= u.maxRank) this.toast(u.name, 'Already at maximum rank.', 'MAXED OUT');
        else this.toast('NEED MORE SHARDS', 'Complete sectors or claim supply.', 'ARMORY');
      } else {
        this.onSound('implant');
      }
      this.refreshArmory();
      return;
    }
    this.onAct(act);
  }

  get backTo() {
    return this.back;
  }

  private buildSettings() {
    const grid = this.get('settings').querySelector('.settings') as HTMLElement;
    const s = this.settings;
    const save = () => {
      saveSettings(s);
      this.onSettings(s);
    };

    // Theme Selector (Standar F7 Developer — Light default + Dark + Cyber)
    {
      const lab = h(`<label>THEME</label>`);
      const sel = h(`<select data-theme-sel><option value="light">LIGHT (DEFAULT)</option><option value="dark">DARK</option><option value="cyber">CYBER NEON</option></select>`) as HTMLSelectElement;
      const val = h(`<span class="val"></span>`);
      const opts: ThemeMode[] = ['light', 'dark', 'cyber'];
      sel.value = profile.data.theme;
      sel.addEventListener('change', () => {
        const t = sel.value as ThemeMode;
        profile.data.theme = t;
        profile.save();
        this.onTheme(t);
      });
      grid.append(lab, sel, val);
      this.rows.push({
        label: lab,
        adjust: (d) => {
          const i = (opts.indexOf(profile.data.theme) + d + opts.length) % opts.length;
          profile.data.theme = opts[i];
          sel.value = opts[i];
          profile.save();
          this.onTheme(opts[i]);
        },
      });
    }

    const range = (label: string, key: 'music' | 'sfx' | 'voice', min: number, max: number, step: number, fmt: (v: number) => string) => {
      const lab = h(`<label>${label}</label>`);
      const inp = h(`<input type="range" min="${min}" max="${max}" step="${step}">`) as HTMLInputElement;
      const val = h(`<span class="val"></span>`);
      inp.value = String(s[key]);
      val.textContent = fmt(s[key]);
      inp.addEventListener('input', () => {
        s[key] = Number(inp.value);
        val.textContent = fmt(s[key]);
        save();
      });
      grid.append(lab, inp, val);
      this.rows.push({
        label: lab,
        adjust: (d) => {
          s[key] = Math.min(max, Math.max(min, Math.round((s[key] + d * step) / step) * step));
          inp.value = String(s[key]);
          val.textContent = fmt(s[key]);
          save();
        },
      });
    };
    const toggle = (label: string, key: 'assist') => {
      const lab = h(`<label>${label}</label>`);
      const inp = h(`<input type="checkbox">`) as HTMLInputElement;
      const val = h(`<span class="val"></span>`);
      const show = () => {
        inp.checked = s[key];
        val.textContent = s[key] ? 'ON' : 'OFF';
      };
      show();
      inp.addEventListener('change', () => {
        s[key] = inp.checked;
        show();
        save();
      });
      const wrap = h(`<div></div>`);
      wrap.appendChild(inp);
      grid.append(lab, wrap, val);
      this.rows.push({
        label: lab,
        adjust: () => {
          s[key] = !s[key];
          show();
          save();
        },
      });
    };
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    toggle('AIM ASSIST · TOUCH & PAD', 'assist');
    {
      const lab = h(`<label>GRAPHICS</label>`);
      const sel = h(`<select><option value="auto">AUTO</option><option value="low">FAST</option><option value="high">SHARP</option></select>`) as HTMLSelectElement;
      const val = h(`<span class="val"></span>`);
      const opts: Settings['quality'][] = ['auto', 'low', 'high'];
      sel.value = s.quality;
      sel.addEventListener('change', () => {
        s.quality = sel.value as Settings['quality'];
        save();
      });
      grid.append(lab, sel, val);
      this.rows.push({
        label: lab,
        adjust: (d) => {
          const i = (opts.indexOf(s.quality) + d + opts.length) % opts.length;
          s.quality = opts[i];
          sel.value = s.quality;
          save();
        },
      });
    }
    range('AMBIENCE', 'music', 0, 1, 0.05, pct);
    range('EFFECTS', 'sfx', 0, 1, 0.05, pct);
    range('RADIO', 'voice', 0, 1, 0.05, pct);
  }
}
