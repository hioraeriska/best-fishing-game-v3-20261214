// fish-art.js — every fish drawn as its species, junk in its mouth.
// One painter, sixteen silhouettes: carp hump, pike jaw, eel ribbon,
// catfish whiskers, sturgeon plates. No two species share a profile.

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === "eel") {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L / 4, -H * 0.9, L / 4, -H * 0.7, L / 2, -H * 0.1);
    ctx.bezierCurveTo(L / 4, H * 0.55, -L / 4, H * 0.8, -L / 2, 0);
  } else if (shape === "pike") {
    ctx.moveTo(-L / 2, 0);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.34, -H * 0.34);
    ctx.lineTo(L / 2, -H * 0.05); ctx.lineTo(L * 0.36, H * 0.16);
    ctx.quadraticCurveTo(-L * 0.1, H * 0.55, -L / 2, 0);
  } else if (shape === "bream" || shape === "roach") {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 1.05, L * 0.3, -H * 0.9, L / 2, -H * 0.08);
    ctx.bezierCurveTo(L * 0.3, H * 0.85, -L * 0.2, H * 0.95, -L / 2, 0);
  } else if (shape === "carp" || shape === "chub") {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.25, -H * 0.95, L * 0.22, -H * 0.88, L / 2, -H * 0.12);
    ctx.bezierCurveTo(L * 0.25, H * 0.8, -L * 0.25, H * 0.82, -L / 2, 0);
  } else if (shape === "sturgeon") {
    ctx.moveTo(-L / 2, -H * 0.1);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.72, L * 0.3, -H * 0.42);
    ctx.lineTo(L / 2, -H * 0.28); ctx.lineTo(L * 0.42, H * 0.05);
    ctx.quadraticCurveTo(-L * 0.05, H * 0.62, -L / 2, H * 0.12);
    ctx.closePath();
  } else if (shape === "catfish") {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.8, L * 0.25, -H * 0.75, L / 2, -H * 0.05);
    ctx.bezierCurveTo(L * 0.3, H * 0.9, -L * 0.2, H * 0.85, -L / 2, 0);
  } else { // perch, trout, bass, gudgeon, minnow
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.85, L * 0.28, -H * 0.78, L / 2, -H * 0.1);
    ctx.bezierCurveTo(L * 0.28, H * 0.72, -L * 0.2, H * 0.75, -L / 2, 0);
  }
  ctx.closePath();
}

