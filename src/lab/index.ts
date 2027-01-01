import type {Choice,Life} from "../life";
import {clamp,money} from "../relationships/shared";
import {answer,available,scene} from "./events";
import {canLab,fields,finish,labNotice,note,odds,roll,routes,stop,type Field,type Lab} from "./state";

const cost=15;
function entry(s:Life,f:Field):Choice{
 const options:Record<string,string>={};
 for(const [key,[name,funds,evidence,team,price]] of Object.entries(routes)){
 if(price>s.cash||s.energy<cost)continue;
 const risk=key==="fake"?" · 8% yearly audit":key==="firm"?" · silence clause":"";
 options[`lab:join:${key}:${f}`]=`${name}${risk} · funds ${funds} · evidence ${evidence} · team ${team}${price?" · "+money(price):""} · 15 energy`;
 }
 options["lab:back"]="Back";
 return {title:fields[f][0],text:fields[f][1]+" "+(s.energy<cost?"Come back with 15 energy.":"One project for life. Rent takes 3 funds a year. Publish at 40 evidence. A strong team helps your work stand up. Checks take 5 to 35 years. Research stops at 65."),options};
}
type Job=[string,number,()=>void];
function jobs(s:Life,m:Lab){
 const list:Record<string,Job>={};
 if(m.end||m.due)return list;
 if(m.last!==s.age){
 const boost=m.route==="phd"?14:10;
 const grant=Math.min(95,50+Math.floor(m.team/2));
 if(m.funds>=4)list.care=[`Careful experiment · funds -4 · evidence +${boost}`,20,()=>{
 m.funds-=4;m.evidence=clamp(m.evidence+boost);note(s,"Two sets of readings agreed down to the smudge.")}];
 if(m.funds>=2)list.wild=["Wild idea · funds -2 · 45% evidence +24, otherwise -4",15,()=>{
 const hit=roll(s,"idea")<45;
 m.bold=true;m.funds-=2;m.evidence=clamp(m.evidence+(hit?24:-4));
 note(s,hit?"They laughed at your talk. The odd result came back twice.":"The audience laughed. You found the mistake on the bus.")}];
 list.grant=[`Write a grant · ${grant}% funds +28`,12,()=>{
 const won=roll(s,"grant")<grant;if(won)m.funds=clamp(m.funds+28);
 note(s,won?"The grant arrived before the rejection from last year’s round.":"The panel praised your margins and sent no money.")}];
 list.teach=["Teach · team +12 · earn $600",15,()=>{
 m.lessons++;m.team=clamp(m.team+12);s.cash+=600;note(s,"You taught a class to spot a bad graph. They spotted yours.")}];
 list.tidy=["Tidy the numbers · fake data · evidence +25",8,()=>{
 m.evidence=clamp(m.evidence+25);m.dirty=true;note(s,"You made up the last column. Another team asked for a copy.")}];
 if(!m.sealed)list.deal=["Sign a silence clause · funds +40",0,()=>{
 m.sealed=true;m.funds=clamp(m.funds+40);note(s,"The company bought the right to bury the answer.")}];
 if(m.funds<20&&s.cash>=500)list.pay=["Pay the rent yourself · funds +12 · $500",0,()=>{s.cash-=500;m.funds+=12;note(s,"Your name appeared on the list of private donors.")}];
 if(m.evidence>=40)list.publish=[`Publish · ${m.dirty?"retraction certain":m.sealed?"company keeps results":odds(m)+"% confirmed"} · checks in 5 to 35 years`,10,()=>{
 m.due=s.age+5+Math.floor(roll(s,"delay")*31/100);
 note(s,fields[m.field][2]+" That was your claim. Another lab agreed to check it.")}];
 }
 if(m.sealed||m.seen.trial===1)list.tell=["Blow the whistle · leave the lab",0,()=>finish(s,"whistle")];
 list.stop=["Leave research for good",0,()=>finish(s,stop(m))];
 return list;
}
export function labPlan(s:Life):Choice{
 const m=s.lab;
 const options:Record<string,string>={};
 let text="Pick one question. You can keep your day job.";
 if(!m){
 for(const [k,[name,q]] of Object.entries(fields))options["lab:field:"+k]=name+" · "+q;
 }else if(m.end)text=labNotice(s)!;
 else if(m.due)text=fields[m.field][2]+" Another lab is checking your claim.";
 else{
 const [,q,,boss,rival,tech,student]=fields[m.field];
 const next=m.last===s.age?"More work next year.":m.funds<6?"Rent costs 3 funds each year. Miss it and the lab closes.":m.evidence<40?"Publish at 40 evidence.":"Your paper is ready.";
 text=`${q} Funds ${m.funds} · evidence ${m.evidence} · team ${m.team}. ${next}`;
 if(m.last===undefined)text+=` ${boss} supervises. ${tech} runs the bench. ${student} studies with you. ${rival} wants the same answer.`;
 if(m.route==="fake")text+=" Each year a check can end your career (8%).";
 if(s.age-m.from>=11)text+=` ${rival} has a 5% chance each year of publishing first.`;
 for(const [key,[label,n]] of Object.entries(jobs(s,m)))if(n<=s.energy)options["lab:"+key]=label+(n?" · "+n+" energy":"");
 }
 options["lab:close"]="Back";
 return {title:"Science",text,options};
}
export function labAction(s:Life,id:string){
 if(!canLab(s))return false;
 const [,key,arg,f]=id.split(":");
 if(key==="event"){
 const m=s.lab;
 if(!m||m.told===s.age||Object.hasOwn(m.seen,arg)||!Object.hasOwn(available(m),arg)||!Object.hasOwn(scene(m,arg).options,id))return false;
 }else if(key==="join"){
 if(s.lab||!Object.hasOwn(fields,f)||!Object.hasOwn(entry(s,f as Field).options,id))return false;
 }else if(key==="back"){if(s.lab)return false}
 else if(!Object.hasOwn(labPlan(s).options,id))return false;
 if(key==="close")return true;
 if(key==="back")s.choice=labPlan(s);
 else if(key==="field")s.choice=entry(s,arg as Field);
 else if(key==="join"){
 const route=arg as Lab["route"];
 const [,funds,evidence,team,price]=routes[route];
 s.cash-=price;s.energy-=cost;
 s.lab={route,field:f as Field,from:s.age,funds,evidence,team,dirty:false,sealed:route==="firm",bold:false,lessons:0,seen:{}};
 note(s,routes[route][0]+". "+fields[s.lab.field][1]);
 }else if(key==="event")answer(s,arg,f==="0"?0:1);
 else{
 const m=s.lab!;
 const job=jobs(s,m)[key];
 if(!job||job[1]>s.energy)return false;
 s.energy-=job[1];job[2]();m.last=s.age;
 }
 return true;
}
