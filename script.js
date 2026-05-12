// ===== Theme Toggle =====
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}

const savedTheme = localStorage.getItem('theme') || 'light';
setTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  setTheme(current === 'light' ? 'dark' : 'light');
});

// ===== Mobile Navigation =====
const hamburger = document.getElementById('nav-hamburger');
const navLinks = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

// ===== Scroll Animations =====
const fadeElements = document.querySelectorAll('.fade-in');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

fadeElements.forEach(el => observer.observe(el));

// ===== Navbar shadow =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.style.boxShadow = window.scrollY > 10 ? 'var(--shadow-sm)' : 'none';
}, { passive: true });



// ===== Active nav =====
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (link) {
      link.style.color = (scrollY >= top && scrollY < top + height) ? 'var(--accent)' : '';
    }
  });
}, { passive: true });

// ===== Dot Grid Canvas =====
(function() {
  const canvas = document.getElementById('dot-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let dots = [];
  let mouse = { x: -1000, y: -1000 };
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    createDots();
  }

  function createDots() {
    dots = [];
    const spacing = 50;
    for (let x = spacing; x < w; x += spacing) {
      for (let y = spacing; y < h; y += spacing) {
        dots.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          baseR: 1.2,
          r: 1.2
        });
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const isDark = html.getAttribute('data-theme') === 'dark';
    const baseColor = isDark ? '162,155,254' : '108,92,231';

    dots.forEach(dot => {
      const dx = mouse.x - dot.x;
      const dy = mouse.y - dot.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 120;

      if (dist < maxDist) {
        const scale = 1 - dist / maxDist;
        dot.r = dot.baseR + scale * 3;
        ctx.fillStyle = `rgba(${baseColor},${0.15 + scale * 0.5})`;
      } else {
        dot.r = dot.baseR;
        ctx.fillStyle = `rgba(${baseColor},0.12)`;
      }

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw connections near mouse
    dots.forEach((a, i) => {
      const da = Math.sqrt((mouse.x - a.x) ** 2 + (mouse.y - a.y) ** 2);
      if (da > 150) return;
      dots.forEach((b, j) => {
        if (j <= i) return;
        const db = Math.sqrt((mouse.x - b.x) ** 2 + (mouse.y - b.y) ** 2);
        if (db > 150) return;
        const ab = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
        if (ab < 80) {
          const opacity = (1 - ab / 80) * 0.15;
          ctx.strokeStyle = `rgba(${baseColor},${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      });
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  window.addEventListener('resize', () => {
    resize();
  });

  resize();
  draw();
})();
