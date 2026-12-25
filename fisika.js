// Satu model untuk semua level: coronal hole -> kecepatan wind -> spiral, HCS, CIR.
// Satuan: jarak R_sun, waktu hari, sudut radian, kecepatan dalam R_sun/hari.
const F = (() => {
  const D = Math.PI / 180, KMS = 0.12419;            // 1 km/s = 0.12419 R_sun/hari
  const AU = 215, OM = 2 * Math.PI / 25.4;           // rotasi sidereal 25.4 hari
  const TILT = 20 * D, VS = 365, VF = 690;           // kemiringan sumbu magnet; slow & fast (km/s di 1 AU)
  const R0 = 1.02, RSS = 2.5, RCO = 10, RMAX = 2600; // awal, source surface, batas ikut berotasi, tepi (12 AU)
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const MA = [Math.sin(TILT), Math.cos(TILT), 0];    // sumbu magnet, miring ke bujur 0
  const dir = (lon, lat) => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)];
  const lonOf = d => Math.atan2(-d[2], d[0]), latOf = d => Math.asin(Math.max(-1, Math.min(1, d[1])));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const mlat = d => Math.asin(Math.max(-1, Math.min(1, dot(d, MA))));

  // --- Parker isotermal 1 MK: v(r) lewat titik sonik ---
  const CS = 128.5, RC = 5.78;
  function parker(r) {
    const x = r / RC, rhs = 4 * Math.log(x) + 4 / x - 3; let lo = x < 1 ? 1e-9 : 1, hi = x < 1 ? 1 : 20;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, f = m * m - Math.log(m * m) - rhs; if ((x < 1) === (f > 0)) lo = m; else hi = m; }
    return lo * CS;
  }
  const V1 = parker(AU), shape = r => r >= AU ? 1 : Math.max(parker(r) / V1, 0.03);
  // s(r) = integral dr/shape: dalam s, tiap gumpal bergerak dengan kecepatan tetap W
  const rt = [], st = []; { let r = R0, s = 0; rt.push(r); st.push(0);
    while (r < RMAX) { const h = Math.max(0.004, (r - 1) * 0.012); s += h / shape(r + h / 2); r += h; rt.push(r); st.push(s); } }
  const lerpT = (X, Y, x) => { let a = 0, b = X.length - 1; if (x <= X[0]) return Y[0]; if (x >= X[b]) return Y[b]; while (b - a > 1) { const m = (a + b) >> 1; X[m] <= x ? a = m : b = m; } return Y[a] + (Y[b] - Y[a]) * (x - X[a]) / (X[b] - X[a]); };
  const sOf = r => lerpT(rt, st, r), rOf = s => lerpT(st, rt, s);
  const SMAX = st[st.length - 1], SCO = sOf(RCO);

  // --- dari mana wind berasal ---
  const trunkHole = d => { const lo = lonOf(d) / D, la = latOf(d) / D, w = 3 * Math.sin(la * 0.16); return ss(14, 9, Math.abs(lo - w)) * ss(-11, -6, la); };
  const trunkWind = d => ss(36, 22, Math.abs(lonOf(d) / D)) * ss(-17, -5, latOf(d) / D);
  const fast = d => Math.max(ss(16, 34, Math.abs(mlat(d) / D)), trunkWind(d));    // 0 = slow, 1 = fast
  const speed = d => mix(VS, VF, fast(d)) * KMS;
  const Fr = r => 1 / r + r * r / (2 * RSS ** 3);                                  // dipol + source surface (PFSS)
  // arah garis terbuka di jarak r untuk garis yang keluar ke arah d
  function openDir(d, r) {
    if (r >= RSS) return d;
    const c = dot(d, MA), sn = Math.sqrt(Math.max(1e-6, 1 - c * c)), p = d.map((x, i) => (x - c * MA[i]) / sn);
    const s2 = Math.min(1, sn * Math.sqrt(Fr(RSS) / Fr(r))), c2 = Math.sign(c || 1) * Math.sqrt(1 - s2 * s2), D1 = MA.map((x, i) => x * c2 + p[i] * s2);
    const D2 = dir(lonOf(d) * mix(0.36, 1, ss(1, RSS, r)), latOf(d) * 0.92), w = trunkWind(d) * ss(46, 32, mlat(d) / D);
    return norm(D1.map((x, i) => mix(x, D2[i], w)));
  }

  // --- wind dihitung keluar per lintang (persamaan momentum tersederhana, gaya HUX) ---
  const NP = 180, dP = 2 * Math.PI / NP, LATS = []; for (let l = -75; l <= 75; l += 5) LATS.push(l * D);
  const DS = 5, NS = Math.ceil((SMAX - SCO) / DS) + 1;
  const vel = [], den = [], pol = [];
  LATS.forEach((lat, k) => {
    const V = new Float32Array(NP * NS); let N = null, P = null;
    if (k === 15) { N = new Float32Array(NP * NS); P = new Float32Array(NP * NS); }
    for (let j = 0; j < NP; j++) { const d = dir(j * dP, lat); V[j] = speed(d); if (N) { N[j] = mix(10.7, 3.5, fast(d)); P[j] = Math.max(-1, Math.min(1, mlat(d) / D / 3)); } }
    const tmp = new Float32Array(NP);
    for (let i = 1; i < NS; i++) { for (let j = 0; j < NP; j++) {
      const a = (i - 1) * NP + j, b = (i - 1) * NP + (j + 1) % NP, c = i * NP + j, q = OM * DS / dP;
      V[c] = V[a] + q * (V[b] - V[a]) / V[a];
      if (N) { N[c] = (N[a] * V[a] + q * (N[b] - N[a])) / V[c]; P[c] = P[a] + q * (P[b] - P[a]) / V[a]; }
    }
      // tekanan melebarkan daerah kompresi (pengganti sederhana; massa tetap kekal)
      if (N) { const o = i * NP; for (let j = 0; j < NP; j++) tmp[j] = N[o + j] + 0.3 * (N[o + (j + 1) % NP] - 2 * N[o + j] + N[o + (j + NP - 1) % NP]); N.set(tmp, o); }
    }
    vel.push(V); if (N) { den.push(N); pol.push(P); }
  });
  const wrap = p => { p = (p / dP) % NP; return p < 0 ? p + NP : p; };
  const samp = (A, phi, s) => { const x = wrap(phi), j = Math.floor(x), f = x - j, i = Math.max(0, Math.min(NS - 1.001, (s - SCO) / DS)), a = Math.floor(i), g = i - a, q = (m, n) => A[m * NP + n % NP];
    return mix(mix(q(a, j), q(a, j + 1), f), mix(q(a + 1, j), q(a + 1, j + 1), f), g); };

  // --- lintasan: s(umur) untuk tiap titik asal ---
  const NA = 256, DA = 0.25, NF = 120, dF = 2 * Math.PI / NF, traj = new Float32Array(NA * NF * LATS.length);
  LATS.forEach((lat, k) => { for (let j = 0; j < NF; j++) {
    const w0 = speed(dir(j * dF, lat)); let s = 0, phi = j * dF; const row = (k * NF + j) * NA;
    for (let a = 0; a < NA; a++) { traj[row + a] = s;
      for (let q = 0; q < 2; q++) { const h = DA / 2, W = s < SCO ? w0 : samp(vel[k], phi, s); if (s >= SCO) phi -= OM * h; s = Math.min(SMAX, s + W * h); } } } });
  const T = (k, j, a) => { a = Math.max(0, Math.min(NA - 1.001, a / DA)); const i = Math.floor(a), o = (k * NF + (j % NF + NF) % NF) * NA + i; return mix(traj[o], traj[o + 1], a - i); };
  function sAt(lon, lat, age) { const x = lon / dF, j = Math.floor(x), f = x - j, y = Math.max(0, Math.min(29.999, (lat / D + 75) / 5)), k = Math.floor(y), g = y - k;
    return mix(mix(T(k, j, age), T(k, j + 1, age), f), mix(T(k + 1, j, age), T(k + 1, j + 1, age), f), g); }
  // posisi dalam kerangka yang ikut berotasi: {d: arah, r}
  function at(lon, lat, age) {
    const d0 = dir(lon, lat), w0 = speed(d0), s = sAt(lon, lat, age), r = rOf(s), back = OM * Math.max(0, age - SCO / w0);
    return { d: r < RSS ? openDir(d0, r) : dir(lon - back, lat), r, s, back };
  }
  function ageOf(lon, lat, r) { const S = sOf(r); let lo = 0, hi = DA * (NA - 1); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; sAt(lon, lat, m) < S ? lo = m : hi = m; } return lo; }
  // versi "lab": lintang 0 saja, dengan kemiringan (rad), kekuatan belalai coronal hole (0-1), dan rotasi (0-1) yang bebas
  function eq(tilt, trunk, rotk, out) {
    const V = out.VE, N = out.N, P = out.P, tmp = new Float32Array(NP), om = OM * rotk;
    for (let j = 0; j < NP; j++) { const d = dir(j * dP, 0), m = Math.asin(d[0] * Math.sin(tilt)) / D, S = Math.max(ss(16, 34, Math.abs(m)), trunk * trunkWind(d)); V[j] = mix(VS, VF, S) * KMS; N[j] = mix(10.7, 3.5, S); P[j] = Math.max(-1, Math.min(1, m / 3)); }
    for (let i = 1; i < NS; i++) { const o = i * NP, q = om * DS / dP;
      for (let j = 0; j < NP; j++) { const a = o - NP + j, b = o - NP + (j + 1) % NP, e = o + j; V[e] = V[a] + q * (V[b] - V[a]) / V[a]; N[e] = (N[a] * V[a] + q * (N[b] - N[a])) / V[e]; P[e] = P[a] + q * (P[b] - P[a]) / V[a]; }
      for (let j = 0; j < NP; j++) tmp[j] = N[o + j] + 0.3 * rotk * (N[o + (j + 1) % NP] - 2 * N[o + j] + N[o + (j + NP - 1) % NP]); N.set(tmp, o); }
    return out;
  }
  const hcsLat = lon => Math.atan(-Math.tan(TILT) * Math.cos(lon));
  return { D, KMS, AU, OM, TILT, VS, VF, R0, RSS, RCO, RMAX, SMAX, SCO, SRSS: sOf(RSS), ss, mix, MA, dir, lonOf, latOf, dot, norm, mlat, parker, shape, V1, sOf, rOf, trunkHole, trunkWind, fast, speed, Fr, openDir,
    NP, dP, NS, DS, LATS, vel, N: den[0], P: pol[0], VE: vel[15], samp, NA, DA, NF, dF, traj, at, ageOf, hcsLat, eq, RC, CS };
})();
if (typeof module !== 'undefined') module.exports = F;
