import * as THREE from 'three';
import type {TechKeyConfig} from '../data/portfolio.config';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Draws crisp transparent-background Cloud, DevOps, Monitoring & Full-Stack logos
 * with destination-out cutouts so the sculpted 3D keycap PBR body shows cleanly underneath.
 */
function drawLogoMask(ctx: CanvasRenderingContext2D, key: TechKeyConfig): void {
  const cx = 256;
  const cy = 256;

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (key.id) {
    case 'aws': {
      ctx.font = '700 162px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('aws', cx, cy - 32);
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(118, 304);
      ctx.quadraticCurveTo(256, 386, 392, 304);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(356, 294);
      ctx.lineTo(396, 302);
      ctx.lineTo(378, 342);
      ctx.stroke();
      break;
    }
    case 'azure': {
      ctx.beginPath();
      ctx.moveTo(222, 102);
      ctx.lineTo(318, 102);
      ctx.lineTo(426, 388);
      ctx.lineTo(318, 388);
      ctx.lineTo(268, 250);
      ctx.lineTo(190, 388);
      ctx.lineTo(90, 388);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.moveTo(224, 336);
      ctx.lineTo(306, 336);
      ctx.lineTo(268, 224);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'openstack': {
      // Classic OpenStack stacked frame mark
      drawRoundedRect(ctx, 98, 118, 316, 78, 18);
      ctx.fill();
      drawRoundedRect(ctx, 98, 217, 74, 78, 10);
      ctx.fill();
      drawRoundedRect(ctx, 340, 217, 74, 78, 10);
      ctx.fill();
      drawRoundedRect(ctx, 98, 316, 316, 78, 18);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillRect(172, 166, 168, 180);
      break;
    }
    case 'terraform': {
      // Iconic 4-block isometric Terraform mark
      const quad = (pts: [number, number][]) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.closePath();
        ctx.fill();
      };
      quad([
        [104, 88],
        [192, 138],
        [192, 236],
        [104, 186],
      ]);
      quad([
        [208, 148],
        [296, 198],
        [296, 296],
        [208, 246],
      ]);
      quad([
        [208, 266],
        [296, 316],
        [296, 414],
        [208, 364],
      ]);
      quad([
        [312, 198],
        [400, 148],
        [400, 246],
        [312, 296],
      ]);
      break;
    }
    case 'kubernetes': {
      // Classic K8s heptagon helm wheel
      ctx.lineWidth = 22;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2;
        const x = cx + Math.cos(a) * 166;
        const y = cy + Math.sin(a) * 166;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 98, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
        ctx.lineTo(cx + Math.cos(a) * 138, cy + Math.sin(a) * 138);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'docker': {
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          if (r === 1 && (c === 0 || c === 3)) continue;
          drawRoundedRect(ctx, 114 + c * 56, 222 - r * 52, 46, 42, 6);
          ctx.fill();
        }
      }
      drawRoundedRect(ctx, 226, 118, 46, 42, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(82, 276);
      ctx.lineTo(382, 276);
      ctx.bezierCurveTo(410, 232, 444, 236, 434, 268);
      ctx.bezierCurveTo(426, 294, 404, 308, 378, 314);
      ctx.bezierCurveTo(342, 396, 222, 404, 146, 378);
      ctx.bezierCurveTo(98, 360, 82, 322, 82, 276);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(316, 318, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'gitlab': {
      // Crisp geometric GitLab tanuki mark
      ctx.beginPath();
      ctx.moveTo(256, 404);
      ctx.lineTo(96, 286);
      ctx.lineTo(148, 122);
      ctx.lineTo(196, 240);
      ctx.lineTo(316, 240);
      ctx.lineTo(364, 122);
      ctx.lineTo(416, 286);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'github': {
      ctx.beginPath();
      ctx.arc(cx, cy, 162, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.ellipse(cx, 236, 98, 78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(176, 198);
      ctx.lineTo(172, 134);
      ctx.lineTo(228, 168);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(336, 198);
      ctx.lineTo(340, 134);
      ctx.lineTo(284, 168);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(212, 296);
      ctx.lineTo(212, 424);
      ctx.lineTo(300, 424);
      ctx.lineTo(300, 296);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(214, 344);
      ctx.bezierCurveTo(164, 356, 152, 314, 128, 314);
      ctx.stroke();
      break;
    }
    case 'git': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      drawRoundedRect(ctx, -126, -126, 252, 252, 32);
      ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(192, 166);
      ctx.lineTo(324, 298);
      ctx.moveTo(256, 230);
      ctx.lineTo(256, 336);
      ctx.stroke();
      [
        [192, 166],
        [256, 230],
        [324, 298],
        [256, 336],
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 27, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'grafana': {
      // Stylized circular flame / radial meter mark
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.arc(cx, cy + 16, 118, Math.PI * 0.72, Math.PI * 2.28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(256, 86);
      ctx.bezierCurveTo(318, 156, 334, 232, 256, 292);
      ctx.bezierCurveTo(178, 232, 194, 156, 256, 86);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, 238, 38, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'zabbix': {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 22;
      drawRoundedRect(ctx, 108, 108, 296, 296, 36);
      ctx.stroke();
      ctx.font = '900 228px "Archivo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Z', cx, cy + 14);
      break;
    }
    case 'wazuh': {
      // Bold shield with crisp cutout W
      ctx.beginPath();
      ctx.moveTo(256, 84);
      ctx.lineTo(400, 140);
      ctx.lineTo(380, 298);
      ctx.lineTo(256, 418);
      ctx.lineTo(132, 298);
      ctx.lineTo(112, 140);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.font = '900 170px "Archivo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('W', cx, cy + 12);
      break;
    }
    case 'linux': {
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.ellipse(cx, 168, 56, 68, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, 304, 96, 102, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(176, 232);
      ctx.quadraticCurveTo(106, 296, 136, 356);
      ctx.moveTo(336, 232);
      ctx.quadraticCurveTo(406, 296, 376, 356);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(222, 184);
      ctx.lineTo(256, 206);
      ctx.lineTo(290, 184);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(236, 154, 8, 0, Math.PI * 2);
      ctx.arc(276, 154, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(196, 404, 44, 22, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(316, 404, 44, 22, 0.25, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'proxmox': {
      // Iconic twin-chevron X Proxmox mark
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(116, 118);
      ctx.lineTo(256, 240);
      ctx.lineTo(396, 118);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(116, 394);
      ctx.lineTo(256, 272);
      ctx.lineTo(396, 394);
      ctx.stroke();
      break;
    }
    case 'windows': {
      drawRoundedRect(ctx, 112, 112, 134, 134, 14);
      ctx.fill();
      drawRoundedRect(ctx, 266, 112, 134, 134, 14);
      ctx.fill();
      drawRoundedRect(ctx, 112, 266, 134, 134, 14);
      ctx.fill();
      drawRoundedRect(ctx, 266, 266, 134, 134, 14);
      ctx.fill();
      break;
    }
    case 'network': {
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(256, 146);
      ctx.lineTo(256, 256);
      ctx.moveTo(256, 256);
      ctx.lineTo(138, 354);
      ctx.moveTo(256, 256);
      ctx.lineTo(374, 354);
      ctx.stroke();
      [
        [256, 132, 46],
        [132, 356, 42],
        [380, 356, 42],
      ].forEach(([nx, ny, nr]) => {
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'glpi': {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 20;
      drawRoundedRect(ctx, 92, 148, 328, 216, 34);
      ctx.stroke();
      ctx.font = '900 108px "Archivo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GLPI', cx, cy + 8);
      break;
    }
    case 'mysql': {
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.ellipse(cx, 152, 128, 46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(128, 152);
      ctx.lineTo(128, 360);
      ctx.moveTo(384, 152);
      ctx.lineTo(384, 360);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, 256, 128, 44, 0, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, 360, 128, 44, 0, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case 'angular': {
      ctx.beginPath();
      ctx.moveTo(256, 84);
      ctx.lineTo(412, 142);
      ctx.lineTo(384, 324);
      ctx.lineTo(256, 418);
      ctx.lineTo(128, 324);
      ctx.lineTo(100, 142);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.font = '900 220px "Archivo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('A', cx, cy + 20);
      break;
    }
    case 'react': {
      ctx.lineWidth = 22;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 168, 64, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'nextjs': {
      ctx.beginPath();
      ctx.arc(cx, cy, 162, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 34;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(188, 344);
      ctx.lineTo(188, 174);
      ctx.lineTo(348, 386);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(324, 174);
      ctx.lineTo(324, 286);
      ctx.stroke();
      break;
    }
    case 'dotnet': {
      ctx.font = '900 132px "Archivo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('.NET', cx, cy + 8);
      break;
    }
    case 'python': {
      ctx.font = '900 198px "Archivo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Py', cx, cy + 16);
      break;
    }
    case 'ts': {
      ctx.font = '900 186px "Archivo", "Arial Black", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText('TS', 456, 444);
      break;
    }
  }

  ctx.restore();
}

export function createKeycapTexture(
  key: TechKeyConfig,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    drawLogoMask(ctx, key);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(220,235,255,0.85)');
    grad.addColorStop(1, 'rgba(180,210,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 240);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  return new THREE.CanvasTexture(canvas);
}
