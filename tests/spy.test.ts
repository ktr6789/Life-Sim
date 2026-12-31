import {expect,it} from "vitest";
import {act,actions,start,type Life} from "../src/life";
import {exportBackup,readBackup} from "../src/save";
import {mixStories} from "../src/storyMix";
const life=(seed=1):Life=>({...act(mixStories(start(seed,"Jo",18)),"food"),choice:null,energy:100,cash:50000});
const pick=(s:Life,...ids:string[])=>ids.reduce((prev,id)=>{
const next=act(prev,"spy:"+id);
expect(next,id).not.toBe(prev);
return next;
},s);
const resume=async(s:Life)=>readBackup(new File([await exportBackup(s)],"life.json"));
it("offers a posting from 18 and persists the file",async()=>{
expect(actions({...life(),age:17})["spy:home"]).toBeUndefined();
expect(actions(life())["spy:home"]).toBe("Spies and diplomats");
const s=pick(life(),"home","join:desk");
expect((await resume(s)).spy).toEqual(s.spy);
});
