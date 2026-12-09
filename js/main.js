// Theme
const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;

function applyTheme(theme) {
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else {
    root.removeAttribute('data-theme');
  }
}

const storedTheme = localStorage.getItem('theme');
const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(storedTheme || (systemPrefersDark ? 'dark' : 'light'));

if (themeToggle) {
  themeToggle.addEventListener('click', function () {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    applyTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
  });
}

// Header
const menuButton = document.querySelector('.header__menu');
const nav = document.querySelector('.header__nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });
}

// Footer year
const yearSpan = document.getElementById('footer-year');
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// Hero typing
const typedElement = document.getElementById('hero-typed');
const typedString = 'I design interfaces and write the code behind them.';

if (typedElement) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    typedElement.textContent = typedString;
  } else {
    let index = 0;
    const typeInterval = setInterval(function () {
      typedElement.textContent = typedString.slice(0, index + 1);
      index += 1;
      if (index >= typedString.length) {
        clearInterval(typeInterval);
      }
    }, 55);
  }
}

// Brands carousel
const viewport = document.getElementById('brands-viewport');
const prevButton = document.querySelector('.brands__control--prev');
const nextButton = document.querySelector('.brands__control--next');

if (viewport && prevButton && nextButton) {
  const scrollAmount = 200;

  prevButton.addEventListener('click', function () {
    viewport.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });

  nextButton.addEventListener('click', function () {
    viewport.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });
}

// Copy email
const copyButtons = document.querySelectorAll('.contact__copy');

copyButtons.forEach(function (button) {
  button.addEventListener('click', async function () {
    const value = button.getAttribute('data-copy');
    if (!value) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      const original = button.textContent;
      button.textContent = 'Copied';
      setTimeout(function () {
        button.textContent = original;
      }, 1500);
    } catch (error) {
      button.textContent = 'Failed';
    }
  });
});
