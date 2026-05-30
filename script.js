const codes = [
  {
    code: "WELCOME",
    reward: "1k leaves",
    note: "Starter bonus for new players",
  },
  {
    code: "GUSTGARDEN",
    reward: "5k leaves",
    note: "Launch code",
  },
  {
    code: "ROBOTS",
    reward: "12k leaves",
    note: "Robot test bonus",
  },
];

const codeGrid = document.querySelector("#code-grid");

function renderCodes() {
  codeGrid.innerHTML = "";

  for (const entry of codes) {
    const card = document.createElement("article");
    card.className = "code-card";

    const meta = document.createElement("div");
    meta.className = "code-meta";
    meta.textContent = entry.note;

    const code = document.createElement("div");
    code.className = "code-name";
    code.textContent = entry.code;

    const reward = document.createElement("p");
    reward.className = "code-reward";
    reward.textContent = `Reward: ${entry.reward}`;

    const button = document.createElement("button");
    button.className = "copy-button";
    button.type = "button";
    button.textContent = "Copy";
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(entry.code);
        button.textContent = "Copied";
      } catch {
        button.textContent = entry.code;
      }

      window.setTimeout(() => {
        button.textContent = "Copy";
      }, 1400);
    });

    card.append(meta, code, reward, button);
    codeGrid.append(card);
  }
}

renderCodes();

const canvas = document.querySelector("#leaf-scene");
const ctx = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const leafColors = ["#579b5c", "#86b961", "#e2c75f", "#de7c72", "#7abbd3", "#315f49"];
let leaves = [];
let dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.max(42, Math.floor((rect.width * rect.height) / 17000));
  leaves = Array.from({ length: count }, () => makeLeaf(rect.width, rect.height, true));
}

function makeLeaf(width, height, scatter = false) {
  return {
    x: scatter ? Math.random() * width : -40 - Math.random() * 160,
    y: Math.random() * height,
    w: 18 + Math.random() * 28,
    h: 8 + Math.random() * 12,
    speed: 18 + Math.random() * 56,
    drift: -16 + Math.random() * 34,
    spin: -0.025 + Math.random() * 0.05,
    angle: Math.random() * Math.PI * 2,
    wobble: Math.random() * Math.PI * 2,
    color: leafColors[Math.floor(Math.random() * leafColors.length)],
  };
}

function drawGround(width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#9dcc9b");
  gradient.addColorStop(0.52, "#4c9565");
  gradient.addColorStop(1, "#244f3b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 72; i += 1) {
    const x = (i * 97) % width;
    const y = (i * 53) % height;
    ctx.strokeStyle = i % 3 === 0 ? "#1f6d54" : "#c5d884";
    ctx.lineWidth = i % 3 === 0 ? 3 : 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 10 - (i % 4) * 6, y + 28 + (i % 5) * 7);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawLeaf(leaf) {
  ctx.save();
  ctx.translate(leaf.x, leaf.y);
  ctx.rotate(leaf.angle);
  ctx.fillStyle = leaf.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, leaf.w / 2, leaf.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = "#183329";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-leaf.w * 0.3, 0);
  ctx.lineTo(leaf.w * 0.3, 0);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function roundedRectPath(x, y, width, height, radius) {
  const r = Math.min(radius, Math.abs(width) / 2, Math.abs(height) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawPlayer(width, height, time) {
  const x = width * 0.69 + Math.sin(time * 0.0017) * 18;
  const y = height * 0.56 + Math.cos(time * 0.0013) * 10;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.24);

  ctx.fillStyle = "rgba(20, 37, 31, 0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 22, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#386654";
  roundedRectPath(-18, -18, 34, 40, 11);
  ctx.fill();

  ctx.fillStyle = "#edc75f";
  roundedRectPath(-2, -15, 13, 32, 6);
  ctx.fill();

  ctx.fillStyle = "#eab785";
  ctx.beginPath();
  ctx.arc(17, -20, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#234337";
  roundedRectPath(17, -35, 20, 13, 7);
  ctx.fill();

  ctx.fillStyle = "#704f2e";
  roundedRectPath(22, 6, 44, 7, 4);
  ctx.fill();

  ctx.fillStyle = "#dbeed1";
  roundedRectPath(58, 2, 34, 15, 8);
  ctx.fill();

  ctx.restore();
}

let last = 0;

function tick(time) {
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const dt = Math.min(32, time - last || 16) / 16.67;
  last = time;

  drawGround(width, height);
  drawPlayer(width, height, time);

  for (const leaf of leaves) {
    if (!reducedMotion) {
      leaf.wobble += 0.04 * dt;
      leaf.x += leaf.speed * dt * 0.35;
      leaf.y += (leaf.drift + Math.sin(leaf.wobble) * 18) * dt * 0.35;
      leaf.angle += leaf.spin * dt;
    }

    if (leaf.x > width + 70 || leaf.y < -60 || leaf.y > height + 60) {
      Object.assign(leaf, makeLeaf(width, height));
    }

    drawLeaf(leaf);
  }

  requestAnimationFrame(tick);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(tick);
