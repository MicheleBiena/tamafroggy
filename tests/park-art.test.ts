import { describe, expect, it } from 'vitest';
import { assets, availableMaxStage, maxOverlay, maxStage } from '../src/assets';

describe('park art',()=>{
 it('uses the existing virtual-day thresholds without requiring discovery or naming for the first stage',()=>{
  expect(maxStage(null)).toBe(1);
  const plant={discoveredDay:2,named:false,flowerSeen:false};
  for(const [day,stage] of [[2,1],[4,1],[5,2],[8,2],[9,3]] as const) {
   const state={day,plant};
   expect(maxStage(state)).toBe(stage);
   expect(maxOverlay(state)).toContain(`/props/max_stage_${stage}.png`);
  }
 });
 it('falls back to the nearest earlier available overlay',()=>{
  expect(availableMaxStage(3,true,false)).toBe(2);
  expect(availableMaxStage(3,false,false)).toBe(1);
  expect(availableMaxStage(2,false,true)).toBe(1);
  expect(availableMaxStage(3,true,true)).toBe(3);
 });
 it('keeps sprite canvases inside the scene and separated for up to four NPCs',()=>{
  const layout=assets.sceneLayouts.park!;
  for(let count=0;count<=4;count++) {
   const points=[layout.frog.anchorsByNpcCount![count]!,...layout.npc!.anchorsByNpcCount![count]!];
   expect(points).toHaveLength(count+1);
   const boxes=points.map(([x,y])=>({left:x-10,right:x+10,top:y-100*32/144,bottom:y}));
   for(const [i,a] of boxes.entries()) {
    expect(a.left).toBeGreaterThanOrEqual(0);expect(a.right).toBeLessThanOrEqual(100);
    expect(a.top).toBeGreaterThanOrEqual(0);expect(a.bottom).toBeLessThanOrEqual(100);
    for(const b of boxes.slice(i+1)) expect(a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top).toBe(true);
   }
  }
 });
});
