import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import { existsSync, readdirSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';

// Discover only files that exist, so the browser never probes absent PNGs.
function iconManifest() {
 const id='virtual:icon-manifest';
 const resolvedId=`\0${id}`;
 const root=resolve(process.cwd(),'public/assets/icons');
 function list(directory) {
  if(!existsSync(directory)) return [];
  return readdirSync(directory,{withFileTypes:true}).flatMap(entry=>{
   const path=resolve(directory,entry.name);
   return entry.isDirectory() ? list(path) : entry.isFile() && entry.name.endsWith('.png') ? [relative(root,path).split(sep).join('/')] : [];
  });
 }
 return {name:'icon-manifest',resolveId(source){if(source===id)return resolvedId;},load(source){if(source===resolvedId)return `export default ${JSON.stringify(list(root))}`;}};
}
const protectedDirectory = ['**/laboratorio_sprite_non_entrare', '**/laboratorio_sprite_non_entrare/**'];
export default defineConfig({
 base:process.env.TAMAFROGGY_BASE || './',
 define:{
  __MAX_STAGE_2_AVAILABLE__:JSON.stringify(existsSync(resolve('public/assets/props/max_stage_2.png'))),
  __MAX_STAGE_3_AVAILABLE__:JSON.stringify(existsSync(resolve('public/assets/props/max_stage_3.png'))),
 },
 plugins:[iconManifest()],
 server:{watch:{ignored:protectedDirectory}},
 test:{exclude:[...configDefaults.exclude,...protectedDirectory]}
});
