// Custom cursor
const cursor = document.getElementById('cursor');
const trail = document.getElementById('cursor-trail');
let mx = 0, my = 0, tx = 0, ty = 0;
document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
});
function animTrail() {
  tx += (mx - tx) * 0.15; ty += (my - ty) * 0.15;
  trail.style.left = tx + 'px'; trail.style.top = ty + 'px';
  requestAnimationFrame(animTrail);
}
animTrail();
document.querySelectorAll('a,button,.video-card').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.style.transform = 'translate(-50%,-50%) scale(2)'; trail.style.transform = 'translate(-50%,-50%) scale(0.5)'; });
  el.addEventListener('mouseleave', () => { cursor.style.transform = 'translate(-50%,-50%) scale(1)'; trail.style.transform = 'translate(-50%,-50%) scale(1)'; });
});

// Tab switching
function switchTab(id, el) {
  document.querySelectorAll('.work-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.work-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  el.classList.add('active');
}

// Video modal
function openModal(src) {
  const modal = document.getElementById('videoModal');
  const vid = document.getElementById('modalVideo');
  vid.src = src; vid.play();
  modal.classList.add('open');
}
function closeModal(e) {
  if (!e || e.target === document.getElementById('videoModal') || e.currentTarget.classList.contains('modal-close')) {
    document.getElementById('videoModal').classList.remove('open');
    document.getElementById('modalVideo').pause();
    document.getElementById('modalVideo').src = '';
  }
}

// Scroll reveal
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Counter animation
function animateCounters() {
  document.querySelectorAll('.impact-num').forEach(el => {
    const text = el.textContent;
    const num = parseFloat(text);
    if(isNaN(num)) return;
    let start = 0; const end = num; const dur = 1500;
    const step = timestamp => {
      if(!start) start = timestamp;
      const p = Math.min((timestamp - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(ease * end) + (text.includes('%') ? '%' : '');
      if(p < 1) requestAnimationFrame(step);
      else el.textContent = text;
    };
    requestAnimationFrame(step);
  });
}

// COMET CARD INTERACTION
const card = document.querySelector('.comet-inner');

if (card) {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = -(y - centerY) / 18;
    const rotateY = (x - centerX) / 18;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
  });
}
const impactSection = document.getElementById('impact');
const impactObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      impactObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
if (impactSection) impactObserver.observe(impactSection);
document.querySelectorAll('.ai-card').forEach(card => {
  document.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const isNear =
      e.clientX > rect.left - 64 && e.clientX < rect.right + 64 &&
      e.clientY > rect.top - 64 && e.clientY < rect.bottom + 64;
    card.style.setProperty('--active', isNear ? '1' : '0');
    if (isNear) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI + 90;
      card.style.setProperty('--start', angle);
    }
  });
});
// CANVAS REVEAL EFFECT (vanilla version of Aceternity's canvas-reveal-effect)
document.querySelectorAll('.hiw-card').forEach(card => {
  const canvas = card.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const colors = card.dataset.colors.split('|').map(c => c.split(',').map(Number));
  let dots = [], raf = null, running = false;
  function resize() {
    canvas.width = card.clientWidth;
    canvas.height = card.clientHeight;
    const cols = Math.floor(canvas.width / 16);
    const rows = Math.floor(canvas.height / 16);
    dots = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        dots.push({
          x: x * 16 + 8, y: y * 16 + 8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.5,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach(d => {
      const o = (Math.sin(t * 0.002 * d.speed + d.phase) + 1) / 2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${d.color[0]},${d.color[1]},${d.color[2]},${o * 0.85 + 0.1})`;
      ctx.fill();
    });
    if (running) raf = requestAnimationFrame(draw);
  }
  card.addEventListener('mouseenter', () => {
    resize();
    card.classList.add('hovered');
    running = true;
    raf = requestAnimationFrame(draw);
  });
  card.addEventListener('mouseleave', () => {
    running = false;
    card.classList.remove('hovered');
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
});
