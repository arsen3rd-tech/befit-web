/** Text blocks and cards rise into view as they are scrolled to. */
export function initReveal(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-shown');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  document.querySelectorAll('main .wrap').forEach((block) => {
    const items = block.querySelectorAll<HTMLElement>(
      ':scope > :is(p, h1, h2, .actions), .split > div:not(.stage) > *:not(.stage), .cards > li, .form, .map figcaption',
    );
    items.forEach((item, i) => {
      // What is on screen at load stays put; hiding it again would flicker.
      if (item.getBoundingClientRect().top < window.innerHeight) return;
      item.style.setProperty('--order', String(Math.min(i, 6)));
      item.classList.add('reveal');
      observer.observe(item);
    });
  });
}
