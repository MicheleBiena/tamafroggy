import type { Emotion } from './types';

// Paths are relative to Vite's base so static subdirectory hosting works.
const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
type Place = 'home' | 'park' | 'cafe' | 'square';
type SceneLayout = {
 aspectRatio: string;
 frog: { anchor: readonly [number, number]; width: number };
 npc?: { anchors: readonly (readonly [number, number])[]; width: number };
 hotspots: readonly { menu: string; label: string; rect: readonly [number, number, number, number] }[];
};
export const assets = {
 logo:asset('branding/logo-full.svg'),
 scenes: {home:asset('backgrounds/home.png'),park:asset('locations/park.svg'),cafe:asset('locations/cafe.svg'),square:asset('locations/square.svg')},
 sceneLayouts: {
  home:{aspectRatio:'160 / 144',frog:{anchor:[51.25,72.9167],width:20},hotspots:[
   {menu:'rest',label:'Letto: riposati',rect:[2,32,24,45]},
   {menu:'personal',label:'Libreria: tempo per te',rect:[45,3,21,36]},
   {menu:'communication',label:'Telefono: messaggi',rect:[27,30,18,24]},
   {menu:'outside',label:'Porta: esci di casa',rect:[67,3,27,45]},
   {menu:'thought',label:'Finestra: guarda fuori',rect:[3,3,27,26]},
  ]},
 } as Partial<Record<Place, SceneLayout>>,
 characters: {frog:asset('characters/frog.png'),pip:asset('characters/pip.png'),nocciola:asset('characters/nocciola.png'),luna:asset('characters/luna.png'),pepe:asset('characters/pepe.png')},
 frogExpressions: {neutral:asset('characters/frog.png'),happy:asset('characters/frog_happy.png'),tired:asset('characters/frog_tired.png'),worried:asset('characters/frog_worried.png'),sad:asset('characters/frog_sad.png'),relaxed:asset('characters/frog_relaxed.png'),sleeping:asset('characters/frog_sleeping.png')} satisfies Record<Emotion | 'sleeping',string>,
 positions: {home:{pet:[43,67],npc:[66,65]},park:{pet:[40,62],npc:[65,60]},cafe:{pet:[35,62],npc:[65,60]},square:{pet:[39,60],npc:[65,59]}}
} as const;
