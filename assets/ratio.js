// Straight-line model of the RC car, from the 24 October design notebook entry.
const CAR = {stall: 0.196, rps: 390, eff: 0.85, r: 0.05, m: 2.14, mu: 0.8, crr: 0.03, cda: 0.012, rho: 1.2, g: 9.81};
const TARGET = 9.2, T_END = 4, V_MAX = 20;

function simulate(N, c = CAR) {
  const vFree = 2 * Math.PI * c.r * c.rps / N, grip = c.mu * c.m * c.g, dt = 0.001, pts = [[0, 0]];
  let v = 0, hit = null;
  for (let i = 1; i <= 15000; i++) {
    const drive = Math.max(0, c.stall * N * c.eff / c.r * (1 - v / vFree));
    v += (Math.min(drive, grip) - c.crr * c.m * c.g - 0.5 * c.rho * c.cda * v * v) / c.m * dt;
    if (hit === null && v >= TARGET) hit = i * dt;
    if (i % 40 === 0 && i * dt <= T_END) pts.push([i * dt, v]);
  }
  const torque = grip * c.r / (N * c.eff);
  return {top: v, hit, torque: torque * 1000, share: torque / c.stall * 100, pts};
}

const $ = id => document.getElementById(id);
const X = t => 46 + t / T_END * 540, Y = v => 300 - v / V_MAX * 280;
const path = p => 'M' + p.map(([t, v]) => X(t).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L');

function draw() {
  const N = +$('n').value, s = simulate(N);
  $('n-out').textContent = N.toFixed(2) + ' : 1';
  $('top').textContent = s.top.toFixed(1) + ' m/s';
  $('hit').textContent = s.hit ? s.hit.toFixed(2) + ' s' : 'not reached';
  $('tq').textContent = Math.round(s.torque) + ' mN·m (' + Math.round(s.share) + '% of stall)';
  $('curve').setAttribute('d', path(s.pts));
}

$('picked').setAttribute('d', path(simulate(9.52).pts));
$('n').addEventListener('input', draw);
$('reset').addEventListener('click', () => { $('n').value = 9.52; draw(); });
draw();
