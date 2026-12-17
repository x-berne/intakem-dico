/* ==========================================================================
   RED ORIGEN · Radial Gauge Scroll Animation
   Activa .is-animated al entrar en viewport (respeta prefers-reduced-motion).
   ========================================================================== */
(() => {
  const gauges = document.querySelectorAll('.ro-radial-gauge[data-gauge-value]');
  if (!gauges.length) return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const reveal = (el) => {
    el.classList.add('is-animated');
  };

  if (prefersReduced || typeof IntersectionObserver !== 'function') {
    gauges.forEach(reveal);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  gauges.forEach((gauge) => observer.observe(gauge));
})();
