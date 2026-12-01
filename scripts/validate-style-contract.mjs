#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=p=>fs.readFile(path.join(root,p),"utf8");
const fail=m=>{console.error("[STYLE CONTRACT FAIL] "+m);process.exitCode=1};
const [st,vt,scene,lock,guide]=await Promise.all([read("config/visual-style.json"),read("config/video-defaults.json"),read("project-template/compositions/scene-01.html"),read("docs/DIPLOMATA_VISUAL_LOCK.md"),read("docs/STYLE_GUIDE.md")]);
let style,video;
try{style=JSON.parse(st)}catch(e){fail("visual-style.json: "+e.message)}
try{video=JSON.parse(vt)}catch(e){fail("video-defaults.json: "+e.message)}
if(style&&video){
 const required={"canvas.background":style.canvas?.background==="#040916","colors.cyan":style.colors?.cyan==="#46E1FF","colors.blue":style.colors?.blue==="#468CFF","colors.white":style.colors?.white==="#EEF4FF","colors.yellow":style.colors?.yellow==="#FFCE40","colors.red":style.colors?.red==="#FF4854","grid":style.canvas?.grid_step_px===60,"fps":style.motion?.fps===60,"width":video.width===1920,"height":video.height===1080,"video fps":video.fps===60};
 for(const [k,ok] of Object.entries(required))if(!ok)fail(k+" diverges from the visual contract");
}
for(const [name,text] of [["scene",scene],["visual lock",lock],["style guide",guide]])for(const token of ["#040916","#46E1FF","#FFCE40","#FF4854"])if(!text.includes(token))fail(name+" lacks "+token);
for(const token of ['data-width="1920"','data-height="1080"','data-fps="60"',"window.__timelines['scene-01']","gsap.timeline({paused:true})"])if(!scene.includes(token))fail("scene template lacks "+token);
if(process.exitCode)process.exit(process.exitCode);
console.log("Visual style contract OK: Diplomata palette, grid, 1920x1080 and 60 FPS aligned.");
