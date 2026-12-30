// Home page: a welcome that is welded on, then the finished seam stays behind your name.
(() => {
  const splash = document.querySelector('.splash');
  const seam = splash.querySelector('canvas');
  const intro = document.getElementById('intro');

  function fit(c) {
    const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    c.width = w * d; c.height = h * d;
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    return g;
  }

  // The seam, drawn from the left edge up to `to` (0 to 1) inside the box `r`.
  function bead(g, r, to) {
    const y = x => r.top + r.height * (0.91 - 0.08 * Math.sin(Math.PI * x / r.width));
    const tint = g.createLinearGradient(0, 0, r.width, 0);
    tint.addColorStop(0, '#2f6fd0');
    tint.addColorStop(0.3, '#7a63c8');
    tint.addColorStop(0.55, '#ffb26b');
    tint.addColorStop(0.8, '#7a63c8');
    tint.addColorStop(1, '#2f6fd0');
    g.beginPath();
    for (let x = 0; x <= r.width * to + 6; x += 6) g.lineTo(x, y(x));
    g.lineWidth = 2.5; g.strokeStyle = tint; g.shadowColor = '#5a96eb'; g.shadowBlur = 24; g.stroke();
    g.shadowBlur = 0;
    return {x: r.width * to, y: y(r.width * to)};
  }

  function rest() {
    const g = fit(seam);
    bead(g, {top: 0, width: seam.clientWidth, height: seam.clientHeight}, 1);
  }
  rest();
  addEventListener('resize', rest);

  const root = document.documentElement;
  if (!root.classList.contains('welcome')) return;

  const canvas = intro.querySelector('canvas');
  const g = fit(canvas), box = splash.getBoundingClientRect(), TIME = 2200;
  let sparks = [], start, done = false;

  function finish() {
    if (done) return;
    done = true;
    intro.classList.add('out');
    setTimeout(() => root.classList.remove('welcome'), 600);
  }
  intro.addEventListener('click', finish);
  addEventListener('keydown', finish, {once: true});

  requestAnimationFrame(function tick(now) {
    start ??= now;
    const t = Math.min((now - start) / TIME, 1);
    g.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    const tip = bead(g, box, t);
    if (t < 1) {
      for (let i = 0; i < 5; i++) sparks.push({x: tip.x, y: tip.y, vx: (Math.random() - 0.6) * 9, vy: -Math.random() * 8, life: 1});
      const glow = g.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 110);
      glow.addColorStop(0, '#fff');
      glow.addColorStop(0.12, 'rgba(130,185,255,.7)');
      glow.addColorStop(1, 'rgba(60,110,220,0)');
      g.fillStyle = glow;
      g.fillRect(tip.x - 110, tip.y - 110, 220, 220);
    }
    sparks = sparks.filter(s => {
      s.x += s.vx; s.y += s.vy; s.vy += 0.3; s.life -= 0.025;
      g.strokeStyle = `rgba(255,205,130,${s.life})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 2.4, s.y - s.vy * 2.4); g.stroke();
      return s.life > 0;
    });
    if (!done && now - start < TIME + 700) requestAnimationFrame(tick);
    else finish();
  });
})();
