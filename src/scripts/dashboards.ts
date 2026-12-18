/**
 * Live product dashboards: each one plays a short story the first time it is
 * reached (and on demand), and has a few real controls. Plain DOM, no
 * libraries. With reduced motion, everything shows in its final state and the
 * controls still work, just without the animation.
 */
import { prefersReducedMotion } from './lazy';

const reduced = prefersReducedMotion();
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Runs `step(progress)` over `ms`, resolving when done. Cancels via the signal. */
function tween(ms: number, step: (k: number) => void, signal: { cancelled: boolean }) {
  return new Promise<void>((resolve) => {
    const t0 = performance.now();
    const tick = (now: number) => {
      if (signal.cancelled) return resolve();
      const k = Math.min(1, (now - t0) / ms);
      step(k);
      if (k < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* --- Realm: a graded run --------------------------------------------------- */
function realm(root: HTMLElement) {
  const statuses = [...root.querySelectorAll<HTMLElement>('[data-realm-status]')];
  const reward = root.querySelector<HTMLElement>('[data-realm-reward]')!;
  const pct = root.querySelector<HTMLElement>('[data-realm-pct]')!;
  const duration = root.querySelector<HTMLElement>('[data-realm-duration]')!;
  const calls = root.querySelector<HTMLElement>('[data-realm-calls]')!;
  const segs = [...root.querySelectorAll<HTMLElement>('.realm__seg')];
  const counts = [...root.querySelectorAll<HTMLElement>('[data-realm-count]')];
  const done = root.querySelector<HTMLElement>('[data-realm-done]');
  const finalReward = Number(reward.textContent);
  const finalCalls = Number(calls.textContent);
  const finalSeconds = Number(duration.dataset.seconds);
  const fmtTime = (s: number) =>
    `${Math.floor(s / 60)}m ${String(Math.floor(s % 60)).padStart(2, '0')}s`;

  // Criteria work like an accordion with one section always open, so the card
  // never changes height (a collapse would shift the page on phones). The
  // card's min-height is locked to its tallest state, in em so it scales.
  const crits = [...root.querySelectorAll<HTMLElement>('[data-realm-crit]')];
  const critCard = root.querySelector<HTMLElement>('.realm__criteria');
  const setOpen = (sec: HTMLElement) =>
    crits.forEach((c) => {
      c.classList.toggle('is-open', c === sec);
      c.querySelector('.realm__crit-head')?.setAttribute('aria-expanded', String(c === sec));
    });
  const openCrit = (sec: HTMLElement) => {
    if (sec.classList.contains('is-open')) return;
    setOpen(sec);
    if (reduced || !root.classList.contains('is-playing')) return;
    // Rows of the newly opened criterion grade in quickly.
    sec.querySelectorAll<HTMLElement>('[data-realm-row]').forEach((r, n) => {
      r.classList.remove('is-shown', 'is-graded');
      setTimeout(() => r.classList.add('is-shown'), 60 + n * 110);
      setTimeout(() => r.classList.add('is-graded'), 300 + n * 110);
    });
  };
  crits.forEach((sec) =>
    sec.querySelector('.realm__crit-head')?.addEventListener('click', () => openCrit(sec)),
  );
  let lockedWidth = 0;
  new ResizeObserver(() => {
    const w = root.offsetWidth;
    if (!critCard || !w || w === lockedWidth) return;
    lockedWidth = w;
    const current = crits.find((c) => c.classList.contains('is-open')) ?? crits[crits.length - 1];
    critCard.style.minHeight = '';
    let tallest = 0;
    for (const c of crits) {
      setOpen(c);
      tallest = Math.max(tallest, critCard.offsetHeight);
    }
    setOpen(current);
    critCard.style.minHeight = `${tallest / parseFloat(getComputedStyle(critCard).fontSize)}em`;
  }).observe(root);

  const setStatus = (running: boolean) =>
    statuses.forEach((s) => {
      s.classList.toggle('is-running', running);
      s.textContent = (running ? s.dataset.running : s.dataset.done) ?? '';
    });

  let signal = { cancelled: false };
  async function play() {
    signal.cancelled = true;
    signal = { cancelled: false };
    const sig = signal;
    if (reduced) return;
    root.classList.add('is-playing');
    // Grade the rows of whichever criterion is open.
    const rows = [...root.querySelectorAll<HTMLElement>('.realm__crit.is-open [data-realm-row]')];
    root
      .querySelectorAll('[data-realm-row]')
      .forEach((r) => r.classList.remove('is-shown', 'is-graded'));
    setStatus(true);
    const run = tween(
      4200,
      (k) => {
        const e = ease(k);
        reward.textContent = (finalReward * e).toFixed(3);
        pct.textContent = `${(finalReward * e * 100).toFixed(1)}%`;
        calls.textContent = String(Math.round(finalCalls * Math.min(1, k * 1.1)));
        duration.textContent = fmtTime(finalSeconds * k);
        segs.forEach((s) => s.style.setProperty('--grow', String(e)));
        counts.forEach(
          (c) =>
            (c.textContent = Math.round(Number(c.dataset.realmCount) * e).toLocaleString('en-US')),
        );
      },
      sig,
    );
    for (const r of rows) {
      await wait(700);
      if (sig.cancelled) return;
      r.classList.add('is-shown');
      await wait(450);
      r.classList.add('is-graded');
    }
    await run;
    if (sig.cancelled) return;
    setStatus(false);
    done?.classList.remove('is-flash');
    void done?.offsetWidth;
    done?.classList.add('is-flash');
  }
  root.querySelector('[data-realm-replay]')?.addEventListener('click', play);
  root.querySelector('[data-realm-done]')?.addEventListener('click', play);
  return play;
}

/* --- Cortex: judge agreement ----------------------------------------------- */
function cortex(root: HTMLElement) {
  const kpis = [...root.querySelectorAll<HTMLElement>('[data-cortex-kpi]')];
  const plot = root.querySelector<HTMLElement>('[data-cortex-plot]')!;
  const tip = root.querySelector<HTMLElement>('[data-cortex-tip]')!;
  const pts = [...plot.querySelectorAll<HTMLElement>('.cortex__pt')];
  const within = root.querySelector<HTMLElement>('[data-cortex-within]')!;
  const count = root.querySelector<HTMLElement>('[data-cortex-points]')!;
  const forms = [...root.querySelectorAll<HTMLButtonElement>('[data-cortex-form]')];
  const rangeBtn = root.querySelector<HTMLButtonElement>('[data-cortex-range]')!;
  const rangeLabel = root.querySelector<HTMLElement>('[data-cortex-range-label]')!;
  const ranges: string[] = JSON.parse(rangeBtn.dataset.ranges ?? '[]');
  let range = 1;
  const off = new Set<number>();
  const fmt = (el: HTMLElement, v: number) =>
    `${v.toFixed(Number(el.dataset.decimals))}${el.dataset.suffix ?? ''}`;
  // Counts scale with the date range; rates and averages only drift a little.
  const kpiValue = (el: HTMLElement, scale: number) =>
    Number(el.dataset.cortexKpi) * (el.dataset.suffix ? 1 + (scale - 1) * 0.015 : scale);

  // Recount the footer stats for the forms that are switched on.
  function stats() {
    const on = pts.filter((p) => !off.has(Number(p.dataset.form)));
    const ok = on.filter((p) => Math.abs(Number(p.dataset.x) - Number(p.dataset.y)) <= 0.15).length;
    count.textContent = String(on.length);
    within.textContent = `${on.length ? Math.round((ok / on.length) * 100) : 0}%`;
  }

  forms.forEach((b) =>
    b.addEventListener('click', () => {
      const f = Number(b.dataset.cortexForm);
      const nowOff = !off.has(f);
      if (nowOff) off.add(f);
      else off.delete(f);
      b.setAttribute('aria-pressed', String(!nowOff));
      pts.forEach((p) => p.classList.toggle('is-off', off.has(Number(p.dataset.form))));
      stats();
    }),
  );

  // Hover a point to read both scores.
  plot.addEventListener('pointerover', (e) => {
    const p = (e.target as HTMLElement).closest<HTMLElement>('.cortex__pt');
    if (!p) return;
    const name = forms[Number(p.dataset.form)]?.textContent?.trim() ?? '';
    tip.textContent = `${name} · ${p.dataset.x} / ${p.dataset.y}`;
    tip.style.left = `${p.offsetLeft}px`;
    tip.style.top = `${p.offsetTop}px`;
    tip.hidden = false;
  });
  plot.addEventListener('pointerout', (e) => {
    if ((e.target as HTMLElement).closest('.cortex__pt')) tip.hidden = true;
  });

  let signal = { cancelled: false };
  async function play(scale = 1) {
    signal.cancelled = true;
    signal = { cancelled: false };
    const sig = signal;
    kpis.forEach((k) => (k.textContent = fmt(k, kpiValue(k, scale))));
    if (reduced) return;
    root.classList.remove('is-settled', 'is-drawn');
    root.classList.add('is-playing');
    void root.offsetWidth;
    root.classList.add('is-drawn');
    const run = tween(
      1400,
      (k) => kpis.forEach((el) => (el.textContent = fmt(el, kpiValue(el, scale) * ease(k)))),
      sig,
    );
    await wait(500);
    if (sig.cancelled) return;
    root.classList.add('is-settled');
    await run;
  }

  // The date range cycles 7 / 30 / 90 days and reruns the story with scaled numbers.
  rangeBtn.addEventListener('click', () => {
    range = (range + 1) % ranges.length;
    rangeLabel.textContent = ranges[range];
    play([0.28, 1, 2.6][range] ?? 1);
  });
  stats();
  if (!reduced) root.classList.add('is-playing');
  return () => play(1);
}

/* --- Robotics: a clip reviewed across camera and LiDAR --------------------- */
function robotics(root: HTMLElement) {
  const frames = Number(root.dataset.frames) || 32;
  const frameEls = [...root.querySelectorAll<HTMLElement>('[data-robo-frame]')];
  const progress = root.querySelector<HTMLElement>('[data-robo-progress]')!;
  const camera = root.querySelector<HTMLElement>('[data-robo-camera]')!;
  const space = root.querySelector<HTMLElement>('[data-robo-space]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-robo-play]')!;
  const playLabel = root.querySelector<HTMLElement>('[data-robo-play-label]')!;
  const playIcon = playBtn.querySelector<HTMLElement>('.robo__play-icon')!;
  const GRASP = 22;
  let frame = GRASP;
  let timer = 0;

  // The gripper path across the camera frame: in from the top left, down onto the block.
  const path = (f: number) => {
    const k = Math.min(1, f / GRASP);
    const e = ease(k);
    return { x: 0.18 + e * 0.2, y: 0.12 + e * 0.2 + Math.sin(k * Math.PI) * 0.04 };
  };
  function render() {
    frameEls.forEach((el) => (el.textContent = String(frame)));
    progress.style.setProperty('--p', String(frame / frames));
    const { x, y } = path(frame);
    camera.style.setProperty('--bx', x.toFixed(3));
    camera.style.setProperty('--by', y.toFixed(3));
    space.classList.toggle('is-grasp', frame >= GRASP - 2);
  }
  function setPlaying(on: boolean) {
    clearInterval(timer);
    playLabel.textContent = (on ? playBtn.dataset.pause : playBtn.dataset.play) ?? '';
    playIcon.textContent = on ? '❚❚' : '▶';
    if (!on) return;
    if (frame >= frames) frame = 1;
    timer = window.setInterval(() => {
      frame += 1;
      render();
      if (frame >= frames) setPlaying(false);
    }, 125); // 8 fps, as the FPS picker says
  }
  playBtn.addEventListener('click', () =>
    setPlaying(playLabel.textContent === playBtn.dataset.play),
  );
  root.querySelectorAll<HTMLButtonElement>('[data-robo-step]').forEach((b) =>
    b.addEventListener('click', () => {
      setPlaying(false);
      frame = Math.min(frames, Math.max(1, frame + Number(b.dataset.roboStep)));
      render();
    }),
  );

  // Overlay switches: 2D box, 3D cuboid, LiDAR projection, 2D cuboids.
  root.querySelectorAll<HTMLButtonElement>('[data-robo-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      root
        .querySelectorAll<HTMLElement>(`[data-robo-layer="${b.dataset.roboToggle}"]`)
        .forEach((l) => (l.hidden = !on));
    }),
  );

  // 3D view presets.
  const viewBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-robo-view]')];
  const setView = (v: number) => {
    space.dataset.view = String(v);
    viewBtns.forEach((b, i) => {
      b.classList.toggle('is-active', i === v);
      b.setAttribute('aria-pressed', String(i === v));
    });
  };
  viewBtns.forEach((b) => b.addEventListener('click', () => setView(Number(b.dataset.roboView))));
  root.querySelector('[data-robo-reset]')?.addEventListener('click', () => setView(3));

  // Cosmetic tabs and the review flag.
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-robo-tab]')];
  tabs.forEach((t) =>
    t.addEventListener('click', () =>
      tabs.forEach((o) => {
        o.classList.toggle('is-active', o === t);
        o.setAttribute('aria-pressed', String(o === t));
      }),
    ),
  );
  const flag = root.querySelector<HTMLButtonElement>('[data-robo-flag]');
  flag?.addEventListener('click', () =>
    flag.setAttribute('aria-pressed', String(flag.getAttribute('aria-pressed') !== 'true')),
  );

  // Off-screen, stop playback.
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) setPlaying(false);
  }).observe(root);

  render();
  return () => {
    if (reduced) return;
    frame = 1;
    render();
    setTimeout(() => setPlaying(true), 900);
  };
}

const factories: Record<string, (el: HTMLElement) => () => void> = { realm, cortex, robotics };

/** Wires every dashboard and plays its story the first time it is mostly in view. */
export function initDashboards() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement & { __play?: () => void };
        io.unobserve(el);
        el.classList.add('is-in');
        el.__play?.();
      }
    },
    { threshold: 0.35 },
  );
  document.querySelectorAll<HTMLElement>('[data-dash]').forEach((el) => {
    const make = factories[el.dataset.dash ?? ''];
    if (!make) return;
    (el as HTMLElement & { __play?: () => void }).__play = make(el);
    io.observe(el);
  });
}