function drawScales(ctx, sp, L, H, t) {
  ctx.save();
  bodyPath(ctx, sp.shape, L, H); ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = Math.max(1, L * 0.012);
  const step = L / 9;
  for (let x = -L / 2; x < L / 2; x += step) {
    for (let y = -H; y < H; y += step * 0.8) {
      ctx.beginPath();
      ctx.arc(x + ((y / step) % 2) * step * 0.4, y, step * 0.55, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  // species markings
  if (sp.shape === "perch") {
    ctx.fillStyle = "rgba(20,40,25,0.35)";
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.32 + i * L * 0.16, -H, L * 0.055, H * 2);
  }
  if (sp.shape === "trout") {
    ctx.fillStyle = "rgba(60,30,20,0.5)";
    for (let i = 0; i < 26; i++) {
      const x = -L / 2 + ((i * 37) % 100) / 100 * L;
      const y = -H * 0.6 + ((i * 53) % 100) / 100 * H * 1.1;
      ctx.beginPath(); ctx.arc(x, y, L * 0.016, 0, 7); ctx.fill();
    }
  }
  if (sp.shape === "sturgeon") {
    ctx.fillStyle = "rgba(220,230,230,0.5)";
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.4 + i * L * 0.13;
      ctx.beginPath(); ctx.moveTo(x, -H * 0.42); ctx.lineTo(x + L * 0.05, -H * 0.18);
      ctx.lineTo(x - L * 0.05, -H * 0.18); ctx.closePath(); ctx.fill();
    }
  }
  const sheen = ctx.createLinearGradient(0, -H, 0, H);
  sheen.addColorStop(0, "rgba(255,255,255,0.35)");
  sheen.addColorStop(0.45, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(0,0,0,0.28)");
  ctx.fillStyle = sheen; ctx.fillRect(-L / 2, -H, L, H * 2);
  ctx.restore();
}

// The swallowed thing, held at the mouth: plate, tire, bell, keys...
export function drawJunk(ctx, sp, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3) * 0.08);
  const n = sp.name;
  if (n.includes("License") || n.includes("Tollkeeper")) {
    ctx.rotate(0.5); ctx.fillStyle = "#f4ead2"; ctx.strokeStyle = "#7a2e22"; ctx.lineWidth = s * 0.07;
    roundRect(ctx, -s * 0.2, -s * 0.34, s * 1.5, s * 0.68, s * 0.12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7a2e22"; ctx.font = `bold ${s * 0.42}px Georgia, serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(sp.tag || "RW-1962", s * 0.55, 0);
  } else if (n.includes("Tire")) {
    ctx.strokeStyle = "#22252a"; ctx.lineWidth = s * 0.34;
    ctx.beginPath(); ctx.arc(s * 0.5, 0, s * 0.55, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#8a929c"; ctx.lineWidth = s * 0.06;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(s * 0.5, 0);
      ctx.lineTo(s * 0.5 + Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5); ctx.stroke();
    }
  } else if (n.includes("Bell") || n.includes("Kettle")) {
    ctx.fillStyle = "#d8a83c"; ctx.strokeStyle = "#8a6420"; ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.arc(s * 0.45, 0, s * 0.52, Math.PI, 0);
    ctx.lineTo(s * 0.97, s * 0.3); ctx.lineTo(-s * 0.07, s * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.45, s * 0.42, s * 0.16, 0, 7); ctx.fill();
  } else if (n.includes("Keyring") || n.includes("Clockwork")) {
    ctx.strokeStyle = "#c9a83c"; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.arc(s * 0.4, 0, s * 0.42, 0, 7); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = 0.6 + i * 0.7;
      const kx = s * 0.4 + Math.cos(a) * s * 0.42, ky = Math.sin(a) * s * 0.42;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(kx + s * 0.3, ky + s * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(kx + s * 0.3, ky + s * 0.42); ctx.lineTo(kx + s * 0.48, ky + s * 0.3); ctx.stroke();
    }
  } else if (n.includes("Boot")) {
    ctx.fillStyle = "#4c3626";
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.6); ctx.lineTo(s * 0.42, -s * 0.6); ctx.lineTo(s * 0.42, s * 0.15);
    ctx.lineTo(s * 1.05, s * 0.32); ctx.lineTo(s * 1.05, s * 0.58); ctx.lineTo(0, s * 0.58);
    ctx.closePath(); ctx.fill();
  } else if (n.includes("Anchor")) {
    ctx.strokeStyle = "#37424a"; ctx.lineWidth = s * 0.14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.6); ctx.lineTo(s * 0.45, s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 0.35); ctx.lineTo(s * 0.85, -s * 0.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.45, s * 0.1, s * 0.55, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.72, s * 0.16, 0, 7); ctx.stroke();
  } else if (n.includes("Lantern")) {
    ctx.fillStyle = "#2c2c30"; roundRect(ctx, 0, -s * 0.62, s * 0.8, s * 1.24, s * 0.1); ctx.fill();
    const glow = ctx.createRadialGradient(s * 0.4, 0, 2, s * 0.4, 0, s * 0.9);
    glow.addColorStop(0, "rgba(255,214,120,0.95)"); glow.addColorStop(1, "rgba(255,180,60,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(s * 0.4, 0, s * 0.9, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd678"; roundRect(ctx, s * 0.14, -s * 0.42, s * 0.52, s * 0.84, s * 0.08); ctx.fill();
  } else if (n.includes("Umbrella")) {
    ctx.fillStyle = "#8e3b54";
    ctx.beginPath(); ctx.arc(s * 0.5, s * 0.2, s * 0.85, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#3a2a30"; ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.65); ctx.lineTo(s * 0.5, s * 0.75); ctx.stroke();
  } else { // caps, coins, cork, spoon, mirror, postcard: a glinting disc
    const g = ctx.createRadialGradient(s * 0.35, -s * 0.15, 2, s * 0.45, 0, s * 0.6);
    g.addColorStop(0, "#fff3c4"); g.addColorStop(0.6, "#e3b84e"); g.addColorStop(1, "#9a7424");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s * 0.45, 0, s * 0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#7a5c1c"; ctx.lineWidth = s * 0.05; ctx.stroke();
    ctx.fillStyle = "#7a5c1c"; ctx.font = `bold ${s * 0.5}px Georgia, serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("§", s * 0.45, 0);
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw a fish centred at (x,y), length L px, facing right (flip<0 left).
export function drawFish(ctx, sp, x, y, L, t, flip = 1, alpha = 1) {
  const H = sp.shape === "eel" ? L * 0.13 : sp.shape === "bream" ? L * 0.42 : L * 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const wag = Math.sin(t * 6) * 0.16;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, 0);
  ctx.quadraticCurveTo(-L * 0.64, -H * (0.72 + wag), -L * 0.7, -H * 0.88);
  ctx.quadraticCurveTo(-L * 0.6, 0, -L * 0.7, H * 0.88);
  ctx.quadraticCurveTo(-L * 0.64, H * (0.72 - wag), -L * 0.44, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.78);
  ctx.quadraticCurveTo(L * 0.05, -H * 1.18, L * 0.24, -H * 0.72);
  ctx.quadraticCurveTo(0, -H * 0.6, -L * 0.18, -H * 0.78);
  ctx.fill();
  // body gradient
  const grad = ctx.createLinearGradient(0, -H, 0, H);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  bodyPath(ctx, sp.shape, L, H); ctx.fillStyle = grad; ctx.fill();
  drawScales(ctx, sp, L, H, t);
  bodyPath(ctx, sp.shape, L, H);
  ctx.strokeStyle = "rgba(20,16,10,0.45)"; ctx.lineWidth = Math.max(1.2, L * 0.014); ctx.stroke();
  // gill curve + pectoral fin
  ctx.strokeStyle = "rgba(20,16,10,0.4)"; ctx.lineWidth = Math.max(1.2, L * 0.016);
  ctx.beginPath(); ctx.arc(L * 0.22, 0, H * 0.72, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = sp.fin;
  ctx.save(); ctx.translate(L * 0.08, H * 0.34); ctx.rotate(0.7 + Math.sin(t * 6 + 1) * 0.25);
  ctx.beginPath(); ctx.ellipse(0, H * 0.26, L * 0.055, H * 0.34, 0, 0, 7); ctx.fill(); ctx.restore();
  if (sp.shape === "catfish") { // whiskers
    ctx.strokeStyle = "rgba(240,230,210,0.85)"; ctx.lineWidth = Math.max(1.2, L * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.46, H * 0.12 * s);
      ctx.quadraticCurveTo(L * 0.72, H * 0.3 * s, L * 0.86, H * 0.05 * s); ctx.stroke();
    }
  }
  // eye
  const ex = L * 0.36, ey = -H * 0.28, er = Math.max(1.8, L * 0.028);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, er * 1.25, 0, 7); ctx.fill();
  ctx.fillStyle = "#14100c"; ctx.beginPath(); ctx.arc(ex + er * 0.3, ey, er * 0.72, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex + er * 0.55, ey - er * 0.3, er * 0.28, 0, 7); ctx.fill();
  // mouth + junk
  ctx.strokeStyle = "rgba(20,16,10,0.6)"; ctx.lineWidth = Math.max(1.4, L * 0.018);
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.08, H * 0.2, -0.7, 0.9); ctx.stroke();
  drawJunk(ctx, sp, L * 0.5, H * 0.14, L * 0.16, t);
  ctx.restore();
}

// Dark silhouette for ambient underwater fish.
export function drawSilhouette(ctx, sp, x, y, L, t, flip) {
  ctx.save(); ctx.globalAlpha = 0.34;
  const ghost = { ...sp, body: "#0a2e33", belly: "#0a2e33", fin: "#08262b" };
  drawFish(ctx, ghost, x, y, L, t, flip, 0.5);
  ctx.restore();
}
