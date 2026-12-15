// Drawing one picture panel: the backdrop for the place, then every scene item
// as a small flat-vector shape with a soft outline, so both panels share one
// style and a changed object reads as part of the scene, not as a sticker.

import { PANEL } from './scenes.js';

const INK = 'rgba(24,18,48,0.38)';

function shape(ctx, fill, draw) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2));
}

function box(ctx, x, y, w, h, fill, radius = 3) {
  shape(ctx, fill, () => ctx.roundRect(x, y, w, h, radius));
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  shape(ctx, fill, () => {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
  });
}

function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function glow(ctx, x, y, r, colour) {
  const gradient = ctx.createRadialGradient(x, y, 2, x, y, r);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackdrop(ctx, level) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL.height);
  sky.addColorStop(0, level.sky[0]);
  sky.addColorStop(0.55, level.sky[1]);
  sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL.width, PANEL.height);
  if (level.id === 'harbour') {
    ctx.fillStyle = '#e88b6d';
    ctx.beginPath();
    ctx.arc(300, 338, 54, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = level.ground;
    ctx.fillRect(0, 336, PANEL.width, PANEL.height - 336);
    ctx.fillStyle = 'rgba(255,205,150,0.28)';
    for (let i = 0; i < 7; i += 1) ctx.fillRect(272 + (i % 3) * 12, 350 + i * 17, 52 - i * 4, 4);
    ctx.fillStyle = '#4a3560';
    ctx.fillRect(0, 322, PANEL.width, 16);
    ctx.fillStyle = '#5d4470';
    for (let x = 0; x < PANEL.width; x += 42) ctx.fillRect(x, 322, 4, 16);
  } else if (level.id === 'glasshouse') {
    ctx.strokeStyle = 'rgba(240,255,246,0.55)';
    ctx.lineWidth = 5;
    for (let i = 0; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.arc(300, 470, 120 + i * 92, Math.PI, 0);
      ctx.stroke();
    }
    for (let i = -3; i <= 3; i += 1) line(ctx, 300, 470, 300 + i * 150, 6, 'rgba(240,255,246,0.4)', 4);
    ctx.fillStyle = level.ground;
    ctx.fillRect(0, 420, PANEL.width, PANEL.height - 420);
    ctx.fillStyle = '#6d9e6d';
    ctx.beginPath();
    ctx.ellipse(300, 478, 300, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(20,14,44,0.55)';
    [30, 170, 330, 470].forEach((x, i) => ctx.fillRect(x, 120 + (i % 2) * 26, 110, 300));
    ctx.fillStyle = 'rgba(255,217,138,0.8)';
    [30, 170, 330, 470].forEach((x, i) => {
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          if ((row * 3 + col + i) % 3 !== 0) {
            ctx.fillRect(x + 14 + col * 34, 142 + (i % 2) * 26 + row * 40, 15, 19);
          }
        }
      }
    });
    ctx.fillStyle = level.ground;
    ctx.fillRect(0, 420, PANEL.width, PANEL.height - 420);
    ctx.fillStyle = 'rgba(255,205,130,0.16)';
    ctx.beginPath();
    ctx.ellipse(300, 452, 300, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

const DRAWERS = {
  star(ctx, it) {
    const r = it.s;
    shape(ctx, it.c, () => {
      ctx.moveTo(it.x, it.y - r);
      ctx.quadraticCurveTo(it.x, it.y, it.x + r, it.y);
      ctx.quadraticCurveTo(it.x, it.y, it.x, it.y + r);
      ctx.quadraticCurveTo(it.x, it.y, it.x - r, it.y);
      ctx.quadraticCurveTo(it.x, it.y, it.x, it.y - r);
    });
  },
  moon(ctx, it) {
    circle(ctx, it.x, it.y, it.s, it.c);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(it.x + it.s * 0.45, it.y - it.s * 0.25, it.s * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  },
  cloud(ctx, it) {
    ctx.fillStyle = it.c;
    [[0, 0, 1], [-0.8, 0.18, 0.72], [0.8, 0.18, 0.78], [0.1, -0.34, 0.8]].forEach(([dx, dy, k]) => {
      ctx.beginPath();
      ctx.arc(it.x + dx * it.s, it.y + dy * it.s, it.s * 0.52 * k, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  bird(ctx, it) {
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(it.x - it.s * 0.55, it.y, it.s * 0.62, Math.PI * 1.12, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(it.x + it.s * 0.55, it.y, it.s * 0.62, Math.PI * 1.08, Math.PI * 1.88);
    ctx.stroke();
  },
  lighthouse(ctx, it) {
    const w = it.s * 0.34;
    glow(ctx, it.x, it.y - it.s * 0.62, it.s * 0.85, 'rgba(255,220,140,0.5)');
    shape(ctx, it.c, () => {
      ctx.moveTo(it.x - w, it.y + it.s * 0.5);
      ctx.lineTo(it.x - w * 0.62, it.y - it.s * 0.42);
      ctx.lineTo(it.x + w * 0.62, it.y - it.s * 0.42);
      ctx.lineTo(it.x + w, it.y + it.s * 0.5);
      ctx.closePath();
    });
    ctx.fillStyle = it.c2;
    ctx.fillRect(it.x - w * 0.86, it.y - it.s * 0.05, w * 1.72, it.s * 0.2);
    ctx.fillRect(it.x - w * 0.72, it.y - it.s * 0.42, w * 1.44, it.s * 0.16);
    box(ctx, it.x - w * 0.55, it.y - it.s * 0.72, w * 1.1, it.s * 0.3, '#ffd98a', 4);
    triangle(ctx, it.x - w * 0.8, it.y - it.s * 0.72, it.x + w * 0.8, it.y - it.s * 0.72, it.x, it.y - it.s * 0.98, '#33264f');
  },
  house(ctx, it) {
    box(ctx, it.x - it.s * 0.5, it.y - it.s * 0.42, it.s, it.s * 0.92, it.c, 3);
    triangle(ctx, it.x - it.s * 0.58, it.y - it.s * 0.42, it.x + it.s * 0.58, it.y - it.s * 0.42, it.x, it.y - it.s * 0.86, it.c2);
    box(ctx, it.x - 8, it.y + it.s * 0.16, 16, it.s * 0.34, '#33264f', 6);
  },
  window(ctx, it) {
    box(ctx, it.x - it.s / 2, it.y - it.s / 2, it.s, it.s * 1.25, it.c, 2);
    line(ctx, it.x, it.y - it.s / 2, it.x, it.y + it.s * 0.75, INK, 1.6);
  },
  stringLights(ctx, it) {
    ctx.strokeStyle = 'rgba(24,18,48,0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(it.x - it.s / 2, it.y - 26);
    ctx.quadraticCurveTo(it.x, it.y + 30, it.x + it.s / 2, it.y - 26);
    ctx.stroke();
    const bulbs = ['#ffb45e', '#e88bb0', '#7fd1c8', '#f2d06b'];
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const x = it.x - it.s / 2 + it.s * t;
      const y = (1 - t) * (1 - t) * (it.y - 26) + 2 * (1 - t) * t * (it.y + 30) + t * t * (it.y - 26);
      glow(ctx, x, y + 8, 17, 'rgba(255,190,90,0.4)');
      circle(ctx, x, y + 8, 6, bulbs[i % 4]);
    }
  },
  bunting(ctx, it) {
    ctx.strokeStyle = 'rgba(24,18,48,0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(it.x - it.s / 2, it.y - 20);
    ctx.quadraticCurveTo(it.x, it.y + 34, it.x + it.s / 2, it.y - 20);
    ctx.stroke();
    const flags = ['#e4572e', '#f2d06b', '#2e9e8f', '#e88bb0', '#7a4a8c'];
    for (let i = 0; i < 11; i += 1) {
      const t = (i + 0.5) / 11;
      const x = it.x - it.s / 2 + it.s * t;
      const y = (1 - t) * (1 - t) * (it.y - 20) + 2 * (1 - t) * t * (it.y + 34) + t * t * (it.y - 20);
      triangle(ctx, x - 13, y, x + 13, y + 2, x, y + 26, flags[i % 5]);
    }
  },
  boat(ctx, it) {
    line(ctx, it.x, it.y - it.s * 0.78, it.x, it.y + it.s * 0.18, '#4a3560', 4);
    triangle(ctx, it.x + 4, it.y - it.s * 0.76, it.x + 4, it.y - it.s * 0.02, it.x + it.s * 0.44, it.y - it.s * 0.02, it.c2);
    triangle(ctx, it.x - 4, it.y - it.s * 0.62, it.x - 4, it.y - it.s * 0.02, it.x - it.s * 0.34, it.y - it.s * 0.02, '#ffffff');
    shape(ctx, it.c, () => {
      ctx.moveTo(it.x - it.s * 0.55, it.y);
      ctx.lineTo(it.x + it.s * 0.55, it.y);
      ctx.lineTo(it.x + it.s * 0.36, it.y + it.s * 0.3);
      ctx.lineTo(it.x - it.s * 0.36, it.y + it.s * 0.3);
      ctx.closePath();
    });
    circle(ctx, it.x - it.s * 0.2, it.y + it.s * 0.14, 5, '#f7ead2');
    circle(ctx, it.x + it.s * 0.14, it.y + it.s * 0.14, 5, '#f7ead2');
  },
  flag(ctx, it) {
    line(ctx, it.x, it.y - it.s, it.x, it.y + it.s * 0.7, '#4a3560', 4);
    triangle(ctx, it.x, it.y - it.s, it.x + it.flip * it.s * 1.25, it.y - it.s * 0.72, it.x, it.y - it.s * 0.44, it.c);
  },
  wave(ctx, it) {
    ctx.strokeStyle = it.c;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(it.x - it.s * 0.4, it.y, it.s * 0.42, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(it.x + it.s * 0.4, it.y, it.s * 0.42, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  buoy(ctx, it) {
    triangle(ctx, it.x, it.y - it.s * 0.8, it.x + it.s * 0.5, it.y + it.s * 0.45, it.x - it.s * 0.5, it.y + it.s * 0.45, it.c);
    ctx.fillStyle = it.c2;
    ctx.fillRect(it.x - it.s * 0.34, it.y - it.s * 0.05, it.s * 0.68, it.s * 0.24);
    circle(ctx, it.x, it.y - it.s * 0.86, 6, '#ffd98a');
  },
  crate(ctx, it) {
    box(ctx, it.x - it.s / 2, it.y - it.s / 2, it.s, it.s, it.c, 3);
    line(ctx, it.x - it.s / 2, it.y - it.s / 2, it.x + it.s / 2, it.y + it.s / 2, INK, 3);
    line(ctx, it.x + it.s / 2, it.y - it.s / 2, it.x - it.s / 2, it.y + it.s / 2, INK, 3);
  },
  barrel(ctx, it) {
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.42, it.s * 0.52, 0, 0, Math.PI * 2));
    ctx.strokeStyle = it.c2;
    ctx.lineWidth = 5;
    [-0.26, 0.05, 0.34].forEach((k) => {
      ctx.beginPath();
      ctx.ellipse(it.x, it.y + it.s * k, it.s * 0.42, it.s * 0.12, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    });
  },
  lantern(ctx, it) {
    glow(ctx, it.x, it.y, it.s * 1.15, 'rgba(255,190,90,0.45)');
    line(ctx, it.x, it.y - it.s * 0.95, it.x, it.y - it.s * 0.55, INK, 2.4);
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.42, it.s * 0.55, 0, 0, Math.PI * 2));
    ctx.strokeStyle = 'rgba(120,60,20,0.45)';
    ctx.lineWidth = 2;
    [-0.24, 0, 0.24].forEach((k) => {
      ctx.beginPath();
      ctx.ellipse(it.x + it.s * k, it.y, it.s * 0.2, it.s * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    box(ctx, it.x - it.s * 0.2, it.y - it.s * 0.68, it.s * 0.4, 7, '#6d4c33', 2);
    line(ctx, it.x, it.y + it.s * 0.55, it.x, it.y + it.s * 0.85, '#e4572e', 3);
  },
  cat(ctx, it) {
    const s = it.s;
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y + s * 0.16, s * 0.52, s * 0.34, 0, 0, Math.PI * 2));
    circle(ctx, it.x - s * 0.42, it.y - s * 0.2, s * 0.3, it.c);
    triangle(ctx, it.x - s * 0.66, it.y - s * 0.38, it.x - s * 0.52, it.y - s * 0.66, it.x - s * 0.4, it.y - s * 0.42, it.c);
    triangle(ctx, it.x - s * 0.34, it.y - s * 0.46, it.x - s * 0.22, it.y - s * 0.7, it.x - s * 0.14, it.y - s * 0.4, it.c);
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.x + s * 0.48, it.y + s * 0.3);
    ctx.quadraticCurveTo(it.x + s * 0.86, it.y + s * 0.1, it.x + s * 0.78, it.y - s * 0.34);
    ctx.stroke();
    ctx.strokeStyle = it.c2;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(it.x - s * 0.42, it.y - s * 0.08, s * 0.27, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    circle(ctx, it.x - s * 0.52, it.y - s * 0.24, 3, '#ffd98a');
    circle(ctx, it.x - s * 0.32, it.y - s * 0.24, 3, '#ffd98a');
  },
  fish(ctx, it) {
    const f = it.flip || 1;
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.55, it.s * 0.3, 0, 0, Math.PI * 2));
    triangle(ctx, it.x - f * it.s * 0.5, it.y, it.x - f * it.s * 0.95, it.y - it.s * 0.36, it.x - f * it.s * 0.95, it.y + it.s * 0.36, it.c);
    circle(ctx, it.x + f * it.s * 0.32, it.y - 2, 3, '#241d45');
  },
  leaf(ctx, it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate((it.x % 7) * 0.4);
    shape(ctx, it.c, () => {
      ctx.moveTo(0, -it.s);
      ctx.quadraticCurveTo(it.s * 0.7, 0, 0, it.s);
      ctx.quadraticCurveTo(-it.s * 0.7, 0, 0, -it.s);
    });
    ctx.restore();
  },
  hangingPlant(ctx, it) {
    line(ctx, it.x, it.y - it.s, it.x, it.y - it.s * 0.3, INK, 2.4);
    for (let i = -2; i <= 2; i += 1) {
      ctx.strokeStyle = it.c;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(it.x + i * 8, it.y - it.s * 0.28);
      ctx.quadraticCurveTo(it.x + i * 15, it.y + it.s * 0.25, it.x + i * 11, it.y + it.s * (0.55 + (Math.abs(i) % 2) * 0.18));
      ctx.stroke();
      circle(ctx, it.x + i * 11, it.y + it.s * (0.55 + (Math.abs(i) % 2) * 0.18), 6, it.c);
    }
    shape(ctx, it.c2, () => {
      ctx.moveTo(it.x - it.s * 0.34, it.y - it.s * 0.42);
      ctx.lineTo(it.x + it.s * 0.34, it.y - it.s * 0.42);
      ctx.lineTo(it.x + it.s * 0.24, it.y - it.s * 0.02);
      ctx.lineTo(it.x - it.s * 0.24, it.y - it.s * 0.02);
      ctx.closePath();
    });
  },
  shelf(ctx, it) {
    box(ctx, it.x - it.s / 2, it.y, it.s, 10, it.c, 3);
    triangle(ctx, it.x - it.s / 2 + 8, it.y + 10, it.x - it.s / 2 + 26, it.y + 10, it.x - it.s / 2 + 8, it.y + 28, it.c);
    triangle(ctx, it.x + it.s / 2 - 8, it.y + 10, it.x + it.s / 2 - 26, it.y + 10, it.x + it.s / 2 - 8, it.y + 28, it.c);
  },
  potPlant(ctx, it) {
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(it.x + i * 6, it.y - it.s * 0.42);
      ctx.rotate(i * 0.42);
      shape(ctx, it.c2, () => {
        ctx.moveTo(0, -it.s * 0.5);
        ctx.quadraticCurveTo(it.s * 0.24, 0, 0, it.s * 0.24);
        ctx.quadraticCurveTo(-it.s * 0.24, 0, 0, -it.s * 0.5);
      });
      ctx.restore();
    }
    shape(ctx, it.c, () => {
      ctx.moveTo(it.x - it.s * 0.4, it.y - it.s * 0.18);
      ctx.lineTo(it.x + it.s * 0.4, it.y - it.s * 0.18);
      ctx.lineTo(it.x + it.s * 0.3, it.y + it.s * 0.42);
      ctx.lineTo(it.x - it.s * 0.3, it.y + it.s * 0.42);
      ctx.closePath();
    });
    box(ctx, it.x - it.s * 0.44, it.y - it.s * 0.3, it.s * 0.88, it.s * 0.16, it.c, 3);
  },
  jar(ctx, it) {
    box(ctx, it.x - it.s * 0.36, it.y - it.s * 0.42, it.s * 0.72, it.s * 0.9, it.c, 8);
    ctx.fillStyle = it.c2;
    ctx.beginPath();
    ctx.roundRect(it.x - it.s * 0.28, it.y - it.s * 0.05, it.s * 0.56, it.s * 0.44, 6);
    ctx.fill();
    circle(ctx, it.x - it.s * 0.12, it.y + it.s * 0.16, it.s * 0.14, it.c2);
    circle(ctx, it.x + it.s * 0.14, it.y + it.s * 0.26, it.s * 0.12, it.c2);
    box(ctx, it.x - it.s * 0.3, it.y - it.s * 0.56, it.s * 0.6, it.s * 0.16, '#6d4c33', 3);
  },
  bigPlant(ctx, it) {
    for (let i = -3; i <= 3; i += 1) {
      ctx.save();
      ctx.translate(it.x, it.y + it.s * 0.42);
      ctx.rotate(i * 0.34);
      shape(ctx, i % 2 ? it.c : it.c2, () => {
        ctx.moveTo(0, -it.s * 0.85);
        ctx.quadraticCurveTo(it.s * 0.3, -it.s * 0.3, 0, 0);
        ctx.quadraticCurveTo(-it.s * 0.3, -it.s * 0.3, 0, -it.s * 0.85);
      });
      ctx.restore();
    }
    shape(ctx, '#a8573f', () => {
      ctx.moveTo(it.x - it.s * 0.3, it.y + it.s * 0.4);
      ctx.lineTo(it.x + it.s * 0.3, it.y + it.s * 0.4);
      ctx.lineTo(it.x + it.s * 0.22, it.y + it.s * 0.72);
      ctx.lineTo(it.x - it.s * 0.22, it.y + it.s * 0.72);
      ctx.closePath();
    });
  },
  fountain(ctx, it) {
    ctx.strokeStyle = it.c2;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    [-0.5, -0.25, 0, 0.25, 0.5].forEach((k) => {
      ctx.beginPath();
      ctx.moveTo(it.x, it.y - it.s * 0.52);
      ctx.quadraticCurveTo(it.x + k * it.s * 0.8, it.y - it.s * 0.85, it.x + k * it.s * 1.05, it.y - it.s * 0.08);
      ctx.stroke();
    });
    box(ctx, it.x - 9, it.y - it.s * 0.52, 18, it.s * 0.5, it.c, 6);
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.62, it.s * 0.24, 0, 0, Math.PI * 2));
    shape(ctx, it.c2, () => ctx.ellipse(it.x, it.y - 4, it.s * 0.52, it.s * 0.17, 0, 0, Math.PI * 2));
    box(ctx, it.x - it.s * 0.16, it.y + it.s * 0.14, it.s * 0.32, it.s * 0.3, it.c, 4);
  },
  droplet(ctx, it) {
    shape(ctx, it.c, () => {
      ctx.moveTo(it.x, it.y - it.s);
      ctx.quadraticCurveTo(it.s * 0.72 + it.x, it.y + it.s * 0.3, it.x, it.y + it.s * 0.72);
      ctx.quadraticCurveTo(it.x - it.s * 0.72, it.y + it.s * 0.3, it.x, it.y - it.s);
    });
  },
  butterfly(ctx, it) {
    const flap = 0.82;
    [[-1, -0.34], [1, -0.34], [-1, 0.3], [1, 0.3]].forEach(([side, dy]) => {
      shape(ctx, it.c, () => ctx.ellipse(
        it.x + side * it.s * 0.42 * flap, it.y + dy * it.s, it.s * 0.44, it.s * 0.3, side * 0.5, 0, Math.PI * 2));
    });
    shape(ctx, it.c2, () => ctx.ellipse(it.x, it.y, it.s * 0.14, it.s * 0.52, 0, 0, Math.PI * 2));
    line(ctx, it.x, it.y - it.s * 0.5, it.x - it.s * 0.3, it.y - it.s * 0.82, it.c2, 2.4);
    line(ctx, it.x, it.y - it.s * 0.5, it.x + it.s * 0.3, it.y - it.s * 0.82, it.c2, 2.4);
  },
  wateringCan(ctx, it) {
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.44, it.s * 0.36, 0, 0, Math.PI * 2));
    line(ctx, it.x - it.s * 0.36, it.y - it.s * 0.08, it.x - it.s * 0.85, it.y - it.s * 0.42, it.c, 9);
    circle(ctx, it.x - it.s * 0.9, it.y - it.s * 0.46, it.s * 0.16, it.c);
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(it.x + it.s * 0.2, it.y - it.s * 0.3, it.s * 0.34, Math.PI * 0.9, Math.PI * 2.05);
    ctx.stroke();
  },
  snail(ctx, it) {
    shape(ctx, '#a8d8a8', () => ctx.ellipse(it.x + it.s * 0.1, it.y + it.s * 0.3, it.s * 0.62, it.s * 0.24, 0, 0, Math.PI * 2));
    circle(ctx, it.x - it.s * 0.18, it.y - it.s * 0.08, it.s * 0.46, it.c);
    ctx.strokeStyle = it.c2;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(it.x - it.s * 0.18, it.y - it.s * 0.08, it.s * 0.3, 0.4, Math.PI * 1.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(it.x - it.s * 0.18, it.y - it.s * 0.08, it.s * 0.16, 0.4, Math.PI * 1.9);
    ctx.stroke();
    line(ctx, it.x + it.s * 0.62, it.y + it.s * 0.12, it.x + it.s * 0.8, it.y - it.s * 0.34, '#a8d8a8', 4);
    circle(ctx, it.x + it.s * 0.82, it.y - it.s * 0.38, 5, '#a8d8a8');
  },
  mushroom(ctx, it) {
    box(ctx, it.x - it.s * 0.2, it.y - it.s * 0.05, it.s * 0.4, it.s * 0.55, '#f7ead2', 6);
    shape(ctx, it.c, () => ctx.arc(it.x, it.y, it.s * 0.58, Math.PI, 0));
    circle(ctx, it.x - it.s * 0.28, it.y - it.s * 0.3, it.s * 0.13, it.c2);
    circle(ctx, it.x + it.s * 0.16, it.y - it.s * 0.42, it.s * 0.11, it.c2);
    circle(ctx, it.x + it.s * 0.36, it.y - it.s * 0.18, it.s * 0.09, it.c2);
  },
  sign(ctx, it) {
    line(ctx, it.x, it.y + it.s * 0.3, it.x, it.y + it.s * 0.85, '#4a3560', 5);
    box(ctx, it.x - it.s * 0.62, it.y - it.s * 0.42, it.s * 1.24, it.s * 0.72, it.c, 6);
    ctx.fillStyle = '#ffe9b8';
    ctx.font = `700 ${it.text.length > 1 ? 21 : 30}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.text, it.x, it.y - it.s * 0.05);
  },
  flower(ctx, it) {
    line(ctx, it.x, it.y + it.s * 0.4, it.x, it.y + it.s * 1.15, '#3f7d4e', 3);
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, it.x + Math.cos(a) * it.s * 0.52, it.y + Math.sin(a) * it.s * 0.52, it.s * 0.46, it.c);
    }
    circle(ctx, it.x, it.y, it.s * 0.34, '#f2d06b');
  },
  stall(ctx, it) {
    box(ctx, it.x - it.s * 0.42, it.y - it.s * 0.1, it.s * 0.84, it.s * 0.62, '#5d4470', 4);
    // Goods on the stall shelves: jars and bundles in warm colours, placed by
    // a fixed pattern from the stall's position so both panels match.
    const goods = ['#e4572e', '#f2d06b', '#7fd1c8', '#e88bb0', '#a8d86d'];
    for (let row = 0; row < 2; row += 1) {
      const shelfY = it.y + it.s * (0.08 + row * 0.24);
      line(ctx, it.x - it.s * 0.38, shelfY + 12, it.x + it.s * 0.38, shelfY + 12, '#6d4c33', 5);
      for (let i = 0; i < 5; i += 1) {
        const gx = it.x - it.s * 0.3 + i * it.s * 0.15;
        const colour = goods[(i + row * 2 + Math.round(it.x / 10)) % goods.length];
        if ((i + row) % 2) circle(ctx, gx, shelfY, 10, colour);
        else box(ctx, gx - 8, shelfY - 14, 16, 24, colour, 4);
      }
    }
    line(ctx, it.x - it.s * 0.46, it.y - it.s * 0.42, it.x - it.s * 0.46, it.y + it.s * 0.52, '#6d4c33', 7);
    line(ctx, it.x + it.s * 0.46, it.y - it.s * 0.42, it.x + it.s * 0.46, it.y + it.s * 0.52, '#6d4c33', 7);
    for (let i = 0; i < 6; i += 1) {
      const x0 = it.x - it.s * 0.56 + i * it.s * 0.187;
      shape(ctx, i % 2 ? it.c2 : it.c, () => {
        ctx.moveTo(x0, it.y - it.s * 0.16);
        ctx.lineTo(x0 + it.s * 0.187, it.y - it.s * 0.16);
        ctx.lineTo(x0 + it.s * 0.14, it.y - it.s * 0.52);
        ctx.lineTo(x0 + it.s * 0.047, it.y - it.s * 0.52);
        ctx.closePath();
      });
      ctx.beginPath();
      ctx.arc(x0 + it.s * 0.093, it.y - it.s * 0.16, it.s * 0.093, 0, Math.PI);
      ctx.fillStyle = i % 2 ? it.c2 : it.c;
      ctx.fill();
    }
    box(ctx, it.x - it.s * 0.46, it.y + it.s * 0.18, it.s * 0.92, 12, '#6d4c33', 3);
  },
  fruitCrate(ctx, it) {
    [[-0.28, -0.3], [0, -0.38], [0.28, -0.3], [-0.15, -0.12], [0.16, -0.12]].forEach(([dx, dy]) => {
      circle(ctx, it.x + dx * it.s, it.y + dy * it.s, it.s * 0.19, it.c);
      line(ctx, it.x + dx * it.s, it.y + dy * it.s - it.s * 0.18, it.x + dx * it.s + 4, it.y + dy * it.s - it.s * 0.3, '#3f7d4e', 3);
    });
    box(ctx, it.x - it.s * 0.52, it.y - it.s * 0.08, it.s * 1.04, it.s * 0.52, it.c2, 3);
    line(ctx, it.x - it.s * 0.52, it.y + it.s * 0.18, it.x + it.s * 0.52, it.y + it.s * 0.18, INK, 3);
  },
  umbrella(ctx, it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.flip * 0.22);
    for (let i = 0; i < 5; i += 1) {
      const a0 = Math.PI + (i / 5) * Math.PI;
      const a1 = Math.PI + ((i + 1) / 5) * Math.PI;
      shape(ctx, i % 2 ? it.c2 : it.c, () => {
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, it.s * 0.62, a0, a1);
        ctx.closePath();
      });
    }
    line(ctx, 0, 0, 0, it.s * 0.85, '#6d4c33', 5);
    ctx.restore();
  },
  balloon(ctx, it) {
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.44, it.s * 0.54, 0, 0, Math.PI * 2));
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(it.x - it.s * 0.16, it.y - it.s * 0.2, it.s * 0.12, it.s * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,18,48,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y + it.s * 0.58);
    ctx.quadraticCurveTo(it.x - 8, it.y + it.s * 0.95, it.x + 4, it.y + it.s * 1.3);
    ctx.stroke();
  },
  kite(ctx, it) {
    triangle(ctx, it.x, it.y - it.s * 0.7, it.x + it.s * 0.5, it.y, it.x, it.y + it.s * 0.15, it.c);
    triangle(ctx, it.x, it.y - it.s * 0.7, it.x - it.s * 0.5, it.y, it.x, it.y + it.s * 0.15, it.c2);
    triangle(ctx, it.x - it.s * 0.5, it.y, it.x + it.s * 0.5, it.y, it.x, it.y + it.s * 0.72, it.c);
    ctx.strokeStyle = 'rgba(24,18,48,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y + it.s * 0.72);
    ctx.quadraticCurveTo(it.x + 16, it.y + it.s * 1.1, it.x - 6, it.y + it.s * 1.5);
    ctx.stroke();
    triangle(ctx, it.x + 8, it.y + it.s * 1.02, it.x + 24, it.y + it.s * 1.12, it.x + 6, it.y + it.s * 1.22, '#e88bb0');
  },
  wheel(ctx, it) {
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(it.x, it.y, it.s * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI;
      line(ctx, it.x - Math.cos(a) * it.s * 0.5, it.y - Math.sin(a) * it.s * 0.5,
        it.x + Math.cos(a) * it.s * 0.5, it.y + Math.sin(a) * it.s * 0.5, it.c, 4);
    }
    circle(ctx, it.x, it.y, 7, '#9a6b42');
  },
  cobble(ctx, it) {
    shape(ctx, it.c, () => ctx.ellipse(it.x, it.y, it.s * 0.6, it.s * 0.3, 0, 0, Math.PI * 2));
  },
};

export function drawItem(ctx, item) {
  const drawer = DRAWERS[item.kind];
  if (drawer) drawer(ctx, item);
}

export function drawPanel(ctx, level, items) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL.width, PANEL.height, 18);
  ctx.clip();
  drawBackdrop(ctx, level);
  for (const item of items) drawItem(ctx, item);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,233,184,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(2, 2, PANEL.width - 4, PANEL.height - 4, 18);
  ctx.stroke();
}
