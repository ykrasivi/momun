// MOMUN site - small interactions, no dependencies

// Mobile nav
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

// Animated counters in the stats strip
const counters = document.querySelectorAll('.stat-num');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count || 0);
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.round(target * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.4 });
counters.forEach((el) => counterObserver.observe(el));

// Gentle fade-in for sections
const revealItems = document.querySelectorAll(
  '.about-text, .committee, .journey-step, .accordion details'
);
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('revealed');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.15 });
revealItems.forEach((el) => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// Committee modal
// EDIT DOCS: fill topic and docs text when the conference team sends materials
const COMMITTEE_INFO = {
  sc: {
    badge: 'SC',
    title: 'Security Council',
    topic: 'Announced soon.',
    docs: 'Will be published here before the conference.'
  },
  disec: {
    badge: 'DISEC',
    title: 'DISEC - Disarmament and International Security Committee',
    topic: 'Announced soon.',
    docs: 'Will be published here before the conference.'
  },
  hrc: {
    badge: 'HRC',
    title: 'Human Rights Council',
    topic: 'Announced soon.',
    docs: 'Will be published here before the conference.'
  }
};

const modal = document.getElementById('committee-modal');
const modalBadge = document.getElementById('modal-badge');
const modalTitle = document.getElementById('modal-title');
const modalTopic = document.getElementById('modal-topic');
const modalDocs = document.getElementById('modal-docs');
let lastTrigger = null;
let modalOpenedAt = 0;

function openCommittee(key, trigger) {
  const info = COMMITTEE_INFO[key];
  if (!info || !modal) return;
  modalBadge.textContent = info.badge;
  modalTitle.textContent = info.title;
  modalTopic.textContent = info.topic;
  modalDocs.textContent = info.docs;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  lastTrigger = trigger;
  modalOpenedAt = Date.now();
  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) closeBtn.focus();
}

function closeCommittee() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  if (lastTrigger) lastTrigger.focus();
}

document.querySelectorAll('.committee').forEach((card) => {
  card.addEventListener('click', () => openCommittee(card.dataset.committee, card));
});

if (modal) {
  // Backdrop: close only on clicks that land at least 300ms after opening,
  // so a double-click on the card does not instantly close the modal
  const backdrop = modal.querySelector('.modal-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      if (Date.now() - modalOpenedAt > 300) closeCommittee();
    });
  }
  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) closeBtn.addEventListener('click', closeCommittee);
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeCommittee();
    return;
  }
  // Focus trap: keep Tab inside the modal while it is open
  if (event.key !== 'Tab' || !modal || modal.hidden) return;
  const focusables = modal.querySelectorAll(
    'button, a[href], [tabindex]:not([tabindex="-1"])'
  );
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

// Current year in hero and footer
const year = new Date().getFullYear();
document.querySelectorAll('#hero-year, #footer-year').forEach((el) => {
  el.textContent = String(year);
});
