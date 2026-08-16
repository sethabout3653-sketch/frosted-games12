// Embedded high-fidelity vector icons as SVG data URIs for instant, reliable cloaking

export const FROSTED_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#09090b"/>
  <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="13.25" stroke="#27272a" stroke-width="1.5"/>
  <g stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <line x1="32" y1="14" x2="32" y2="50"/>
    <line x1="16.4" y1="23" x2="47.6" y2="41"/>
    <line x1="16.4" y1="41" x2="47.6" y2="23"/>
    <path d="M27 19 L32 24 L37 19"/>
    <path d="M27 45 L32 40 L37 45"/>
    <path d="M19 28 L25 28 L23 21"/>
    <path d="M45 36 L39 36 L41 43"/>
    <path d="M19 36 L25 36 L23 43"/>
    <path d="M45 28 L39 28 L41 21"/>
  </g>
  <polygon points="32,27 37,32 32,37 27,32" fill="#ffffff"/>
</svg>
`.trim(),
)}`;

export const CLASSROOM_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#137333"/>
  <rect x="6" y="8" width="52" height="42" rx="4" fill="#2d8e48" stroke="#f9ab00" stroke-width="2.5"/>
  <!-- Classroom student & teacher outlines -->
  <circle cx="32" cy="23" r="5" fill="#ffffff"/>
  <path d="M24 38 C24 32, 40 32, 40 38 Z" fill="#ffffff"/>
  <circle cx="20" cy="25" r="3.5" fill="#d9ead3"/>
  <path d="M14 37 C14 32, 26 32, 26 37 Z" fill="#d9ead3"/>
  <circle cx="44" cy="25" r="3.5" fill="#d9ead3"/>
  <path d="M38 37 C38 32, 50 32, 50 37 Z" fill="#d9ead3"/>
  <rect x="22" y="52" width="20" height="4" rx="2" fill="#f9ab00"/>
</svg>
`.trim(),
)}`;

export const DRIVE_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#ffffff"/>
  <!-- Drive 3-color triangle -->
  <path d="M23 14 L41 14 L55 38 L37 38 Z" fill="#ffba00"/>
  <path d="M9 38 L23 14 L37 38 L23 62 Z" fill="#0066da"/>
  <path d="M23 62 L37 38 L55 38 L41 62 Z" fill="#00ac47"/>
</svg>
`.trim(),
)}`;

export const DOCS_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#ffffff"/>
  <path d="M14 8 L38 8 L50 20 L50 56 L14 56 Z" fill="#4285f4"/>
  <path d="M38 8 L50 20 L38 20 Z" fill="#a1c2fa"/>
  <!-- Document text lines -->
  <rect x="22" y="27" width="20" height="3" rx="1.5" fill="#ffffff"/>
  <rect x="22" y="34" width="20" height="3" rx="1.5" fill="#ffffff"/>
  <rect x="22" y="41" width="13" height="3" rx="1.5" fill="#ffffff"/>
</svg>
`.trim(),
)}`;

export const CANVAS_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#e02424"/>
  <g fill="#ffffff">
    <circle cx="32" cy="14" r="5"/>
    <circle cx="45" cy="19" r="4.5"/>
    <circle cx="50" cy="32" r="5"/>
    <circle cx="45" cy="45" r="4.5"/>
    <circle cx="32" cy="50" r="5"/>
    <circle cx="19" cy="45" r="4.5"/>
    <circle cx="14" cy="32" r="5"/>
    <circle cx="19" cy="19" r="4.5"/>
  </g>
</svg>
`.trim(),
)}`;

export const SCHOOLOGY_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#002d5b"/>
  <circle cx="32" cy="32" r="22" fill="#0677ba"/>
  <text x="32" y="42" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="30" font-weight="900" fill="#ffffff" text-anchor="middle">S</text>
</svg>
`.trim(),
)}`;

export const CLEVER_ICON_SVG = `data:image/svg+xml,${encodeURIComponent(
  `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#1b51e5"/>
  <path d="M42 22 C39 17 33 16 28 17 C20 19 16 26 16 33 C16 41 21 47 29 47 C35 47 40 43 42 38 L36 36 C34 39 31 41 28 41 C23 41 21 37 21 32 C21 27 24 23 29 23 C32 23 35 25 36 28 Z" fill="#ffffff"/>
</svg>
`.trim(),
)}`;
