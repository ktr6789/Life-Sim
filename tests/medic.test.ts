import {it,expect} from "vitest"
import {start,act,actions,type Life} from "../src/life"
import {mixStories} from "../src/storyMix"
import {exportBackup,readBackup} from "../src/save"
const life=(seed=7): Life=>({...act(mixStories(start(seed,"Jo",18)),"food"),age:35,end:90,energy:85,cash:12000,choice:null})
function pick(s:Life,...keys:string[]){
 for(const key of keys){
 const next=act(s,"medic:"+key)
 expect(next!==s,key+" "+s.choice?.title).toBe(true)
 s=next
 }
 return s
}
const restore=async(s:Life)=>readBackup(new File([await exportBackup(s)],"life.json"))
it("opens at 18 and remembers a late applicant",async()=>{
 const s=life()
 expect(actions({...s,age:17})["medic:home"]).toBeUndefined()
 expect(actions(s)["medic:home"]).toBe("Medicine")
 const a=pick(s,"home","join:exam")
 expect(a.medic?.from).toBe(35)
 expect(await restore(a)).toEqual(a)
})
