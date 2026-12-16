import type { Emotion, GameState } from './types';

declare const __MAX_STAGE_2_AVAILABLE__: boolean;
declare const __MAX_STAGE_3_AVAILABLE__: boolean;

// Paths are relative to Vite's base so static subdirectory hosting works.
const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
type Place = 'home' | 'park' | 'cafe' | 'square';
type SceneLayout = {
 aspectRatio: string;
 frog: { anchor: readonly [number, number]; anchorsByNpcCount?: readonly (readonly [number, number])[]; width: number };
 npc?: { anchors: readonly (readonly [number, number])[]; anchorsByNpcCount?: readonly (readonly (readonly [number, number])[])[]; width: number };
 hotspots: readonly { menu: string; label: string; rect: readonly [number, number, number, number] }[];
};
export const assets = {
 logo:asset('branding/logo-full.svg'),
 menuBackground:asset('backgrounds/menu_background.png'),
 scenes: {home:asset('backgrounds/home.png'),park:asset('backgrounds/park.png'),cafe:asset('backgrounds/cafe.png'),square:asset('backgrounds/square.png')},
 squareParty:asset('backgrounds/square_party.png'),
 sceneLayouts: {
  home:{aspectRatio:'160 / 144',frog:{anchor:[51.25,72.9167],width:20},hotspots:[
   {menu:'rest',label:'Letto: riposati',rect:[2,32,24,45]},
   {menu:'personal',label:'Libreria: tempo per te',rect:[45,3,21,36]},
   {menu:'communication',label:'Telefono: messaggi',rect:[27,30,18,24]},
   {menu:'outside',label:'Porta: esci di casa',rect:[67,3,27,45]},
   {menu:'thought',label:'Finestra: guarda fuori',rect:[3,3,27,26]},
  ]},
  park:{aspectRatio:'160 / 144',frog:{anchor:[50,91.6667],anchorsByNpcCount:[[50,91.6667],[57.5,90.2778],[50,97.2222],[50,97.2222],[50,97.2222]],width:20},
   npc:{width:20,anchors:[[40,74.3056]],anchorsByNpcCount:[[],[[36.25,90.2778]],[[40,74.3056],[66.25,70.1389]],[[16.25,97.2222],[40,74.3056],[66.25,70.1389]],[[16.25,97.2222],[40,74.3056],[66.25,70.1389],[83.75,97.2222]]]},hotspots:[]},
  cafe:{aspectRatio:'160 / 144',frog:{anchor:[50,93.75],anchorsByNpcCount:[[50,93.75],[60,93.75],[50,99.3056],[50,99.3056],[50,99.3056]],width:20},
   npc:{width:20,anchors:[[40,93.75]],anchorsByNpcCount:[[],[[40,93.75]],[[40,77.0833],[60,77.0833]],[[40,77.0833],[60,77.0833],[30,99.3056]],[[40,77.0833],[60,77.0833],[30,99.3056],[70,99.3056]]]},hotspots:[]},
  square:{aspectRatio:'160 / 144',frog:{anchor:[50,93.75],anchorsByNpcCount:[[50,93.75],[60,93.75],[50,99.3056],[50,99.3056],[50,99.3056]],width:20},
   npc:{width:20,anchors:[[40,93.75]],anchorsByNpcCount:[[],[[40,93.75]],[[40,77.0833],[60,77.0833]],[[40,77.0833],[60,77.0833],[30,99.3056]],[[40,77.0833],[60,77.0833],[30,99.3056],[70,99.3056]]]},hotspots:[]},
 } as Partial<Record<Place, SceneLayout>>,
 characters: {frog:asset('characters/frog.png'),pip:asset('characters/pip.png'),nocciola:asset('characters/nocciola.png'),luna:asset('characters/luna.png'),pepe:asset('characters/pepe.png')},
 frogExpressions: {neutral:asset('characters/frog.png'),happy:asset('characters/frog_happy.png'),tired:asset('characters/frog_tired.png'),worried:asset('characters/frog_worried.png'),sad:asset('characters/frog_sad.png'),relaxed:asset('characters/frog_relaxed.png'),sleeping:asset('characters/frog_sleeping.png')} satisfies Record<Emotion | 'sleeping',string>,
 positions: {home:{pet:[43,67],npc:[66,65]},park:{pet:[40,62],npc:[65,60]},cafe:{pet:[35,62],npc:[65,60]},square:{pet:[39,60],npc:[65,59]}}
} as const;

export function maxStage(state: Pick<GameState, 'day' | 'plant'> | null): 1 | 2 | 3 {
 const age=state?.plant ? state.day-state.plant.discoveredDay : 0;
 return age>=7?3:age>=3?2:1;
}
export function maxOverlay(state: Pick<GameState, 'day' | 'plant'> | null): string {
 const stage=maxStage(state);
 const resolved=availableMaxStage(stage,__MAX_STAGE_2_AVAILABLE__,__MAX_STAGE_3_AVAILABLE__);
 return asset(`props/max_stage_${resolved}.png`);
}
export function availableMaxStage(stage: 1 | 2 | 3, stage2: boolean, stage3: boolean): 1 | 2 | 3 {
 return stage===3 && stage3?3:stage>=2 && stage2?2:1;
}
