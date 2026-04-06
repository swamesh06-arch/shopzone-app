// Simple icon generator - creates colored rectangles as PWA icons
const fs = require('fs');
const { createCanvas } = require('canvas');

function generateIcon(size, filename) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background - Amazon orange
  ctx.fillStyle = '#FF9900';
  ctx.fillRect(0, 0, size, size);

  // Border radius effect
  ctx.globalCompositeOperation = 'destination-in';
  ctx.beginPath();
  const radius = size / 4;
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';

  // Text - ShopZone
  ctx.fillStyle = '#131921';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontSize = Math.floor(size / 5);
  ctx.font = `bold ${fontSize}px Arial, sans-serif`;

  ctx.fillText('shop', size / 2, size * 0.42);
  ctx.fillText('zone', size / 2, size * 0.62);

  // Shopping cart icon (simple)
  ctx.strokeStyle = '#131921';
  ctx.lineWidth = size / 40;
  const iconSize = size / 6;
  const iconX = size * 0.75;
  const iconY = size * 0.25;

  // Cart body
  ctx.beginPath();
  ctx.moveTo(iconX - iconSize/2, iconY);
  ctx.lineTo(iconX + iconSize/2, iconY);
  ctx.lineTo(iconX + iconSize/3, iconY + iconSize/2);
  ctx.lineTo(iconX - iconSize/3, iconY + iconSize/2);
  ctx.closePath();
  ctx.stroke();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filename, buffer);
  console.log(`✓ Generated ${filename}`);
}

try {
  generateIcon(192, 'public/pwa-192x192.png');
  generateIcon(512, 'public/pwa-512x512.png');
  generateIcon(180, 'public/apple-touch-icon.png');
  console.log('✓ All PWA icons generated successfully!');
} catch (error) {
  console.error('Error generating icons:', error.message);
  console.log('Skipping icon generation - will use fallback SVG');
}
