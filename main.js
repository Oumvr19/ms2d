// MS2D Conseil — menu mobile
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');

toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fermer' : 'Menu';
});

nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
    });
});

// Barre transparente tant qu'on est sur le hero
const header = document.querySelector('.header');
const hero = document.querySelector('.hero');
function updateHeader() {
    const menuOpen = nav.classList.contains('is-open');
    const overHero = hero && window.scrollY < hero.offsetHeight - header.offsetHeight;
    header.classList.toggle('is-over-hero', Boolean(overHero) && !menuOpen);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
toggle.addEventListener('click', updateHeader);
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', updateHeader));

// Apparitions au défilement et compteurs
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function runCounter(el) {
    const target = Number(el.dataset.count);
    const from = Number(el.dataset.from || 0);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
        const t = Math.min(Math.max((now - start) / duration, 0), 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(from + (target - from) * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

const revealEls = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            if (el.dataset.reveal === 'stagger') {
                el.querySelectorAll(':scope > *').forEach((li, i) => {
                    li.style.transitionDelay = `${i * 0.08}s`;
                    li.addEventListener('transitionend', () => { li.style.transitionDelay = ''; }, { once: true });
                });
            }
            el.classList.add('is-visible');
            el.querySelectorAll('[data-count]').forEach(runCounter);
            io.unobserve(el);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el) => io.observe(el));
} else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
}
