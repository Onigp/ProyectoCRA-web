const menuButton = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const menuLabels = document.documentElement.lang === 'en'
  ? { open: 'Open menu', close: 'Close menu' }
  : { open: 'Abrir menú', close: 'Cerrar menú' };

function closeMenu() {
  if (!menuButton || !navLinks) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', menuLabels.open);
  navLinks.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}

if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? menuLabels.open : menuLabels.close);
    navLinks.classList.toggle('is-open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
  });

  navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

document.querySelectorAll('.pillar-toggle').forEach((button) => {
  const labels = document.documentElement.lang === 'en'
    ? { show: 'Show contribution', hide: 'Hide contribution' }
    : { show: 'Conocer su aporte', hide: 'Ocultar aporte' };

  button.addEventListener('click', () => {
    const card = button.closest('.pillar-card');
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    button.firstChild.textContent = isOpen ? `${labels.show} ` : `${labels.hide} `;
    card.classList.toggle('is-open', !isOpen);
  });
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}