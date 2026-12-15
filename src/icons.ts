// Original lightweight SVG placeholders. PNG overrides are discovered by Vite
// at startup/build time; absent files never cause network requests.
import pngs from 'virtual:icon-manifest';
const shapes = {
 'hobbies/music':'<path d="M9 18V5l10-2v13M9 8l10-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="16" cy="16" rx="3" ry="2"/>',
 'hobbies/reading':'<path d="M12 6c-3-3-7-3-10-2v14c3-1 7-1 10 2m0-14c3-3 7-3 10-2v14c-3-1-7-1-10 2m0-14v14"/>',
 'hobbies/games':'<path d="M7 8h10c3 0 5 3 5 7s-2 5-4 3l-2-2H8l-2 2c-2 2-4 1-4-3s2-7 5-7zM7 11v4m-2-2h4m7-1h.1m3 2h.1"/>',
 'hobbies/nature':'<path d="M12 21v-6m-4 6h8M12 2l-5 7h3l-5 6h14l-5-6h3z"/>',
 'hobbies/cooking':'<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 11h2m16 0h2M6 7h12M12 7V5m-4-3c-1 1-1 2 0 3m8-3c-1 1-1 2 0 3"/>',
 'hobbies/art':'<path d="M12 3a9 9 0 1 0 0 18h1c2 0 2-2 1-3s0-3 2-3h2c3 0 4-2 3-5-1-4-5-7-9-7zM7 11h.1M9 7h.1M14 6h.1M18 9h.1"/>',
 'hobbies/sport':'<circle cx="12" cy="12" r="9"/><path d="m12 7-3 3 1 4h4l1-4zm0 0V3m-3 7-4-1m5 5-2 5m6-5 2 5m-1-9 4-1"/>',
 'hobbies/cinema':'<path d="M3 9h18v11H3zM3 9l2-6 16 4-1 4M8 4l2 4m4-2 2 3"/>',
 'activities/rest':'<path d="M3 18V8m0 7h18v3M5 15v-5h6a3 3 0 0 1 3 3v2m0-4h3a4 4 0 0 1 4 4"/>',
 'activities/personal':'<path d="M4 20h16M6 17l2-5 8-8 3 3-8 8zM14 6l3 3M6 17l5-2"/>',
 'activities/communication':'<path d="M3 5h18v12H8l-5 4zM7 9h10M7 13h7"/>',
 'activities/outside':'<path d="M4 21h16M6 21V4h10v17M12 12h.1M16 8h4m-2-2 2 2-2 2"/>',
 'navigation/home':'<path d="m3 11 9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
 'navigation/friends':'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2zm13-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
 'navigation/memories':'<path d="M4 3h16v18H4zM8 3v18m3-12h6m-6 4h6"/>',
 'interface/settings':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
 'interface/back':'<path d="m14 6-6 6 6 6M8 12h12"/>',
 'interface/next':'<path d="m10 6 6 6-6 6M4 12h12"/>',
 'interface/download':'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
 'interface/upload':'<path d="M12 17V5m-4 4 4-4 4 4M4 18v3h16v-3"/>',
 'interface/window':'<path d="M4 3h16v18H4zM12 3v18M4 12h16"/>'
} as const;
export type IconName = keyof typeof shapes;
export function fallbackIcon(name: IconName): string {
 return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}
export function icon(name: IconName): string {
 const path = `${name}.png`;
 return pngs.includes(path) ? `<img class="icon icon--pixel" src="${import.meta.env.BASE_URL}assets/icons/${path}" alt="" data-icon="${name}">` : fallbackIcon(name);
}
export function iconFallbackFromName(name: string): string {
 return name in shapes ? fallbackIcon(name as IconName) : '';
}
