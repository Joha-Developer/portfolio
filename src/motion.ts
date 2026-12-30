import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

let lenis: Lenis | undefined;
let refreshFrame = 0;
let measure: (() => void) | undefined;
let previousPin: { source: string; progress: number } | undefined;

export function refreshMotion() {
  if (!measure || refreshFrame) return;
  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = 0;
    measure?.();
  });
}

export function scrollTo(target: number | HTMLElement, immediate = false) {
  const options = { immediate, offset: typeof target === 'number' ? 0 : -18 };
  if (lenis) {
    lenis.scrollTo(target, options);
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'instant' });
  } else {
    target.scrollIntoView({ behavior: 'instant' });
  }
}

const travel = (frame: HTMLElement) => Math.max(0, frame.scrollHeight - frame.clientHeight);

function showcaseMotion(box: HTMLElement, priority: number) {
  const images = Array.from(box.querySelectorAll<HTMLImageElement>('img[data-scroll-pan]'));
  const frames = images.map(image => image.parentElement!);
  const source = images[0]?.src;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let restore = previousPin?.source === source ? previousPin?.progress : undefined;
  let pin: ScrollTrigger | undefined;
  let distances: number[] = [];
  let progress = 0;
  let resizing = false;
  let manualProgress: number | undefined;
  let previousSpacing = 0;

  // One scroll position drives both frames, even when their aspect ratios differ.
  function pan(trigger: ScrollTrigger) {
    if (reduced.matches || resizing) return;
    progress = gsap.utils.clamp(0, 1, (trigger.scroll() - trigger.start) / (trigger.end - trigger.start));
    frames.forEach((frame, index) => {
      frame.scrollTop = Math.round(progress * distances[index]);
    });
  }

  function sync(trigger: ScrollTrigger) {
    distances = frames.map(travel);
    pan(trigger);
  }

  function release() {
    pin?.kill();
    pin = undefined;
    box.classList.remove('is-pinned');
    frames.forEach(frame => { frame.tabIndex = 0; });
  }

  function prepare() {
    // A fixed pin retains its old width until refresh. Measure the natural grid instead.
    if (resizing && pin && restore !== undefined) release();
    resizing = false;
    distances = frames.map(travel);
    if (box.offsetHeight + 16 > window.innerHeight || !distances.some(Boolean)) {
      release();
      return;
    }
    if (pin) return;
    if (manualProgress !== undefined) {
      restore = manualProgress;
      manualProgress = undefined;
    }
    box.classList.add('is-pinned');
    frames.forEach(frame => {
      if (frame !== document.activeElement) frame.tabIndex = -1;
    });
    distances = frames.map(travel);
    pin = ScrollTrigger.create({
      trigger: box,
      start: 'center center',
      end: () => '+=' + gsap.utils.clamp(400, 3200, Math.max(...frames.map(travel))),
      pin: true,
      pinSpacing: true,
      anticipatePin: 0.2,
      refreshPriority: priority,
      onUpdate: pan,
      onToggle: sync,
      onRefresh: sync,
    });
  }

  // GSAP rounds fixed bounds; observing the pin itself would refresh at each edge.
  const observer = new ResizeObserver(refreshMotion);
  observer.observe(box.parentElement!);
  return {
    ready: () => images.every(image => image.complete),
    prepare,
    beforeResize() {
      if (resizing) return;
      resizing = true;
      if (pin && progress > 0 && progress < 1) restore = progress;
      if (pin && progress === 1) previousSpacing = pin.end - pin.start;
    },
    onScroll() {
      if (manualProgress === undefined || resizing) return;
      const rect = box.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) manualProgress = undefined;
    },
    spacingChange() {
      if (!previousSpacing) return 0;
      const delta = (pin ? pin.end - pin.start : 0) - previousSpacing;
      previousSpacing = 0;
      return delta;
    },
    restorePosition() {
      if (restore === undefined) return;
      if (pin) {
        scrollTo(pin.start + restore * (pin.end - pin.start), true);
      } else {
        manualProgress = restore;
        const rect = box.getBoundingClientRect();
        scrollTo(window.scrollY + rect.top - Math.max(0, (innerHeight - rect.height) / 2), true);
        for (const frame of frames) frame.scrollTop = restore * travel(frame);
      }
      restore = undefined;
    },
    dispose() {
      observer.disconnect();
      const inside = pin && progress > 0 && progress < 1;
      if (inside) previousPin = { source, progress };
      release();
      if (inside && reduced.matches) {
        queueMicrotask(() => {
          if (!box.isConnected) return;
          box.scrollIntoView({ block: 'center', behavior: 'instant' });
          frames.forEach(frame => { frame.scrollTop = progress * travel(frame); });
        });
      }
    },
  };
}

