import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
a = s.index('const VASE_SVG = `'); b = s.index('</svg>`;', a) + len('</svg>`;')
BODY = "M114 253 C114 258 118 261 119 264 C97 276 88 291 88 304 C88 326 104 340 136 346 C138 352 138 358 136 364 C118 368 104 374 104 381 L104 385 Q104 389 110 389 L190 389 Q196 389 196 385 L196 381 C196 374 182 368 164 364 C162 358 162 352 164 346 C196 340 212 326 212 304 C212 291 203 276 181 264 C182 261 186 258 186 253 Z"
new = r'''const VASE_SVG = `<svg class="vase" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <!-- cylindrical shading: key light upper-left, soft fill, dark core on the right, bounce at the edge -->
    <linearGradient id="vbody" x1="88" x2="212" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#5E5751"/><stop offset=".1" stop-color="#9C948B"/><stop offset=".3" stop-color="#E2DCD3"/>
      <stop offset=".42" stop-color="#FBF8F3"/><stop offset=".56" stop-color="#E4DED5"/><stop offset=".78" stop-color="#8F877F"/>
      <stop offset=".92" stop-color="#5A534D"/><stop offset="1" stop-color="#77706A"/>
    </linearGradient>
    <linearGradient id="vshade" x1="0" x2="0" y1="253" y2="389" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".68" stop-color="#000" stop-opacity=".38"/>
      <stop offset=".76" stop-color="#000" stop-opacity=".12"/><stop offset=".83" stop-color="#000" stop-opacity=".34"/>
      <stop offset="1" stop-color="#000" stop-opacity=".1"/>
    </linearGradient>
    <linearGradient id="vlip" x1="114" x2="186" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#B9B1A8"/><stop offset=".35" stop-color="#FFFDF9"/><stop offset=".7" stop-color="#E5DFD6"/><stop offset="1" stop-color="#8E867E"/>
    </linearGradient>
    <radialGradient id="vhole" cx=".5" cy=".95" r=".75"><stop offset="0" stop-color="#0F0D0C"/><stop offset=".7" stop-color="#2A2522"/><stop offset="1" stop-color="#4A433E"/></radialGradient>
    <linearGradient id="vinner" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9B928A"/><stop offset="1" stop-color="#3A3430" stop-opacity="0"/></linearGradient>
    <radialGradient id="vglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <filter id="vblur4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="vblur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
    <filter id="vgrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .25  0 0 0 0 .22  0 0 0 0 .2  0 0 0 -2.2 1.35"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <clipPath id="vclip"><path d="BODY"/></clipPath>
    <clipPath id="vholeclip"><ellipse cx="150" cy="253" rx="30.5" ry="5.4"/></clipPath>
  </defs>
  <!-- contact shadow, cast down-right away from the light -->
  <ellipse cx="150" cy="389" rx="70" ry="7" fill="url(#vglow)"/>
  <ellipse cx="178" cy="390" rx="84" ry="9" fill="#000" opacity=".28" filter="url(#vblur4)"/>
  <!-- body -->
  <path d="BODY" fill="url(#vbody)"/>
  <g clip-path="url(#vclip)">
    <rect x="80" y="250" width="140" height="142" fill="url(#vshade)"/>
    <!-- ambient occlusion where the bowl meets the stem, and on top of the foot -->
    <ellipse cx="150" cy="347" rx="30" ry="4.5" fill="#000" opacity=".42" filter="url(#vblur2)"/>
    <ellipse cx="150" cy="365" rx="22" ry="3.5" fill="#000" opacity=".4" filter="url(#vblur2)"/>
    <!-- lit top of the foot -->
    <path d="M110 377 C122 370 178 370 190 377" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" filter="url(#vblur2)"/>
    <!-- specular streak on the shoulder and a softer one on the foot -->
    <path d="M118 282 C108 296 108 318 122 334" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75" filter="url(#vblur4)"/>
    <path d="M121 287 C114 298 114 314 123 326" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9" filter="url(#vblur2)"/>
    <path d="M124 372 L118 384" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" filter="url(#vblur2)"/>
    <!-- coloured bounce light from the room on the shadow side -->
    <path d="M207 292 C214 310 206 332 186 342" stroke="var(--accent)" stroke-width="6" fill="none" opacity=".28" filter="url(#vblur4)"/>
    <path d="M193 375 L196 386" stroke="var(--accent)" stroke-width="4" opacity=".22" filter="url(#vblur2)"/>
    <!-- throwing rings and glaze grain -->
    <g stroke="#000" stroke-opacity=".07" fill="none" stroke-width=".8">
      <path d="M94 296 Q150 304 206 296"/><path d="M90 310 Q150 318 210 310"/><path d="M96 326 Q150 334 204 326"/>
    </g>
    <rect x="80" y="250" width="140" height="142" fill="#fff" filter="url(#vgrain)" opacity=".5"/>
  </g>
  <!-- mouth: rolled lip, inner wall, dark well -->
  <ellipse cx="150" cy="253" rx="36" ry="7.6" fill="url(#vlip)"/>
  <ellipse cx="150" cy="253.4" rx="30.5" ry="5.4" fill="url(#vhole)"/>
  <g clip-path="url(#vholeclip)"><ellipse cx="150" cy="250.6" rx="30.5" ry="4.4" fill="url(#vinner)" opacity=".8"/></g>
  <path d="M114.5 253.5 Q150 262.5 185.5 253.5" stroke="#fff" stroke-opacity=".55" stroke-width="1" fill="none"/>
</svg>`;'''.replace('BODY', BODY)
s = s[:a] + new + s[b:]
open(p, 'w').write(s)
print('ok')
