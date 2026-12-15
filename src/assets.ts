import type { Emotion } from './types';

// Paths are relative to Vite's base so static subdirectory hosting works.
const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
export const assets = {
 logo:asset('branding/logo-full.svg'),
 scenes: {home:asset('locations/home.svg'),park:asset('locations/park.svg'),cafe:asset('locations/cafe.svg'),square:asset('locations/square.svg')},
 characters: {frog:asset('characters/frog.png'),pip:asset('characters/pip.png'),nocciola:asset('characters/nocciola.png'),luna:asset('characters/luna.png'),pepe:asset('characters/pepe.png')},
 frogExpressions: {neutral:asset('characters/frog.png'),happy:asset('characters/frog_happy.png'),tired:asset('characters/frog_tired.png'),worried:asset('characters/frog_worried.png'),sad:asset('characters/frog_sad.png'),relaxed:asset('characters/frog_relaxed.png'),sleeping:asset('characters/frog_sleeping.png')} satisfies Record<Emotion | 'sleeping',string>,
 positions: {home:{pet:[43,67],npc:[66,65]},park:{pet:[40,62],npc:[65,60]},cafe:{pet:[35,62],npc:[65,60]},square:{pet:[39,60],npc:[65,59]}}
} as const;