// Filters replace cards without replacing the page. Each card owns its triggers and events.
function cardMotion(card: HTMLElement) {
  const events = new AbortController();
  const frames = Array.from(card.querySelectorAll<HTMLElement>('.mini-frame'));
  let hover: gsap.core.Tween | undefined;
  const context = gsap.context(() => {
    gsap.from(card, {
      y: 12, opacity: 0.72, duration: 0.5, ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: card, start: 'clamp(top 95%)', once: true },
    });
    if (!frames.length) return;
    const range = (frame: HTMLElement) => Math.min(travel(frame), frame.clientHeight * 2.4);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      function preview(active: boolean) {
        hover?.kill();
        hover = gsap.to(frames, {
          scrollTop: (index: number) => active ? range(frames[index]) : 0,
          duration: active ? 3.2 : 0.6,
          ease: active ? 'power1.inOut' : 'power2.out',
        });
      }
      card.addEventListener('mouseenter', () => preview(true), { signal: events.signal });
      card.addEventListener('mouseleave', () => preview(false), { signal: events.signal });
    } else {
      gsap.fromTo(frames, { scrollTop: 0 }, {
        scrollTop: (index: number) => range(frames[index]),
        ease: 'none',
        scrollTrigger: {
          trigger: card, start: 'top 78%', end: 'bottom 22%', scrub: true, invalidateOnRefresh: true,
        },
      });
    }
  });
  return () => {
    events.abort();
    hover?.kill();
    context.revert();
    frames.forEach(frame => { frame.scrollTop = 0; });
  };
}

export function mountMotion(app: HTMLElement) {
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const smoother = new Lenis({
      duration: 0.85,
      prevent: (element) => !!element.closest('dialog, .case-shots:not(.is-pinned) .case-shot-frame'),
    });
    lenis = smoother;
    smoother.on('scroll', ScrollTrigger.update);
    const frame = (time: number) => smoother.raf(time * 1000);
    gsap.ticker.add(frame);

    gsap.from('.hero-meta, .page-hero > .back-home, .page-hero > .project-category, .hero h1, .hero-role, .hero-pitch, .hero-actions, .case-details', {
      y: 14,
      opacity: 0.65,
      duration: 0.48,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    });

    gsap.to('.reading-progress', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true, invalidateOnRefresh: true },
    });

    app.querySelectorAll<HTMLElement>('.section-header, .archive > h2, .metric-grid > div, .experience-card li, .case-narrative section, .case-diagram, .education-list article').forEach((element) => {
      gsap.from(element, {
        y: 14,
        opacity: 0.68,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: element, start: 'clamp(top 93%)', once: true },
      });
    });

    const counters: { element: HTMLElement; value: string }[] = [];
    app.querySelectorAll<HTMLElement>('[data-count]').forEach((element) => {
      const value = element.textContent ?? '';
      const match = /^([+~]?)(\d+)(%?)$/.exec(value);
      if (!match) return;
      counters.push({ element, value });
      const amount = { current: 0 };
      const visual = document.createElement('span');
      const accessible = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      visual.textContent = value;
      accessible.className = 'sr-only';
      accessible.textContent = value;
      element.replaceChildren(visual, accessible);
      gsap.to(amount, {
        current: Number(match[2]),
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'clamp(top 95%)', once: true },
        onUpdate: () => {
          visual.textContent = `${match[1]}${Math.round(amount.current)}${match[3]}`;
        },
      });
    });

    const boxes = Array.from(app.querySelectorAll<HTMLElement>('.case-shots[data-scroll-showcase]'));
    const showcases = boxes.map((box, index) => showcaseMotion(box, boxes.length - index));
    previousPin = undefined;
    const cards = new Map<HTMLElement, () => void>();
    const events = new AbortController();
    const { signal } = events;
    const imageChanged = (event: Event) => {
      if (event.target instanceof HTMLImageElement && !event.target.closest('dialog')) refreshMotion();
    };
    app.addEventListener('load', imageChanged, { capture: true, signal });
    app.addEventListener('error', imageChanged, { capture: true, signal });
    let resizeTop: number | undefined;
    window.addEventListener('resize', () => {
      resizeTop ??= window.scrollY;
      showcases.forEach(showcase => showcase.beforeResize());
      refreshMotion();
    }, { signal });
    showcases.forEach(showcase => window.addEventListener('scroll', showcase.onScroll, { signal, passive: true }));
    document.fonts.ready.then(() => { if (!signal.aborted) refreshMotion(); });

    measure = () => {
      for (const [card, dispose] of cards) {
        if (app.contains(card)) continue;
        dispose();
        cards.delete(card);
      }
      app.querySelectorAll<HTMLElement>('.project-card, .backup-card').forEach(card => {
        if (!cards.has(card)) cards.set(card, cardMotion(card));
      });
      // Create pins in document order so every start includes all preceding spacers.
      const ready = showcases.every(showcase => showcase.ready());
      if (ready) showcases.forEach(showcase => showcase.prepare());
      ScrollTrigger.refresh();
      smoother.resize();
      if (ready && resizeTop !== undefined && showcases.length) {
        const top = showcases.reduce((sum, showcase) => sum + showcase.spacingChange(), resizeTop);
        if (Math.abs(top - window.scrollY) > 1) scrollTo(top, true);
      }
      resizeTop = undefined;
      if (ready) showcases.forEach(showcase => showcase.restorePosition());
    };
    refreshMotion();
    return () => {
      events.abort();
      cancelAnimationFrame(refreshFrame);
      refreshFrame = 0;
      measure = undefined;
      cards.forEach(dispose => dispose());
      showcases.forEach(showcase => showcase.dispose());
      gsap.ticker.remove(frame);
      smoother.destroy();
      lenis = undefined;
      for (const { element, value } of counters) element.textContent = value;
    };
  }, app);

  return () => {
    previousPin = undefined;
    media.revert();
  };
}
