import {it,expect} from "vitest";
import {act,start,type Life} from "../src/life";
import {mixStories} from "../src/storyMix";
import {readBackup,exportBackup} from "../src/save";
import {scenes} from "../src/spy/scenes";
import {present,spyBirthday} from "../src/spy/events";
const life=()=>{
let s=act(mixStories(start(81,"Jo",18)),"food");
for(const id of ["home","join:desk","close"])s=act(s,"spy:"+id);
return s;
};
const resume=async(s:Life)=>readBackup(new File([await exportBackup(s)],"life.json"));
function clean(text:string){
expect(text.trim()).toBeTruthy();
expect(text).not.toMatch(/undefined|NaN|null|  |^\s|\s$|^[,.’]|\b(?:says|asks) ,/);
}
it("can answer every scene and resume before and after each answer",async()=>{
expect(Object.keys(scenes).length).toBeGreaterThanOrEqual(45);
for(const [key,scene] of Object.entries(scenes)){
const s=life();s.cash=50000;s.energy=90;
s.choice=present(s,key);
clean(s.choice.title);clean(s.choice.text);
const ids=Object.keys(s.choice.options);
expect(ids.length,key).toBe(scene.answers.length);
expect(Object.keys(present({...s,cash:-100,energy:0},key).options).length,key).toBeGreaterThan(0);
for(const id of ids){
clean(s.choice.options[id]);
const before=await resume(s);
const next=act(before,id);expect(next,id).not.toBe(before);
expect(next.choice,id).toBeNull();clean(next.log.at(-1)!.text);
expect((await resume(next)).spy,id).toEqual(next.spy);
}
}
});
