import { describe, expect, it } from 'vitest';
import { assets } from '../src/assets';

describe('final cafe and square layouts',()=>{
 for(const place of ['cafe','square'] as const) it(`${place} fits the frog and up to four NPCs`,()=>{
  const layout=assets.sceneLayouts[place]!;
  for(let count=0;count<=4;count++) {
   const points=[layout.frog.anchorsByNpcCount![count]!,...layout.npc!.anchorsByNpcCount![count]!];
   expect(points).toHaveLength(count+1);
   const boxes=points.map(([x,y])=>({left:x-10,right:x+10,top:y-100*32/144,bottom:y}));
   for(const [i,a] of boxes.entries()) {
    expect(a.left).toBeGreaterThanOrEqual(0);expect(a.right).toBeLessThanOrEqual(100);
    expect(a.top).toBeGreaterThanOrEqual(0);expect(a.bottom).toBeLessThanOrEqual(100);
    for(const b of boxes.slice(i+1)) expect(a.right<=b.left || b.right<=a.left || a.bottom<=b.top+0.0001 || b.bottom<=a.top+0.0001).toBe(true);
   }
  }
 });
});
