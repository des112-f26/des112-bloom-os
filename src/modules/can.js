// line-drawn watering can (drawn spout-right, mirrored in CSS so it pours to the left)
const CAN_SVG = `<svg viewBox="0 0 110 84" fill="none" stroke="#000" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M22 36 L64 36 L60.5 72 Q60 76 56 76 L30 76 Q26 76 25.5 72 Z" fill="#fff"/>
  <ellipse cx="43" cy="36" rx="21" ry="3.6" fill="#fff"/>
  <ellipse cx="43" cy="36" rx="16" ry="2.2"/>
  <path d="M23.4 48 Q43 51 62.8 48" stroke-width=".8"/>
  <path d="M24.8 63 Q43 66 61.2 63" stroke-width=".8"/>
  <path d="M30 35.5 C29 15 57 15 56 35.5"/>
  <path d="M33 35.5 C32.5 20 53.5 20 53 35.5" stroke-width=".7"/>
  <path d="M23 41 C9 40 6 60 26 64"/>
  <path d="M60.5 66 L89 33"/>
  <path d="M61.5 58 L86 30.5"/>
  <path d="M85 29 L93 22 L100 30 L91.5 36.5 Z" fill="#fff"/>
  <path d="M93 22 L100 30" stroke-width="1.4"/>
  <g fill="#000" stroke="none"><circle cx="95" cy="25" r=".55"/><circle cx="96.8" cy="27.2" r=".55"/><circle cx="98.4" cy="29" r=".55"/><circle cx="94.2" cy="27.6" r=".55"/><circle cx="96" cy="29.8" r=".55"/></g>
  <circle id="canTip" cx="97" cy="27" r=".1" stroke="none"/>
</svg>`;
