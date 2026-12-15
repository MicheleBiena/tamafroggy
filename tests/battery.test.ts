import { describe, expect, it } from 'vitest';
import { battery, batteryLabel, batteryLevel } from '../src/battery';

describe('shared social battery',()=>{
 it('renders each onboarding level cumulatively and gives the HUD the same segments',()=>{
  for(const [value, label, count] of [[0,'Scarica',0],[20,'Molto bassa',1],[40,'Bassa',2],[60,'Media',3],[80,'Buona',4],[100,'Piena',5]] as const){
   expect(batteryLabel(value)).toBe(label);
   expect(batteryLevel(value)).toBe(count);
   expect((battery(value,true).match(/battery__segment filled/g)??[]).length).toBe(count);
   expect((battery(value).match(/battery__segment filled/g)??[]).length).toBe(count);
  }
 });
 it('represents non-step values and bounds consistently',()=>{
  expect(batteryLevel(1)).toBe(1);
  expect(batteryLevel(73)).toBe(4);
  expect(batteryLevel(-3)).toBe(0);
  expect(batteryLevel(120)).toBe(5);
 });
});
