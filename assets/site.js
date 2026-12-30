const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cards and timeline rows rise into view.
if ('IntersectionObserver' in window && !still) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }));
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
} else document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));

// "How I design" steps.
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-step]').forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.how .panel').forEach((p, i) => p.classList.toggle('on', i === +b.dataset.step));
}));

// Gallery enlarge.
const zoom = document.getElementById('zoom');
document.querySelectorAll('.shot').forEach(s => s.addEventListener('click', () => {
  const i = s.querySelector('img');
  zoom.querySelector('img').src = i.src;
  zoom.querySelector('img').alt = i.alt;
  zoom.querySelector('p').textContent = i.alt;
  zoom.showModal();
}));

// Opening: a welding arc travelling along a curved seam, throwing sparks.
const canvas = document.getElementById('arc');
if (canvas) {
  const g = canvas.getContext('2d'), hero = canvas.closest('.hero'), pause = document.getElementById('pause');
  let w, h, t = 0.15, sparks = [], paused = still, visible = true, frame = 0;
  const seam = x => h * 0.86 - Math.sin(x / w * Math.PI) * h * 0.1;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }
  function line(to, colour, width, blur) {
    g.beginPath();
    for (let x = 0; x <= to; x += 8) g.lineTo(x, seam(x));
    g.strokeStyle = colour; g.lineWidth = width; g.shadowColor = colour; g.shadowBlur = blur; g.stroke();
  }
  function draw() {
    const x = t * w, y = seam(x);
    g.clearRect(0, 0, w, h);
    line(w, 'rgba(90,140,230,.45)', 1.5, 14);
    line(x, '#ffb26b', 2.5, 22);
    const glow = g.createRadialGradient(x, y, 0, x, y, 120);
    glow.addColorStop(0, 'rgba(235,245,255,.95)');
    glow.addColorStop(0.12, 'rgba(120,180,255,.6)');
    glow.addColorStop(1, 'rgba(60,110,220,0)');
    g.shadowBlur = 0; g.fillStyle = glow; g.fillRect(x - 120, y - 120, 240, 240);
    for (const s of sparks) {
      g.strokeStyle = `rgba(255,${180 + s.life * 70 | 0},120,${s.life})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 2.5, s.y - s.vy * 2.5); g.stroke();
    }
  }
  function tick() {
    if (paused || !visible) { frame = 0; return; }
    t = t > 1.05 ? -0.05 : t + 0.0009;
    for (let i = 0; i < 3; i++) sparks.push({x: t * w, y: seam(t * w), vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 6, life: 1});
    sparks = sparks.filter(s => { s.x += s.vx; s.y += s.vy; s.vy += 0.22; s.life -= 0.022; return s.life > 0; });
    draw();
    frame = requestAnimationFrame(tick);
  }
  const run = () => { if (!frame) frame = requestAnimationFrame(tick); };
  const show = () => { pause.textContent = paused ? 'Play' : 'Pause'; hero.classList.toggle('paused', paused); };
  pause.addEventListener('click', () => { paused = !paused; show(); run(); });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(hero);
  addEventListener('resize', size);
  size(); show(); run();
}
