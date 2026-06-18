import sharp from 'sharp';
import fs from 'fs';

// Símbolo: barras ascendentes + seta de crescimento (branco)
const symbol = `
  <g fill="#ffffff">
    <rect x="300" y="556" width="120" height="232" rx="28"/>
    <rect x="452" y="466" width="120" height="322" rx="28"/>
    <rect x="604" y="372" width="120" height="416" rx="28"/>
  </g>
  <path d="M300 486 L452 430 L604 352 L712 300"
        fill="none" stroke="#ffffff" stroke-width="46"
        stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M712 300 L612 318 L694 392 Z" fill="#ffffff"/>
`;

const full = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0F766E"/>
      <stop offset="1" stop-color="#0D9488"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(512,540) scale(0.86) translate(-512,-540)">${symbol}</g>
</svg>`;

// Foreground adaptativo (Android): símbolo transparente dentro da zona segura
const adaptive = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(512,540) scale(0.62) translate(-512,-540)">${symbol}</g>
</svg>`;

await sharp(Buffer.from(full)).png().toFile('assets/icon.png');
await sharp(Buffer.from(adaptive)).png().toFile('assets/adaptive-icon.png');
await sharp(Buffer.from(adaptive)).resize(512, 512).png().toFile('assets/splash-icon.png');
console.log('Icones gerados:', fs.readdirSync('assets'));
