import { KitchenWord } from '../data/kitchenVocab';

export function drawBirdSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  aimAngle = 0,
  happy = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Tail feathers
  ctx.fillStyle = '#991B1B';
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.85, -4);
  ctx.lineTo(-radius * 1.4, -12);
  ctx.lineTo(-radius * 1.25, -2);
  ctx.lineTo(-radius * 1.45, 5);
  ctx.lineTo(-radius * 0.85, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  const grad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 4, 0, 0, radius);
  grad.addColorStop(0, '#FF6B4A');
  grad.addColorStop(1, '#DC2626');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2B2118';
  ctx.stroke();

  // Cream belly patch
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.ellipse(2, radius * 0.45, radius * 0.62, radius * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny chef hat
  ctx.save();
  ctx.translate(-2, -radius * 0.92);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(-7, -8, 7, 0, Math.PI * 2);
  ctx.arc(1, -11, 8.5, 0, Math.PI * 2);
  ctx.arc(9, -8, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-10, -7, 20, 9);
  ctx.strokeRect(-10, -7, 20, 9);
  ctx.restore();

  // Eyes
  const lookX = Math.cos(aimAngle) * 2.2;
  const lookY = Math.sin(aimAngle) * 1.8;

  if (happy) {
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(3, -3, 4.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -3, 4.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    // Left eye
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(3, -4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right eye
    ctx.beginPath();
    ctx.arc(14, -4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupils
    ctx.fillStyle = '#1E1B18';
    ctx.beginPath();
    ctx.arc(3.8 + lookX, -4 + lookY, 2.5, 0, Math.PI * 2);
    ctx.arc(14.5 + lookX, -4 + lookY, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(2.5 + lookX, -5.2 + lookY, 1, 0, Math.PI * 2);
    ctx.arc(13.4 + lookX, -5.2 + lookY, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheeks
  ctx.fillStyle = 'rgba(254, 202, 202, 0.75)';
  ctx.beginPath();
  ctx.arc(-4, 4, 3.8, 0, Math.PI * 2);
  ctx.arc(17, 4, 3.3, 0, Math.PI * 2);
  ctx.fill();

  // Cute beak
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(22, 3);
  ctx.lineTo(9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawKitchenItemSprite(
  ctx: CanvasRenderingContext2D,
  word: KitchenWord,
  x: number,
  y: number,
  size: number,
  rotation: number,
  isTargetHighlight = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  const r = size / 2;

  if (isTargetHighlight) {
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const outline = '#2B2118';
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (word === 'bowl') {
    // Spoon peeking out
    ctx.save();
    ctx.translate(r * 0.35, -r * 0.38);
    ctx.rotate(0.42);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-3, -18, 6, 26);
    ctx.strokeRect(-3, -18, 6, 26);
    ctx.beginPath();
    ctx.ellipse(0, -20, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Bowl body
    ctx.fillStyle = '#FF7A59';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 0.12);
    ctx.bezierCurveTo(-r * 0.85, r * 0.65, -r * 0.4, r * 0.82, 0, r * 0.82);
    ctx.bezierCurveTo(r * 0.4, r * 0.82, r * 0.85, r * 0.65, r * 0.85, -r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream band
    ctx.fillStyle = '#FFF7ED';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * 0.18);
    ctx.quadraticCurveTo(0, r * 0.36, r * 0.72, r * 0.18);
    ctx.lineTo(r * 0.66, r * 0.36);
    ctx.quadraticCurveTo(0, r * 0.54, -r * 0.66, r * 0.36);
    ctx.closePath();
    ctx.fill();

    // Rim
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.12, r * 0.85, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute face
    drawCuteFace(ctx, 0, r * 0.32, 0.9);
  } else if (word === 'plate') {
    // Outer plate
    ctx.fillStyle = '#DBEAFE';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Blue dashed inner rim
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner circle
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.stroke();

    drawCuteFace(ctx, 0, 2, 1);
  } else if (word === 'glass') {
    // Red-white straw
    ctx.save();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(r * 0.2, -r * 0.92);
    ctx.lineTo(r * 0.05, -r * 0.1);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(r * 0.2, -r * 0.92);
    ctx.lineTo(r * 0.05, -r * 0.1);
    ctx.stroke();
    ctx.restore();

    // Tall tapered glass
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.65);
    ctx.lineTo(r * 0.55, -r * 0.65);
    ctx.lineTo(r * 0.4, r * 0.82);
    ctx.lineTo(-r * 0.4, r * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Water fill
    ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.49, -r * 0.18);
    ctx.quadraticCurveTo(0, -r * 0.28, r * 0.49, -r * 0.18);
    ctx.lineTo(r * 0.37, r * 0.77);
    ctx.lineTo(-r * 0.37, r * 0.77);
    ctx.closePath();
    ctx.fill();

    // Rim
    ctx.fillStyle = '#F0F9FF';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.65, r * 0.55, r * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shine
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.42);
    ctx.lineTo(-r * 0.28, r * 0.62);
    ctx.stroke();

    drawCuteFace(ctx, 0, r * 0.26, 0.85);
  } else if (word === 'cup') {
    // Handle on right
    ctx.save();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(r * 0.44, r * 0.1, r * 0.34, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(r * 0.44, r * 0.1, r * 0.34, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.restore();

    // Cup body
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.moveTo(-r * 0.64, -r * 0.36);
    ctx.lineTo(r * 0.44, -r * 0.36);
    ctx.lineTo(r * 0.36, r * 0.64);
    ctx.quadraticCurveTo(-r * 0.1, r * 0.84, -r * 0.56, r * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream band
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(-r * 0.57, -r * 0.12, r * 0.94, r * 0.22);

    // Top rim
    ctx.fillStyle = '#A7F3D0';
    ctx.beginPath();
    ctx.ellipse(-r * 0.1, -r * 0.36, r * 0.54, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawCuteFace(ctx, -r * 0.1, r * 0.28, 0.85);
  } else if (word === 'bottle') {
    // Red cap
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-r * 0.22, -r * 0.92, r * 0.44, r * 0.22);
    ctx.strokeRect(-r * 0.22, -r * 0.92, r * 0.44, r * 0.22);

    // Bottle body
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.moveTo(-r * 0.18, -r * 0.7);
    ctx.lineTo(r * 0.18, -r * 0.7);
    ctx.lineTo(r * 0.22, -r * 0.44);
    ctx.lineTo(r * 0.44, -r * 0.18);
    ctx.lineTo(r * 0.44, r * 0.82);
    ctx.lineTo(-r * 0.44, r * 0.82);
    ctx.lineTo(-r * 0.44, -r * 0.18);
    ctx.lineTo(-r * 0.22, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Amber label
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(-r * 0.4, r * 0.04, r * 0.8, r * 0.5);
    ctx.strokeRect(-r * 0.4, r * 0.04, r * 0.8, r * 0.5);

    drawCuteFace(ctx, 0, r * 0.29, 0.8);
  }

  ctx.restore();
}

function drawCuteFace(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2B2118';
  ctx.beginPath();
  ctx.arc(-8, -2, 2.7, 0, Math.PI * 2);
  ctx.arc(8, -2, 2.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 1.5, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}
