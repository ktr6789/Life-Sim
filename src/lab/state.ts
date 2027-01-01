import type {Life} from "../life";
import {inside} from "../crime";
import {elsewhere} from "../land/state";
import {atSea} from "../sea/state";
import {offWorld} from "../orbit/state";
import {retirementAge} from "../retirementWork";
import {yearRoll} from "../storyMix";

export const fields={
 sea:["Deep sea","Do bell eels sing to the moon?","Bell eels keep lunar time in total darkness.","Kit","Orla","Bo","Tess"],
 bones:["Old bones","Did the Salt Hill people carry their dead home?","Every jaw at Salt Hill came back from the coast.","Anu","Hal","Dot","Lev"],
 sleep:["Sleep","Can two sleepers share a dream?","Pairs drew the same impossible staircase.","Sol","Jude","Lin","Asha"],
 seeds:["Seeds","Do widow peas remember a fire?","The grandchildren of burnt vines waited for smoke.","Ada","Otis","Meg","Pip"],
 weather:["Weather","Does a city make its own Sunday rain?","The rain moved when the factories changed weekends.","Len","Ivy","Gus","Bea"]
} as const;
export type Field=keyof typeof fields;
export const routes={
 phd:["Start a doctorate",30,15,20,2000],
 wash:["Wash glassware",20,0,40,0],
 shed:["Write to a professor from your shed",12,8,10,0],
 firm:["Join a company lab",65,5,15,0],
 fake:["Invent a degree",40,10,20,0]
} as const;
export const endings={
 prize:"The North Medal came in a box too big for the mantelpiece.",
 last:"Years after the funeral, a second lab proved the paper right.",
 laughed:"The room that laughed at the first talk stood for the second.",
 right:"Three labs agreed. The little question finally had an answer.",
 wrong:"A better study proved the paper wrong. The correction still gets cited.",
 rival:"A rival got there first and sent a very good bottle of wine.",
 closed:"The lab closed. For years the post still came.",
 fraud:"The journal withdrew the paper. Six other teams had to start again.",
 fake:"The university checked the degree. The lab keys went back by courier.",
 teacher:"The students kept the lab going under a new name.",
 quiet:"The notebooks went to the town archive, question still open.",
 buried:"A company locked the answer away in a drawer.",
 whistle:"The lab lost its sponsor. The inquiry kept the originals.",
 harm:"The paper became a way to turn people down for insurance."
};
export type Lab={
 field:Field; route:keyof typeof routes; from:number; funds:number; evidence:number; team:number;
 last?:number; told?:number; due?:number; end?:keyof typeof endings;
 seen:Record<string,0|1>; dirty:boolean; sealed:boolean; bold:boolean; lessons:number;
};
export const roll=(s:Life,key:string)=>yearRoll(s,"lab:"+key)*100;
export const here=(s:Life)=>s.age>=18&&s.age<s.end&&!inside(s)&&!atSea(s)&&!offWorld(s)&&!elsewhere(s);
export const canLab=(s:Life)=>here(s)&&(!!s.lab||s.age<retirementAge);
export const note=(s:Life,text:string)=>s.log.push({age:s.age,text});
export function finish(s:Life,end:NonNullable<Lab["end"]>){
 const m=s.lab!;
 m.end=end;
 note(s,endings[end]);
}
export const odds=(m:Lab)=>Math.min(95,m.evidence+Math.floor(m.team/5));
function verdict(s:Life,m:Lab):NonNullable<Lab["end"]>{
 if(m.dirty)return "fraud";
 if(m.sealed)return "buried";
 if(roll({...s,age:m.due!},"check")>=odds(m))return "wrong";
 if(m.due!>=s.end)return "last";
 if(m.seen.insurer===0)return "harm";
 if(m.bold)return "laughed";
 if(m.evidence>=80&&m.team>=60&&m.seen.credit!==0)return "prize";
 return "right";
}
export const stop=(m:Lab)=>m.lessons>=4&&m.team>=50?"teacher":"quiet";
export function labYear(s:Life){
 const m=s.lab;
 if(!m||m.end)return;
 if(m.due){
 if(s.age>=m.due)finish(s,verdict(s,m));
 return;
 }
 if(s.age>=retirementAge)return finish(s,stop(m));
 if(!here(s))return;
 if(m.route==="fake"&&roll(s,"audit")<8)return finish(s,"fake");
 if(s.age-m.from>=12&&roll(s,"scoop")<5)return finish(s,"rival");
 if(m.funds<3){m.funds=0;return finish(s,"closed")}
 m.funds-=3;
 if(m.funds<6)note(s,"The lab has less than two years of rent left.");
}
export function labNotice(s:Life){
 const m=s.lab;
 if(!m)return null;
 const end=m.end??(s.age>=s.end?(m.due?verdict(s,m):stop(m)):undefined);
 return end?endings[end]:fields[m.field][1];
}
export function labStories(s:Life){
 const m=s.lab;
 if(!m)return [];
 const [,question,result,,rival,tech,student]=fields[m.field];
 const lines=[`At ${m.from} you asked one question. ${question}`];
 if(m.due)lines.push("Your claim was simple. "+result);
 if(m.seen.student!==undefined)lines.push(m.seen.student?`${student} took the next job out of town.`:`${student} got first billing.`);
 if(m.seen.credit===1)lines.push(`${tech} kept the dated copy that proved it was yours.`);
 if(m.end==="rival")lines.push(`${rival} got the front page.`);
 const notice=labNotice(s);
 if(notice!==question)lines.push(notice!);
 return lines;
}
