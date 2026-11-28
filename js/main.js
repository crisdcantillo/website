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

// Hero 3D network
const heroVisual = document.querySelector('.hero__visual');
const heroLines = document.querySelector('.hero__lines');
const heroNodes = Array.from(document.querySelectorAll('.hero__icon'));

if (heroVisual && heroLines && heroNodes.length) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Distribute nodes on a sphere.
  const radius = 1;
  const nodeData = heroNodes.map(function (node, index, array) {
    const phi = Math.acos(1 - (2 * (index + 0.5)) / array.length);
    const theta = Math.PI * (1 + Math.sqrt(5)) * (index + 0.5);
    return {
      el: node,
      x: radius * Math.sin(phi) * Math.cos(theta),
      y: radius * Math.sin(phi) * Math.sin(theta),
      z: radius * Math.cos(phi),
      phase: Math.random() * Math.PI * 2
    };
  });

  const lines = [];
  for (let i = 0; i < nodeData.length; i += 1) {
    for (let j = i + 1; j < nodeData.length; j += 1) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('stroke', 'rgba(222, 75, 78, 0.3)');
      line.setAttribute('stroke-width', '0.8');
      line.setAttribute('stroke-dasharray', '3 6');
      heroLines.appendChild(line);
      lines.push({ el: line, a: i, b: j });
    }
  }

  function setupSvg() {
    const rect = heroVisual.getBoundingClientRect();
    heroLines.setAttribute('viewBox', '0 0 ' + rect.width + ' ' + rect.height);
    heroLines.setAttribute('width', rect.width);
    heroLines.setAttribute('height', rect.height);
  }

  setupSvg();
  window.addEventListener('resize', setupSvg);

  function project(node, angleY, angleX) {
    let x = node.x;
    let y = node.y;
    let z = node.z;

    // Rotate around Y
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;

    // Rotate around X
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const perspective = 500;
    const depth = perspective + z2 * 120;
    const scale = perspective / depth;
    const rect = heroVisual.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const px = cx + x1 * 120 * scale;
    const py = cy + y2 * 120 * scale;

    return { x: px, y: py, scale: scale, z: z2 };
  }

  function setStatic() {
    const angleY = 0.4;
    const angleX = 0.3;
    const positions = nodeData.map(function (node) {
      const p = project(node, angleY, angleX);
      node.el.style.left = p.x + 'px';
      node.el.style.top = p.y + 'px';
      node.el.style.transform = 'translate(-50%, -50%) scale(' + p.scale.toFixed(2) + ')';
      node.el.style.zIndex = String(Math.round((p.z + 2) * 10));
      node.el.style.opacity = String(0.5 + (p.z + 1) * 0.25);
      return p;
    });

    lines.forEach(function (line) {
      const a = positions[line.a];
      const b = positions[line.b];
      line.el.setAttribute('x1', a.x);
      line.el.setAttribute('y1', a.y);
      line.el.setAttribute('x2', b.x);
      line.el.setAttribute('y2', b.y);
    });
  }

  if (prefersReducedMotion) {
    setStatic();
  } else {
    function frame(time) {
      const angleY = time / 4000;
      const angleX = Math.sin(time / 6000) * 0.35;
      const positions = nodeData.map(function (node) {
        const p = project(node, angleY, angleX);
        node.el.style.left = p.x + 'px';
        node.el.style.top = p.y + 'px';
        node.el.style.transform = 'translate(-50%, -50%) scale(' + p.scale.toFixed(2) + ')';
        node.el.style.zIndex = String(Math.round((p.z + 2) * 10));
        node.el.style.opacity = String(Math.max(0.35, 0.5 + (p.z + 1) * 0.25));
        return p;
      });

      lines.forEach(function (line) {
        const a = positions[line.a];
        const b = positions[line.b];
        line.el.setAttribute('x1', a.x);
        line.el.setAttribute('y1', a.y);
        line.el.setAttribute('x2', b.x);
        line.el.setAttribute('y2', b.y);
        line.el.style.strokeDashoffset = String(-time / 50);
      });

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }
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
