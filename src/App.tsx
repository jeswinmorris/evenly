import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Bell, Plus, Users, Wallet, User, Settings, Copy, Check, Trash2, ChevronRight, X, Share2, Mail, Delete, BarChart3, UtensilsCrossed, Car, Repeat, ReceiptText, ArrowLeftRight, Sun, Moon, BedDouble } from "lucide-react";
import satinTexture from "./assets/2.png";
import evenlyIcon from "./assets/1.png";
type Group = { id:string; name:string; purpose:string; members:string[]; cadence:string; hadShare:boolean; settled:boolean; code:string; daysOut:string; notes?:string; linkOpen?:boolean; notif?:boolean };
type Expense = { id:string; groupId:string; title:string; amount:number; payer:string; participants:string[]; dateLabel:string; split:string; category?:string };
type Settlement = { id:string; from:string; to:string; amount:number; note:string; dateLabel:string; groupId?:string };
const fmt = (n:number)=> new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const ME = "Jeswin";
function LogoMark({ size, theme }: { size: string; theme?: "dark"|"light" }) {
  return (
    <img src={evenlyIcon} alt="E mark" className={`${size} shrink-0 block object-contain`} />
  );
}
const ALL = ["Jeswin","Shaun","Karthi","Anu","Meera","Rohan","Priya","Vikram"];
async function apiCall(action:string, args:any){
  const res = await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,args})});
  const j = await res.json().catch(()=>({}));
  if(!res.ok || j.error) throw new Error(j.error || "Request failed");
  return j.data;
}
const DEMO_GROUPS: Group[] = [
  {id:"cricket", name:"Cricket squad", purpose:"Friends", members:["Jeswin","Shaun","Karthi","Anu"], cadence:"Every week", hadShare:true, settled:true, code:"CRICKET-24", daysOut:"3 days out", notes:"", linkOpen:true, notif:true},
  {id:"goa", name:"Goa Trip", purpose:"Trip", members:["Jeswin","Shaun","Karthi","Meera"], cadence:"Monthly", hadShare:true, settled:false, code:"GOA-24", daysOut:"5 days out", notes:"", linkOpen:true, notif:true},
  {id:"flat", name:"Flat 302", purpose:"Home", members:["Jeswin","Anu","Rohan"], cadence:"Monthly", hadShare:true, settled:false, code:"FLAT-302", daysOut:"2 days out", notes:"", linkOpen:true, notif:true},
  {id:"office", name:"Office Lunch", purpose:"Work", members:["Jeswin","Priya","Vikram","Anu","Shaun"], cadence:"Every 2 weeks", hadShare:true, settled:false, code:"OFFICE-24", daysOut:"1 day out", notes:"", linkOpen:true, notif:true},
];
const DEMO_EXPENSES: Expense[] = [
  {id:"e-goa-stay", groupId:"goa", title:"Stay", amount:6800, payer:"Jeswin", participants:["Jeswin","Shaun","Karthi","Meera"], dateLabel:"2 days ago · 10:00 AM", split:"Equal", category:"Stay"},
  {id:"e-flat-groceries", groupId:"flat", title:"Groceries", amount:2100, payer:"Anu", participants:["Jeswin","Anu","Rohan"], dateLabel:"2 days ago · 11:30 AM", split:"Custom", category:"Food"},
  {id:"e-office-lunch", groupId:"office", title:"Lunch", amount:1650, payer:"Priya", participants:["Jeswin","Priya","Vikram","Anu","Shaun"], dateLabel:"2 days ago · 1:00 PM", split:"Equal", category:"Food"},
  {id:"e-cricket-nets", groupId:"cricket", title:"Nets booking", amount:800, payer:"Jeswin", participants:["Jeswin","Shaun","Karthi","Anu"], dateLabel:"2 days ago · 4:00 PM", split:"Equal", category:"Other"},
  {id:"e-cricket-coffee", groupId:"cricket", title:"Coffee", amount:320, payer:"Karthi", participants:["Jeswin","Shaun","Karthi","Anu"], dateLabel:"2 days ago · 5:00 PM", split:"Equal", category:"Food"},
  {id:"e-flat-wifi", groupId:"flat", title:"WiFi", amount:999, payer:"Jeswin", participants:["Jeswin","Anu","Rohan"], dateLabel:"2 days ago · 6:00 PM", split:"Custom", category:"Other"},
  {id:"e-goa-food", groupId:"goa", title:"Food", amount:2400, payer:"Karthi", participants:["Jeswin","Shaun","Karthi","Meera"], dateLabel:"2 days ago · 7:00 PM", split:"Custom", category:"Food"},
  {id:"e-office-coffee", groupId:"office", title:"Coffee", amount:480, payer:"Vikram", participants:["Jeswin","Priya","Vikram","Anu","Shaun"], dateLabel:"Yesterday · 9:00 AM", split:"Equal", category:"Food"},
  {id:"e-cricket-water", groupId:"cricket", title:"Water", amount:120, payer:"Shaun", participants:["Jeswin","Shaun","Karthi","Anu"], dateLabel:"Yesterday · 10:00 AM", split:"Equal", category:"Other"},
  {id:"e-flat-gas", groupId:"flat", title:"Gas", amount:1150, payer:"Rohan", participants:["Jeswin","Anu","Rohan"], dateLabel:"Yesterday · 11:00 AM", split:"Equal", category:"Other"},
  {id:"e-goa-beach", groupId:"goa", title:"Beach shack", amount:1150, payer:"Meera", participants:["Jeswin","Shaun","Karthi","Meera"], dateLabel:"Yesterday · 1:00 PM", split:"Custom", category:"Food"},
  {id:"e-office-snacks", groupId:"office", title:"Snacks", amount:350, payer:"Shaun", participants:["Jeswin","Priya","Vikram","Anu","Shaun"], dateLabel:"Yesterday · 3:00 PM", split:"Equal", category:"Food"},
  {id:"e-cricket-snacks", groupId:"cricket", title:"Snacks", amount:240, payer:"Anu", participants:["Jeswin","Shaun","Karthi","Anu"], dateLabel:"Yesterday · 4:30 PM", split:"Equal", category:"Food"},
  {id:"e-flat-cleaning", groupId:"flat", title:"Cleaning", amount:600, payer:"Anu", participants:["Jeswin","Anu","Rohan"], dateLabel:"Yesterday · 5:00 PM", split:"Equal", category:"Other"},
  {id:"e-goa-cab", groupId:"goa", title:"Cab", amount:1800, payer:"Shaun", participants:["Jeswin","Shaun","Karthi","Meera"], dateLabel:"Yesterday · 6:15 PM", split:"Custom", category:"Transport"},
  {id:"e-goa-scooty", groupId:"goa", title:"Scooty", amount:900, payer:"Jeswin", participants:["Jeswin","Shaun","Karthi","Meera"], dateLabel:"Today · 9:00 AM", split:"Equal", category:"Transport"},
  {id:"e-office-team", groupId:"office", title:"Team lunch", amount:2800, payer:"Jeswin", participants:["Jeswin","Priya","Vikram","Anu","Shaun"], dateLabel:"Today · 12:30 PM", split:"Custom", category:"Food"},
  {id:"e-cricket-auto", groupId:"cricket", title:"Auto", amount:360, payer:"Jeswin", participants:["Jeswin","Shaun","Karthi","Anu"], dateLabel:"Today · 2:00 PM", split:"Equal", category:"Transport"},
  {id:"e-cricket-dinner", groupId:"cricket", title:"Dinner", amount:1240, payer:"Shaun", participants:["Jeswin","Shaun","Karthi","Anu"], dateLabel:"Today · 7:30 PM", split:"Custom", category:"Food"},
];
const DEMO_SETTLEMENTS: Settlement[] = [
  {id:"s-c1", from:"Jeswin", to:"Shaun", amount:50, note:"Match balls", dateLabel:"Yesterday", groupId:"cricket"},
  {id:"s-c2", from:"Karthi", to:"Jeswin", amount:210, note:"Nets booking", dateLabel:"Yesterday", groupId:"cricket"},
  {id:"s-c3", from:"Anu", to:"Jeswin", amount:230, note:"Snacks", dateLabel:"Yesterday", groupId:"cricket"},
  {id:"s-g1", from:"Shaun", to:"Jeswin", amount:1875, note:"Stay", dateLabel:"Yesterday", groupId:"goa"},
  {id:"s-g2", from:"Karthi", to:"Jeswin", amount:1525, note:"Stay", dateLabel:"Yesterday", groupId:"goa"},
  {id:"s-g3", from:"Meera", to:"Jeswin", amount:1717.5, note:"Stay", dateLabel:"Yesterday", groupId:"goa"},
  {id:"s-f1", from:"Jeswin", to:"Anu", amount:1267, note:"Groceries", dateLabel:"Yesterday", groupId:"flat"},
  {id:"s-f2", from:"Jeswin", to:"Rohan", amount:590, note:"Gas", dateLabel:"Yesterday", groupId:"flat"},
  {id:"s-o1", from:"Priya", to:"Jeswin", amount:80, note:"Lunch", dateLabel:"Yesterday", groupId:"office"},
  {id:"s-o2", from:"Vikram", to:"Jeswin", amount:334, note:"Coffee", dateLabel:"Yesterday", groupId:"office"},
  {id:"s-o3", from:"Anu", to:"Jeswin", amount:420, note:"Team lunch", dateLabel:"Yesterday", groupId:"office"},
  {id:"s-o4", from:"Shaun", to:"Jeswin", amount:490, note:"Team lunch", dateLabel:"Yesterday", groupId:"office"},
];
function groupAvatarClass(id:string){
  if(id==="cricket") return "from-[#8A8171] to-[#A99E8A]";
  if(id==="goa") return "from-[#A99E8A] to-[#8A8171]";
  if(id==="flat") return "from-[#C9BFA9] to-[#8A8171]";
  if(id==="office") return "from-[#8A8171] to-[#C9BFA9]";
  return "from-[#C9BFA9] to-[#A99E8A]";
}
function categoryFor(title:string, groupId?:string):string{
  const t = title.toLowerCase();
  if(t.includes("cab")||t.includes("auto")||t.includes("scooty")) return "Transport";
  if(t.includes("stay")||t.includes("hotel")) return "Stay";
  if(t.includes("dinner")||t.includes("lunch")||t.includes("food")||t.includes("snack")||t.includes("coffee")||t.includes("beach")||t.includes("groceries")||t.includes("breakfast")) return "Food";
  return "Other";
}
export default function App(){
  const [view,setView]=useState<"onboarding"|"login"|"home"|"create"|"detail"|"add"|"balances"|"settle"|"profile"|"analytics"|"groupSettings">("onboarding");
  const [onboardStep,setOnboardStep]=useState(0);
  const [user,setUser]=useState({name:"Jeswin", email:"demo@evenly.app"});
  const [groups,setGroups]=useState<Group[]>(DEMO_GROUPS);
  const [expenses,setExpenses]=useState<Expense[]>(DEMO_EXPENSES);
  const [settlements,setSettlements]=useState<Settlement[]>(DEMO_SETTLEMENTS);
  const [selectedGroup,setSelectedGroup]=useState("goa");
  const [detailTab,setDetailTab]=useState<"expenses"|"balances"|"members">("expenses");
  const [inviteOpen,setInviteOpen]=useState(false);
  const [showActions,setShowActions]=useState(false);
  const [inviteEmail,setInviteEmail]=useState("");
  const [pending,setPending]=useState<string[]>(["priya@example.com"]);
  const [linkOpen,setLinkOpen]=useState(true);
  const [copied,setCopied]=useState(false);
  const [toast,setToast]=useState("");
  const [theme,setTheme]=useState<"dark"|"light">("dark");
  const [themeRecordId,setThemeRecordId]=useState<string|null>(null);
  const [notif,setNotif]=useState(true);
  const [loginEmail,setLoginEmail]=useState("demo@evenly.app");
  const [loginPass,setLoginPass]=useState("demo1234");
  const [showSignup,setShowSignup]=useState(false);
  const [signup,setSignup]=useState({name:"",email:"",password:""});
  const [moreOpen,setMoreOpen]=useState(false);
  const linkRef=useRef<HTMLInputElement>(null);
  const [monthIdx,setMonthIdx]=useState(0);
  const [selectedBar,setSelectedBar]=useState(3);
  const [expandedUsage,setExpandedUsage]=useState<string|null>(null);
  const months = ["Sep 2026","Aug 2026","Jul 2026"];
  const bars = [
    {label:"1–7", value:4800, grad:"from-[#D8D0C0] to-[#C9BFA9]"},
    {label:"8–14", value:6200, grad:"from-[#C9BFA9] to-[#C9A86A]"},
    {label:"15–21", value:5400, grad:"from-[#C9A86A] to-[#B8935A]"},
    {label:"22–28", value:6800, grad:"from-[#B8935A] to-[#A67C3D]"},
    {label:"29–31", value:5394, grad:"from-[#A67C3D] to-[#8A6F3A]"},
  ];
  const usage = [
    {id:"food", label:"Food & Dining", amount:12009, pct:42, icon:<UtensilsCrossed size={18}/>, detail:"Mostly weekend dinners with the group.", color:"#B8935A", bg:"glass-soft", text:"text-[#B8935A]", grad:"from-[#B8935A] to-[#A67C3D]"},
    {id:"transport", label:"Transport", amount:6863, pct:24, icon:<Car size={18}/>, detail:"Cabs and fuel split across trips.", color:"#8A8171", bg:"glass-soft", text:"text-[#8A8171]", grad:"from-[#A99E8A] to-[#8A8171]"},
    {id:"stay", label:"Stay", amount:6291, pct:22, icon:<BedDouble size={18}/>, detail:"Stays split across trips.", color:"#A67C3D", bg:"glass-soft", text:"text-[#A67C3D]", grad:"from-[#C9A86A] to-[#A67C3D]"},
    {id:"other", label:"Other", amount:3431, pct:12, icon:<ReceiptText size={18}/>, detail:"Household and other shared costs.", color:"#7A8B6F", bg:"glass-soft", text:"text-[#7A8B6F]", grad:"from-[#7A8B6F] to-[#6E675D]"},
  ];
  const [gName,setGName]=useState("");
  const [purpose,setPurpose]=useState("Trip");
  const [gMembers,setGMembers]=useState<string[]>([""]);
  const [cadence,setCadence]=useState("Every week");
  const [hadShare,setHadShare]=useState(true);
  const [exTitle,setExTitle]=useState("");
  const [exAmount,setExAmount]=useState("");
  const [exPayer,setExPayer]=useState("Jeswin");
  const [exSplit,setExSplit]=useState<"Equal"|"Custom">("Equal");
  const [exHadShare,setExHadShare]=useState(true);
  const [exCustom,setExCustom]=useState<Record<string,string>>({});
  const [exDate,setExDate]=useState("Today");
  const [exGroup,setExGroup]=useState("goa");
  const [setFrom,setSetFrom]=useState("Jeswin");
  const [setTo,setSetTo]=useState("Shaun");
  const [setAmount,setSetAmount]=useState("420");
  const [setNote,setSetNote]=useState("Dinner");
  const [settleSuccess,setSettleSuccess]=useState<number|null>(null);
  const [nudgesSent,setNudgesSent]=useState(2);
  const [nudged,setNudged]=useState<Record<string,boolean>>({});
  const NUDGE_PEOPLE=[
    {name:"Anu", amount:720, group:"Flat 302", detail:"Groceries + Cleaning", overdue:"2d overdue"},
    {name:"Rohan", amount:520, group:"Flat 302", detail:"WiFi + Gas", overdue:"5d overdue"},
    {name:"Priya", amount:420, group:"Office Lunch", detail:"Team lunch", overdue:"1d overdue"},
  ];
  const handleNudge=(name:string)=>{
    if(nudged[name]) return;
    setNudged(prev=>({...prev,[name]:true}));
    setNudgesSent(c=>c+1);
    showToast(`Nudged ${name} — reminder sent`);
    setTimeout(()=>setNudged(prev=>({...prev,[name]:false})),3000);
  };
  const handleNudgeAll=()=>{
    const pending=NUDGE_PEOPLE.filter(p=>!nudged[p.name]);
    if(!pending.length) return;
    setNudged(prev=>{const next={...prev}; pending.forEach(p=>{next[p.name]=true}); return next;});
    setNudgesSent(c=>c+pending.length);
    showToast(`Nudged ${pending.length} people`);
    setTimeout(()=>setNudged(prev=>{const next={...prev}; pending.forEach(p=>{next[p.name]=false}); return next;}),3000);
  };
  const [gsName,setGsName]=useState("");
  const [gsPurpose,setGsPurpose]=useState("Trip");
  const [gsCadence,setGsCadence]=useState("Every week");
  const [gsNotes,setGsNotes]=useState("");
  const [gsHadShare,setGsHadShare]=useState(true);
  const [gsLinkOpen,setGsLinkOpen]=useState(true);
  const [gsNotif,setGsNotif]=useState(true);
  const [gsNewMember,setGsNewMember]=useState("");
  const [groupPending,setGroupPending]=useState<Record<string,string[]>>({});
  const [confirmAction,setConfirmAction]=useState<"leave"|"delete"|null>(null);
  const [editingExpense,setEditingExpense]=useState<Expense|null>(null);
  const [editTitle,setEditTitle]=useState("");
  const [editAmount,setEditAmount]=useState("");
  const [editPayer,setEditPayer]=useState("Jeswin");
  const [editSplit,setEditSplit]=useState<"Equal"|"Custom">("Equal");
  useEffect(()=>{ if(!toast) return; const t=setTimeout(()=>setToast(""),2400); return ()=>clearTimeout(t); },[toast]);
  useEffect(()=>{
    if(view!=="onboarding" || onboardStep!==0) return;
    const t=setTimeout(()=>setOnboardStep(1),1400);
    return ()=>clearTimeout(t);
  },[view,onboardStep]);
  useEffect(()=>{
    (async()=>{
      try{
        const g = await apiCall("records.list",{collection:"evenly_groups"});
        const e = await apiCall("records.list",{collection:"evenly_expenses"});
        if(g?.records?.length) setGroups(g.records.map((r:any)=>r.value));
        if(e?.records?.length) setExpenses(e.records.map((r:any)=>r.value));
      }catch{}
      try{
        const s = await apiCall("records.list",{collection:"evenly_settings"});
        const found = s?.records?.find((r:any)=>r?.value?.key==="theme" || r?.value?.theme);
        if(found){
          if(found.value.theme==="light" || found.value.theme==="dark") setTheme(found.value.theme);
          setThemeRecordId(found.id);
        }
      }catch{}
    })();
  },[]);
  const showToast=(m:string)=>setToast(m);
  const saveTheme=async(next:"dark"|"light")=>{
    try{
      if(themeRecordId){
        await apiCall("records.replace",{collection:"evenly_settings", id: themeRecordId, value:{key:"theme", theme:next}});
      } else {
        const created = await apiCall("records.create",{collection:"evenly_settings", value:{key:"theme", theme:next}, idempotency_key:`evenly-theme-${next}`});
        if(created?.id) setThemeRecordId(created.id);
      }
    }catch{}
  };
  const toggleTheme=()=>{ const next = theme==="dark" ? "light" : "dark"; setTheme(next); saveTheme(next); };
  const group = groups.find(g=>g.id===selectedGroup) || groups[0];
  const groupExpenses = expenses.filter(e=>e.groupId===selectedGroup);
  const allPeople = useMemo(()=>{
    const s = new Set<string>(ALL);
    groups.forEach(g=>g.members.forEach(m=>s.add(m)));
    expenses.forEach(e=>{ e.participants.forEach(p=>s.add(p)); s.add(e.payer); });
    settlements.forEach(x=>{ s.add(x.from); s.add(x.to); });
    return Array.from(s);
  },[groups,expenses,settlements]);
  function pairwise(groupId?:string){
    const people = Array.from(new Set([...ALL, ...groups.flatMap(g=>g.members), ...expenses.flatMap(e=>[...e.participants, e.payer]), ...settlements.flatMap(s=>[s.from,s.to])]));
    const owes:Record<string,Record<string,number>>={};
    people.forEach(a=>{owes[a]={}; people.forEach(b=>owes[a][b]=0)});
    const list = groupId? expenses.filter(e=>e.groupId===groupId): expenses.filter(e=>{const g=groups.find(x=>x.id===e.groupId); return g && !g.settled});
    list.forEach(e=>{
      const g=groups.find(x=>x.id===e.groupId); const parts=e.participants.length?e.participants:(g?.members||ALL);
      const share=e.amount/parts.length;
      parts.forEach(p=>{ if(p!==e.payer && owes[p] && owes[p][e.payer]!==undefined) owes[p][e.payer]+=share; });
    });
    let sList: Settlement[];
    if(groupId){
      const g=groups.find(x=>x.id===groupId);
      sList = settlements.filter(s=>{
        if(s.groupId) return s.groupId===groupId;
        return g?.members.includes(s.from) && g?.members.includes(s.to);
      });
    } else {
      sList = settlements.filter(s=>{
        if(s.groupId){
          const g=groups.find(x=>x.id===s.groupId);
          return g && !g.settled;
        }
        return true;
      });
    }
    sList.forEach(s=>{ if(owes[s.from] && owes[s.from][s.to]!==undefined) owes[s.from][s.to]=Math.max(0, owes[s.from][s.to]-s.amount); });
    return owes;
  }
  const owesAll = useMemo(()=>pairwise(),[expenses,settlements,groups]);
  const owedToMe = allPeople.reduce((sum,p)=>sum+Math.max(0, (owesAll[p]?.[ME]||0)-(owesAll[ME]?.[p]||0)),0);
  const iOwe = allPeople.reduce((sum,p)=>sum+Math.max(0, (owesAll[ME]?.[p]||0)-(owesAll[p]?.[ME]||0)),0);
  const netTotal = owedToMe - iOwe;
  const recent = [...expenses].slice(-6).reverse();
  const goDetail=(id:string)=>{ setSelectedGroup(id); setDetailTab("expenses"); setView("detail"); };
  const openSettle=(person:string)=>{
    const net = (owesAll[ME]?.[person]||0)-(owesAll[person]?.[ME]||0);
    if(net>0){ setSetFrom(ME); setSetTo(person); setSetAmount(String(Math.round(net))); }
    else { setSetFrom(person); setSetTo(ME); setSetAmount(String(Math.round(Math.abs(net)||420))); }
    setSettleSuccess(null); setSetNote("Settling up"); setView("settle");
  };
  const copyLink=()=>{
    if(linkRef.current){ linkRef.current.select(); try{document.execCommand("copy")}catch{} }
    setCopied(true); showToast("Copied!"); setTimeout(()=>setCopied(false),1800);
  };
  const createGroup=async()=>{
    if(!gName.trim()){ showToast("Add a group name first"); return; }
    const members=[ME, ...gMembers.map(s=>s.trim()).filter(Boolean)].slice(0,6);
    const ng:Group={id:"g"+Date.now(), name:gName.trim(), purpose, members, cadence, hadShare, settled:false, code:(gName.trim().slice(0,4).toUpperCase().replace(/[^A-Z]/g,"")||"GRP")+"-"+Math.floor(10+Math.random()*89), daysOut:"Just created", notes:"", linkOpen:true, notif:true};
    try{ await apiCall("records.create",{collection:"evenly_groups", value:ng, idempotency_key:"group-"+ng.id}); }catch{}
    setGroups([ng,...groups]); setSelectedGroup(ng.id); setDetailTab("expenses"); setView("detail"); setInviteOpen(true); setGName(""); setGMembers([""]); showToast("Group created");
  };
  const addExpense=async()=>{
    const amt=parseFloat(exAmount);
    if(!exTitle.trim()){ showToast("Add an expense title"); return; }
    if(!amt || amt<=0){ showToast("Enter an amount"); return; }
    const g=groups.find(x=>x.id===exGroup)!;
    let parts=g.members;
    if(!exHadShare) parts=g.members.filter(m=>m!==ME);
    if(exSplit==="Custom"){
      const sum=Object.values(exCustom).reduce((a,v)=>a+ (parseFloat(v)||0),0);
      if(Math.abs(sum-amt)>0.01){ showToast(`Custom shares must sum to ${fmt(amt)}`); return; }
    }
    const ne:Expense={id:"e"+Date.now(), groupId:exGroup, title:exTitle.trim(), amount:amt, payer:exPayer, participants:parts, dateLabel: exDate+" · Just now", split:exSplit, category: categoryFor(exTitle.trim())};
    try{ await apiCall("records.create",{collection:"evenly_expenses", value:ne, idempotency_key:"exp-"+ne.id}); }catch{}
    setExpenses([...expenses,ne]); setSelectedGroup(exGroup); setExTitle(""); setExAmount(""); setExCustom({}); setView("detail"); showToast("Expense added");
  };
  const doSettle=async()=>{
    const amt=parseFloat(setAmount);
    if(!amt || amt<=0){ showToast("Enter an amount to settle"); return; }
    if(setFrom===setTo){ showToast("Choose two different people"); return; }
    const ns:Settlement={id:"s"+Date.now(), from:setFrom, to:setTo, amount:amt, note:setNote||"Settling up", dateLabel:"Just now", groupId:selectedGroup};
    try{ await apiCall("records.create",{collection:"evenly_settlements", value:ns, idempotency_key:"set-"+ns.id}); }catch{}
    setSettlements([ns,...settlements]); setSettleSuccess(amt);
  };
  const keypad=(k:string)=>{
    if(k==="C"){ setSetAmount(""); return; }
    if(k==="⌫"){ setSetAmount(s=>s.slice(0,-1)); return; }
    if(k==="." && setAmount.includes(".")) return;
    if(setAmount.replace(".","").length>=7) return;
    setSetAmount(s=> s==="0" && k!=="." ? k : s+k);
  };
  const openGroupSettings=()=>{
    if(!group) return;
    setGsName(group.name); setGsPurpose(group.purpose); setGsCadence(group.cadence); setGsNotes(group.notes||""); setGsHadShare(group.hadShare); setGsLinkOpen(group.linkOpen!==false); setGsNotif(group.notif!==false); setGsNewMember(""); setConfirmAction(null); setView("groupSettings");
  };
  const saveGroupSettings=()=>{
    if(!group) return;
    if(!gsName.trim()){ showToast("Add a group name first"); return; }
    setGroups(groups.map(g=>g.id===group.id?{...g, name:gsName.trim(), purpose:gsPurpose, cadence:gsCadence, notes:gsNotes, hadShare:gsHadShare, linkOpen:gsLinkOpen, notif:gsNotif}:g));
    setView("detail"); showToast("Group updated");
  };
  const removeGroupMember=(m:string)=>{
    if(!group) return;
    if(m===ME) return;
    setGroups(groups.map(g=>g.id===group.id?{...g, members:g.members.filter(x=>x!==m)}:g));
    showToast(`${m} removed`);
  };
  const addGroupPendingMember=()=>{
    if(!group) return;
    const name = gsNewMember.trim();
    if(!name){ showToast("Enter a member name"); return; }
    if(group.members.includes(name)){ showToast("Already a member"); return; }
    setGroupPending(prev=>({...prev, [group.id]:[...(prev[group.id]||[]), name]}));
    setPending([name,...pending]); setGsNewMember(""); showToast("Member added");
  };
  const leaveGroup=()=>{
    if(!group) return;
    const id = group.id;
    setGroups(groups.filter(g=>g.id!==id));
    setConfirmAction(null); setView("home"); showToast("Left group");
  };
  const deleteGroup=()=>{
    if(!group) return;
    const id = group.id;
    setGroups(groups.filter(g=>g.id!==id));
    setExpenses(expenses.filter(e=>e.groupId!==id));
    setSettlements(settlements.filter(s=>s.groupId!==id));
    setConfirmAction(null); setView("home"); showToast("Group deleted");
  };
  const openEditExpense=(e:Expense)=>{
    setEditingExpense(e); setEditTitle(e.title); setEditAmount(String(e.amount)); setEditPayer(e.payer); setEditSplit(e.split==="Custom"?"Custom":"Equal");
  };
  const saveEditExpense=()=>{
    if(!editingExpense) return;
    const amt = parseFloat(editAmount);
    if(!editTitle.trim()){ showToast("Add an expense title"); return; }
    if(!amt || amt<=0){ showToast("Enter an amount"); return; }
    setExpenses(expenses.map(e=>e.id===editingExpense.id?{...e, title:editTitle.trim(), amount:amt, payer:editPayer, split:editSplit, category: categoryFor(editTitle.trim())}:e));
    setEditingExpense(null); showToast("Expense updated");
  };
  const deleteEditExpense=()=>{
    if(!editingExpense) return;
    setExpenses(expenses.filter(e=>e.id!==editingExpense.id));
    setEditingExpense(null); showToast("Expense deleted");
  };
  const phoneBg = "phone-bg";
  const card = "glass txt-main";
  const muted = "txt-mut";
  const inputCls = "glass-input placeholder:text-[var(--text-muted)]";
  const cta = "bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] shadow-[0_10px_30px_rgba(201,168,106,0.35)]";
  const goldLine = "h-px bg-transparent";
  const instructionScreens=[
    {headline:"Add your crew", sub:"Create a group in seconds.", icon:<Users size={44} className="text-white"/>, grad:"from-[#8A8171] to-[#A99E8A]"},
    {headline:"Log it fast", sub:"A bill in 20 seconds.", icon:<ReceiptText size={44} className="text-white"/>, grad:"from-[#A99E8A] to-[#C9BFA9]"},
    {headline:"Settle simply", sub:"Only between two people.", icon:<ArrowLeftRight size={44} className="text-[#1A1408]"/>, grad:"from-[#C9A86A] to-[#A67C3D]"},
  ];
  const instruction = instructionScreens[Math.max(0, Math.min(2, onboardStep-1))];
  const quickActions = [
    {label:"Add Expense", icon:<Plus size={19}/>, fn:()=>{setExGroup(group?.id||"goa"); setView("add")}, circle:"glass-soft text-[#C9A86A]"},
    {label:"Settle", icon:<Wallet size={19}/>, fn:()=>{setSettleSuccess(null); setView("settle")}, circle:"glass-soft text-[#7A8B6F]"},
    {label:"Invite", icon:<Users size={19}/>, fn:()=>setInviteOpen(true), circle:"glass-soft text-[#8A8171]"},
    {label:"More", icon:<Settings size={19}/>, fn:()=>setMoreOpen(!moreOpen), circle:"glass-soft txt-mut"},
  ];
  const themeToggleBtn = (
    <button onClick={toggleTheme} aria-label={theme==="dark"?"Switch to light theme":"Switch to dark theme"} className="w-10 h-10 glass rounded-full grid place-items-center active:scale-95 hover:scale-[1.08] transition-transform">
      {theme==="dark" ? <Sun size={18} className="text-[#C9A86A]"/> : <Moon size={18} className="text-[#8A8171]"/>}
    </button>
  );
  const expenseIconFor = (e:Expense) => {
    const cat = e.category || categoryFor(e.title);
    if(cat==="Food") return <UtensilsCrossed size={18}/>;
    if(cat==="Transport") return <Car size={18}/>;
    if(cat==="Stay") return <BedDouble size={18}/>;
    return <ReceiptText size={18}/>;
  };
  return (
    <div data-safe-area-inset-root data-theme={theme} className="page-bg min-h-[100dvh] w-full flex items-center justify-center px-3 py-4 relative overflow-x-clip" style={{boxSizing:"border-box", paddingTop:"var(--safe-area-inset-top)"}}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden"><img src={satinTexture} alt="" aria-hidden="true" className="satin-img absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0" style={{background:"radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.12) 0%, transparent 65%)"}} /></div>
      <div className={`relative z-10 w-[390px] max-w-full h-[min(860px,calc(100dvh-32px))] min-h-[620px] rounded-[44px] overflow-hidden border shadow-[0_40px_100px_rgba(0,0,0,0.7)] flex flex-col ${phoneBg}`} style={{borderColor:"var(--glass-border)"}}>
        <img src={satinTexture} alt="" aria-hidden="true" className="satin-img pointer-events-none absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{background:"linear-gradient(115deg, rgba(255,255,255,0.06) 0%, transparent 38%, rgba(201,168,106,0.10) 58%, transparent 78%)"}} />
        <div className="flex-1 overflow-y-auto no-scrollbar relative pb-2">
        {view==="onboarding" && onboardStep===0 && (
          <button onClick={()=>setOnboardStep(1)} className="w-full min-h-full flex flex-col items-center justify-center px-5 py-6 text-center relative overflow-hidden">
            <img src={evenlyIcon} alt="E mark" className="relative w-[300px] object-contain" />
          </button>
        )}
        {view==="onboarding" && onboardStep>=1 && (
          <div className="px-5 pt-5 pb-6 min-h-full flex flex-col relative overflow-hidden">
            <div className="relative flex items-center justify-between"><img src={evenlyIcon} alt="E mark" className="w-12 h-12 object-contain" /><button onClick={()=>setView("login")} className="text-[13px] font-semibold text-[#A67C3D] tracking-widest uppercase active:scale-95 px-1 py-1">Skip</button></div>
            <div className="relative flex-1 flex flex-col items-center justify-center text-center">
              <div className={`w-[132px] h-[132px] rounded-full bg-gradient-to-br ${instruction.grad} grid place-items-center shadow-[0_20px_50px_rgba(201,168,106,0.25)]`}>{instruction.icon}</div>
              <h1 className="text-[26px] leading-tight font-bold tracking-[0.03em] mt-8 [overflow-wrap:anywhere] txt-main">{instruction.headline}</h1>
              <p className={`text-[14px] leading-relaxed mt-2 ${muted}`}>{instruction.sub}</p>
            </div>
            <div className="relative flex gap-1.5 justify-center mb-5">{[0,1,2].map(i=><span key={i} className={`h-2 rounded-full transition-all ${i===onboardStep-1?"w-6 bg-[#C9A86A]":"w-2 glass-soft"}`}/>)}</div>
            <button onClick={()=>{ if(onboardStep<3) setOnboardStep(onboardStep+1); else setView("login"); }} className={`relative w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Continue</button>
          </div>
        )}
        {view==="login" && (
          <div className="px-5 pt-10 pb-6 min-h-full flex flex-col">
            <div className="flex flex-col items-center text-center">
              <img src={evenlyIcon} alt="E mark" className="w-[130px] object-contain" />
              <h1 className="serif-lux text-[30px] font-bold mt-4 tracking-[0.04em] txt-main">{showSignup ? "Sign up" : "Log in"}</h1>
            </div>
            <div className={`flex p-1 rounded-full mt-7 glass`}>
              <button onClick={()=>setShowSignup(false)} className={`flex-1 h-[40px] rounded-full text-[13px] font-bold active:scale-95 ${!showSignup?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]":"txt-mut"}`}>Log in</button>
              <button onClick={()=>setShowSignup(true)} className={`flex-1 h-[40px] rounded-full text-[13px] font-bold active:scale-95 ${showSignup?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]":"txt-mut"}`}>Sign up</button>
            </div>
            {!showSignup ? (
              <div className="mt-6">
                <label className="block text-[13px] font-semibold txt-main tracking-wide">Email</label>
                <input value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 text-[14px] ${inputCls}`} placeholder="you@example.com"/>
                <label className="block mt-4 text-[13px] font-semibold txt-main tracking-wide">Password</label>
                <input type="password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 text-[14px] ${inputCls}`} placeholder="••••••"/>
                <button onClick={()=>{ if(!loginEmail.includes("@")){showToast("Enter a valid email"); return;} setUser({name:"Jeswin", email:loginEmail}); setView("home"); showToast("Logged in"); }} className={`mt-5 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Continue</button>
                <button onClick={()=>showToast("Google sign-in is not connected in this prototype")} className={`mt-3 w-full h-[50px] rounded-full font-semibold text-[14px] active:scale-[.98] glass txt-main`}>Continue with Google</button>
                <button onClick={()=>{ setUser({name:"Jeswin", email:"demo@evenly.app"}); setView("home"); showToast("Logged in with sample account"); }} className="mt-3 w-full h-[50px] rounded-full glass text-[#A67C3D] font-bold text-[14px] active:scale-[.98]">Use sample login</button>
                <p className={`text-center text-[11px] mt-4 ${muted}`}>Demo: demo@evenly.app · demo1234</p>
              </div>
            ):(
              <div className="mt-6">
                <label className="block text-[13px] font-semibold txt-main">Name</label><input value={signup.name} onChange={e=>setSignup({...signup,name:e.target.value})} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 ${inputCls}`} placeholder="Your name"/>
                <label className="block mt-4 text-[13px] font-semibold txt-main">Email</label><input value={signup.email} onChange={e=>setSignup({...signup,email:e.target.value})} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 ${inputCls}`} placeholder="you@example.com"/>
                <label className="block mt-4 text-[13px] font-semibold txt-main">Password</label><input type="password" value={signup.password} onChange={e=>setSignup({...signup,password:e.target.value})} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 ${inputCls}`} placeholder="Create a password"/>
                <button onClick={()=>{ if(!signup.name.trim()||!signup.email.includes("@")||!signup.password){showToast("Fill name, email and password"); return;} setUser({name:signup.name.trim(), email:signup.email}); setShowSignup(false); setView("home"); showToast("Account created"); }} className={`mt-5 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Create account</button>
              </div>
            )}
          </div>
        )}
        {view==="home" && (
          <div className="px-4 pt-5 pb-28">
            <div className="flex items-center justify-between px-1"><div className="flex items-center gap-2"><img src={evenlyIcon} alt="E mark" className="w-[52px] h-[52px] object-contain shrink-0" /></div><div className="flex items-center gap-2">{themeToggleBtn}<button onClick={()=>showToast("No new notifications")} className={`w-10 h-10 glass rounded-full grid place-items-center relative active:scale-95`}><Bell size={18} className="text-[#A8A29A]"/><span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#C9A86A]"/></button><button onClick={()=>setView("profile")} aria-label="Open profile" className="shrink-0 active:scale-95"><span className="w-8 h-8 rounded-full grid place-items-center text-[12px] font-bold text-white bg-gradient-to-br from-[#8A8171] to-[#A99E8A]">J</span></button></div></div>
            <div className="mt-4 rounded-[24px] p-5 bg-gradient-to-br from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] shadow-[0_20px_50px_rgba(201,168,106,0.35)] relative overflow-hidden">
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/25 blur-2xl" />
              <div className="relative flex justify-between items-start"><div><p className="text-[#1A1408]/75 text-[12px] font-medium tracking-widest uppercase">You are owed</p><p className="serif-lux text-[28px] font-black tracking-tight">+{fmt(owedToMe)}</p></div><span className="bg-[#1A1408]/10 backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-bold">Nothing overdue</span></div>
              <div className="relative flex justify-between items-end mt-3"><div><p className="text-[#1A1408]/75 text-[12px]">You owe</p><p className="text-[20px] font-extrabold">{fmt(iOwe)}</p></div><div className="text-right"><p className="text-[#1A1408]/75 text-[11px]">Net</p><p className="font-bold text-[15px]">{netTotal>=0?"+":""}{fmt(netTotal)}</p></div></div>
              <p className="relative text-[#1A1408]/70 text-[11px] mt-3 leading-snug">Money between friends stays between two people</p>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-4">
              {quickActions.map(a=>(
                <button key={a.label} onClick={a.fn} className={`rounded-[22px] py-3 flex flex-col items-center gap-1.5 active:scale-95 ${card}`}><span className={`w-8 h-8 rounded-full grid place-items-center ${a.circle}`}>{a.icon}</span><span className="text-[10px] font-semibold leading-tight text-center txt-main">{a.label}</span></button>
              ))}
            </div>
            {moreOpen && <div className={`mt-2 rounded-[22px] p-2 ${card}`}><button onClick={()=>{setMoreOpen(false); setView("balances")}} className="w-full text-left px-3 py-2.5 text-[13px] font-medium active:bg-white/5 rounded-xl flex justify-between txt-main">View all balances <ChevronRight size={16} className="txt-mut"/></button><button onClick={()=>{setMoreOpen(false); setView("profile")}} className="w-full text-left px-3 py-2.5 text-[13px] font-medium active:bg-white/5 rounded-xl flex justify-between txt-main">Profile & settings <ChevronRight size={16} className="txt-mut"/></button><button onClick={()=>{setMoreOpen(false); showToast("Activity history is in Recent activity below")}} className="w-full text-left px-3 py-2.5 text-[13px] font-medium active:bg-white/5 rounded-xl flex justify-between txt-main">Activity history <ChevronRight size={16} className="txt-mut"/></button></div>}
            <div className="flex items-center justify-between mt-6 px-1"><h1 className="font-bold text-[16px] txt-main tracking-[0.03em]">Your groups</h1><button onClick={()=>setView("create")} className="text-[12px] font-bold text-[#A67C3D] active:scale-95">+ New group</button></div>
            <div className="space-y-2.5 mt-3">
              {groups.map(g=>{
                const owes = pairwise(g.id);
                const owed = g.members.reduce((s,p)=>s+Math.max(0, (owes[p]?.[ME]||0)-(owes[ME]?.[p]||0)),0);
                const owe = g.members.reduce((s,p)=>s+Math.max(0, (owes[ME]?.[p]||0)-(owes[p]?.[ME]||0)),0);
                const exCount = expenses.filter(e=>e.groupId===g.id).length;
                const isSettled = g.settled||(owed===0&&owe===0);
                return (
                <button key={g.id} onClick={()=>goDetail(g.id)} className={`w-full text-left rounded-[24px] p-3.5 flex items-center gap-3 active:scale-[.98] ${card}`}>
                  <div className="flex -space-x-2">{g.members.length===0 ? <LogoMark size="w-9 h-9" theme={theme} /> : g.members.slice(0,3).map((m,i)=> m ? <span key={m} className={`w-9 h-9 rounded-full grid place-items-center text-[12px] font-bold text-white bg-gradient-to-br ${groupAvatarClass(g.id)}`} style={{borderColor:"var(--glass-border)"}}>{m[0]}</span> : <LogoMark key={i} size="w-9 h-9" theme={theme} />)}</div>
                  <div className="flex-1 min-w-0"><p className="font-bold text-[14px] truncate [overflow-wrap:anywhere] txt-main">{g.name}</p><p className={`text-[11px] ${muted}`}>{g.members.length} members · {exCount} logged · {g.daysOut} · every ~wk</p></div>
                  <div className="text-right shrink-0"><span className={`text-[10px] font-bold px-2 py-1 rounded-full glass-soft ${isSettled?"text-[#7A8B6F]":"text-[#A67E6A]"}`}>{isSettled?"Settled": owed>owe?"Owed":"Owes"}</span><p className="text-[12px] font-bold mt-1 txt-main">{g.settled?"₹0": owed>0? `+${fmt(owed)}` : fmt(owe)}</p></div>
                </button>);
              })}
            </div>
            <h2 className="font-bold text-[16px] mt-6 px-1 txt-main tracking-[0.03em]">Quick Transfer</h2>
            <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar px-1 pb-1">
              {["Shaun","Karthi","Anu"].map((p,i)=>(
                <button key={p} onClick={()=>openSettle(p)} className="flex flex-col items-center gap-1.5 shrink-0 active:scale-95"><span className={`w-[56px] h-[56px] rounded-full grid place-items-center font-bold text-white text-[18px] bg-gradient-to-br ${["from-[#8A8171] to-[#A99E8A]","from-[#A99E8A] to-[#8A8171]","from-[#C9BFA9] to-[#A99E8A]"][i]}`}>{p[0]}</span><span className="text-[11px] font-semibold txt-main">{p}</span><span className={`text-[10px] ${(owesAll[ME]?.[p]||0)>(owesAll[p]?.[ME]||0)?"text-[#A67E6A]":(owesAll[p]?.[ME]||0)>(owesAll[ME]?.[p]||0)?"text-[#7A8B6F]":muted}`}>{(owesAll[ME]?.[p]||0)>(owesAll[p]?.[ME]||0)?`You owe ${fmt((owesAll[ME]?.[p]||0)-(owesAll[p]?.[ME]||0))}`: (owesAll[p]?.[ME]||0)>(owesAll[ME]?.[p]||0)?`Owes you ${fmt((owesAll[p]?.[ME]||0)-(owesAll[ME]?.[p]||0))}`:"Settled"}</span></button>
              ))}
              <button onClick={()=>{setView("create"); showToast("Add members to a new group")}} className="flex flex-col items-center gap-1.5 shrink-0 active:scale-95"><span className={`w-[56px] h-[56px] rounded-full grid place-items-center border border-dashed glass-soft`}><Plus size={20} className="txt-mut"/></span><span className="text-[11px] font-semibold txt-main">Add</span><span className={`text-[10px] ${muted}`}>New person</span></button>
            </div>
            <h2 className="font-bold text-[16px] mt-6 px-1 txt-main tracking-[0.03em]">Recent activity</h2>
            <div className={`mt-3 rounded-[24px] divide-y overflow-hidden ${card}`} style={{["--tw-divide-opacity" as any]:1}}>
              {recent.map((r:any)=>{
                const g = groups.find(x=>x.id===r.groupId);
                const status = g?.settled ? "Settled" : "Pending";
                return (
                <button key={r.id} onClick={()=>goDetail(r.groupId)} className="w-full flex items-center gap-3 p-3.5 text-left active:bg-white/5"><span className={`w-10 h-10 rounded-full grid place-items-center glass-soft text-[#C9A86A]`}>{expenseIconFor(r)}</span><div className="flex-1 min-w-0"><p className="font-semibold text-[13px] truncate [overflow-wrap:anywhere] txt-main">{r.title}</p><p className={`text-[11px] ${muted}`}>{g?.name||"Group"} · Paid by {r.payer} · {r.dateLabel}</p><p className="mt-1 flex flex-wrap gap-1"><span className="text-[10px] font-bold px-2 py-0.5 rounded-full glass-soft txt-main">{r.split}</span><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full glass-soft ${status==="Settled"?"text-[#7A8B6F]":"text-[#A67E6A]"}`}>{status}</span></p></div><span className="font-bold text-[13px] shrink-0 txt-main">{fmt(r.amount)}</span></button>
                );
              })}
              {recent.length===0 && <p className={`p-4 text-[13px] ${muted}`}>No activity yet.</p>}
            </div>
          </div>
        )}
        {view==="analytics" && (
          <div className="px-4 pt-5 pb-28">
            <div className="flex items-center justify-between px-1">
              <h1 className="font-bold text-[22px] txt-main tracking-[0.03em]">Analytics</h1>
              <button onClick={()=>setMonthIdx((monthIdx+1)%months.length)} className={`h-[34px] px-3.5 rounded-full text-[12px] font-bold active:scale-95 glass txt-main`}>{months[monthIdx]}</button>
            </div>
            <div className="mt-4 rounded-[24px] p-5 bg-gradient-to-br from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/25 blur-2xl" />
              <p className="relative text-[#1A1408]/75 text-[12px] font-medium tracking-widest uppercase">Total spent</p>
              <p className="relative serif-lux text-[28px] font-black tracking-tight mt-1">₹28,594</p>
              <div className="relative flex items-center justify-between mt-2"><span className="text-[#1A1408]/75 text-[12px]">This month</span><span className="bg-[#1A1408]/10 px-2.5 py-1 rounded-full text-[11px] font-bold">+8.2% vs last month</span></div>
            </div>
            <div className={`mt-4 rounded-[24px] p-4 ${card}`}>
              <div className="flex items-center justify-between"><p className="font-bold text-[14px] txt-main">Weekly spend</p><span className="text-[11px] font-semibold text-[#A67C3D]">{selectedBar!==null?`Week ${bars[selectedBar].label}`:"Tap a bar"}</span></div>
              <div className="flex items-end gap-3 mt-4 h-[132px]">
                {bars.map((b,i)=>{
                  const h = Math.round((b.value/6800)*100);
                  const active = selectedBar===i;
                  return (
                    <button key={b.label} onClick={()=>setSelectedBar(i)} className="flex-1 flex flex-col items-center justify-end h-full active:scale-95" aria-label={`Week ${b.label} ${fmt(b.value)}`}>
                      <span className={`text-[11px] font-bold mb-1.5 ${active?"txt-main opacity-100":"opacity-0"}`}>{fmt(b.value)}</span>
                      <span className={`w-full rounded-t-[10px] bg-gradient-to-t ${b.grad} ${active?"opacity-100 shadow-[0_8px_20px_rgba(201,168,106,0.35)]":"opacity-50"}`} style={{height:`${h}%`}}/>
                      <span className={`text-[10px] font-semibold mt-2 ${muted}`}>{b.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <h2 className="font-bold text-[16px] mt-6 px-1 txt-main tracking-[0.03em]">Usage</h2>
            <div className={`mt-3 rounded-[24px] divide-y overflow-hidden ${card}`}>
              {usage.map(u=>(
                <button key={u.id} onClick={()=>setExpandedUsage(expandedUsage===u.id?null:u.id)} className="w-full p-3.5 text-left active:bg-white/5">
                  <span className="flex items-center gap-3"><span className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${u.bg} ${u.text}`}>{u.icon}</span><span className="flex-1 min-w-0"><span className="flex items-center justify-between gap-2"><span className="font-semibold text-[13px] truncate txt-main">{u.label}</span><span className="font-bold text-[13px] shrink-0 txt-main">{fmt(u.amount)}</span></span><span className="flex items-center gap-2 mt-2"><span className="flex-1 h-2 rounded-full glass-soft overflow-hidden"><span className={`block h-full rounded-full bg-gradient-to-r ${u.grad}`} style={{width:`${u.pct}%`}}/></span><span className={`text-[11px] font-semibold ${muted}`}>{u.pct}%</span></span></span></span>
                  {expandedUsage===u.id && <span className={`block text-[12px] mt-2.5 ${muted}`}>{u.detail}</span>}
                </button>
              ))}
            </div>
            <h2 className="font-bold text-[16px] mt-6 px-1 txt-main tracking-[0.03em]">Top groups</h2>
            <div className={`mt-3 rounded-[24px] p-3.5 space-y-4 ${card}`}>
              {[{name:"Goa Trip", amount:13050, pct:100, grad:"from-[#D8D0C0] to-[#C9A86A]"} ,{name:"Office Lunch", amount:5280, pct:40, grad:"from-[#C9A86A] to-[#8A6F3A]"}].map(g=>(
                <div key={g.name}><div className="flex items-center justify-between"><p className="font-semibold text-[13px] txt-main">{g.name}</p><p className="font-bold text-[13px] txt-main">{fmt(g.amount)}</p></div><div className="h-2 rounded-full glass-soft overflow-hidden mt-2"><div className={`h-full rounded-full bg-gradient-to-r ${g.grad}`} style={{width:`${g.pct}%`}}/></div></div>
              ))}
            </div>
            <div className={`mt-4 rounded-[24px] p-4 ${card}`}>
              <h2 className="font-bold text-[14px] txt-main">Insights</h2>
              <div className={`w-full ${goldLine} my-2.5`} />
              <ul className="mt-1 space-y-2">
                <li className="flex gap-2 text-[13px] leading-snug txt-main"><span className="text-[#C9A86A] font-black">•</span><span>You settle 2x faster when you log same-day.</span></li>
                <li className="flex gap-2 text-[13px] leading-snug txt-main"><span className="text-[#7A8B6F] font-black">•</span><span>Food is 42% of group spend.</span></li>
              </ul>
            </div>
          </div>
        )}
        {view==="create" && (
          <div className="px-5 pt-5 pb-24">
            <div className="flex items-center gap-3"><button onClick={()=>setView("home")} className={`w-10 h-10 rounded-full grid place-items-center active:scale-95 glass`}><ArrowLeft size={18} className="txt-main"/></button><h1 className="font-bold text-[20px] txt-main tracking-[0.03em]">Create group</h1></div>
            <label className="block mt-6 text-[13px] font-semibold txt-main">Group name</label><input value={gName} onChange={e=>setGName(e.target.value)} className={`mt-1.5 w-full h-[52px] rounded-[16px] px-4 ${inputCls}`} placeholder="e.g. Goa Trip"/>
            <p className="mt-5 text-[13px] font-semibold txt-main">Purpose</p>
            <div className="flex flex-wrap gap-2 mt-2">{["Trip","Home","Friends","Work"].map(p=><button key={p} onClick={()=>setPurpose(p)} className={`px-4 h-[36px] rounded-full text-[13px] font-semibold active:scale-95 ${purpose===p?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]":"glass txt-mut"}`}>{p}</button>)}</div>
            <p className="mt-5 text-[13px] font-semibold txt-main">Members</p>
            <div className={`mt-2 rounded-[22px] p-3 ${card}`}><div className="flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8A8171] to-[#A99E8A] grid place-items-center text-white text-[12px] font-bold">J</span><span className="text-[13px] font-semibold txt-main">Jeswin (you)</span><span className="ml-auto text-[11px] text-[#7A8B6F] font-bold">Organiser</span></div>
              {gMembers.map((m,i)=>(<div key={i} className="flex gap-2 mt-2"><input value={m} onChange={e=>{const c=[...gMembers]; c[i]=e.target.value; setGMembers(c);}} className={`flex-1 h-[44px] rounded-[12px] px-3 text-[13px] ${inputCls}`} placeholder={`Member ${i+1} name`}/>{gMembers.length>1 && <button onClick={()=>setGMembers(gMembers.filter((_,j)=>j!==i))} className="w-10 h-[44px] rounded-[12px] glass grid place-items-center active:scale-95"><X size={16} className="txt-main"/></button>}</div>))}
              {gMembers.length<5 && <button onClick={()=>setGMembers([...gMembers,""])} className="mt-3 text-[13px] font-bold text-[#A67C3D] active:scale-95">+ Add member</button>}
            </div>
            <p className="mt-5 text-[13px] font-semibold txt-main">Settle cadence</p>
            <select value={cadence} onChange={e=>setCadence(e.target.value)} className={`mt-2 w-full h-[50px] rounded-[16px] px-3 text-[14px] ${inputCls}`}><option>Every week</option><option>Every 2 weeks</option><option>Monthly</option></select>
            <button onClick={()=>setHadShare(!hadShare)} className={`mt-4 w-full rounded-[22px] p-3.5 flex items-center justify-between active:scale-[.98] ${card}`}><span><span className="block text-[13px] font-semibold text-left txt-main">I had my share</span><span className={`block text-[11px] ${muted} text-left`}>Include yourself in splits</span></span><span className={`w-11 h-6 rounded-full p-0.5 flex ${hadShare?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
            <button onClick={createGroup} className={`mt-6 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Create group</button>
          </div>
        )}
        {view==="detail" && group && (
          <div className="px-4 pt-5 pb-28">
            <div className="flex items-center gap-2 px-1"><button onClick={()=>setView("home")} className={`w-10 h-10 rounded-full grid place-items-center active:scale-95 glass`}><ArrowLeft size={18} className="txt-main"/></button><h1 className="font-bold text-[18px] flex-1 truncate [overflow-wrap:anywhere] txt-main tracking-[0.02em]">{group.name}</h1>{themeToggleBtn}<button onClick={openGroupSettings} aria-label="Group settings" className={`w-10 h-10 rounded-full grid place-items-center active:scale-95 glass`}><Settings size={18} className="txt-main"/></button></div>
            <div className="mt-4 rounded-[24px] p-5 bg-gradient-to-br from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] relative overflow-hidden shadow-lg">
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/25 blur-2xl" />
              <p className="relative text-[#1A1408]/75 text-[12px] tracking-widest uppercase">{group.settled?"All settled":"Group balance"}</p>
              <p className="relative serif-lux text-[26px] font-black">{group.settled?"₹0 · Settled":(()=>{const o=pairwise(group.id); const owed=group.members.reduce((s,p)=>s+Math.max(0,(o[p]?.[ME]||0)-(o[ME]?.[p]||0)),0); const owe=group.members.reduce((s,p)=>s+Math.max(0,(o[ME]?.[p]||0)-(o[p]?.[ME]||0)),0); return owed>owe?`+${fmt(owed-owe)} owed to you`:`${fmt(owe-owed)} you owe`;})()}</p>
              <p className="relative text-[#1A1408]/70 text-[11px] mt-1">{group.members.length} members · {group.cadence} · {group.daysOut}</p>
            </div>
            <div className="flex gap-2 mt-4">{(["expenses","balances","members"] as const).map(t=><button key={t} onClick={()=>setDetailTab(t)} className={`flex-1 h-[38px] rounded-full text-[13px] font-bold capitalize active:scale-95 ${detailTab===t?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] shadow-md":"glass txt-mut"}`}>{t}</button>)}</div>
            {detailTab==="expenses" && <div className="space-y-2.5 mt-4">{groupExpenses.length===0 && <p className={`text-[13px] ${muted} px-1`}>No expenses yet. Add the first one.</p>}{groupExpenses.map(e=>{
              const status = group.settled ? "Settled" : "Pending";
              return (
              <button key={e.id} onClick={()=>openEditExpense(e)} className={`w-full text-left rounded-[22px] p-3.5 flex items-center gap-3 active:scale-[.98] ${card}`}><span className={`w-10 h-10 rounded-full grid place-items-center shrink-0 glass-soft text-[#C9A86A]`}>{expenseIconFor(e)}</span><div className="flex-1 min-w-0"><p className="font-semibold text-[13px] truncate [overflow-wrap:anywhere] txt-main">{e.title}</p><p className={`text-[11px] ${muted}`}>Paid by {e.payer} · {e.dateLabel}</p><p className="mt-1 flex flex-wrap items-center gap-1"><span className={`text-[10px] ${muted}`}>{group.name}</span><span className="text-[10px] font-bold px-2 py-0.5 rounded-full glass-soft txt-main">{e.split}</span><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full glass-soft ${status==="Settled"?"text-[#7A8B6F]":"text-[#A67E6A]"}`}>{status}</span></p></div><span className="font-bold text-[13px] shrink-0 txt-main">{fmt(e.amount)}</span></button>);
            })}</div>}
            {detailTab==="balances" && <div className="space-y-2.5 mt-4">{(()=>{const o=pairwise(group.id); const rows=group.members.filter(m=>m!==ME).map(p=>({p, net:(o[p]?.[ME]||0)-(o[ME]?.[p]||0)})); if(rows.every(r=>Math.abs(r.net)<0.01)) return <p className={`text-[13px] ${muted} px-1`}>All settled in this group.</p>; return rows.map(r=>(<div key={r.p} className={`rounded-[22px] p-3.5 flex items-center gap-3 ${card}`}><span className="w-10 h-10 rounded-full glass-soft grid place-items-center text-[#8A8171] font-bold">{r.p[0]}</span><div className="flex-1"><p className="font-semibold text-[13px] txt-main">{r.p} {r.net>0?"owes you":r.net<0?"you owe":"is settled"}</p><p className={`text-[11px] ${r.net>0?"text-[#7A8B6F]":r.net<0?"text-[#A67E6A]":muted}`}>{Math.abs(r.net)<0.01?"Nothing to settle":fmt(Math.abs(r.net))}</p></div>{Math.abs(r.net)>0.01 && <span className="flex items-center gap-2 shrink-0">{r.net>0 && <button onClick={()=>handleNudge(r.p)} className={`px-3 h-[34px] rounded-full text-[12px] font-bold active:scale-95 ${nudged[r.p]?"glass-soft text-[#7A8B6F]":"glass text-[#A67C3D]"}`}>{nudged[r.p]?"Nudged ✓":"Nudge"}</button>}<button onClick={()=>openSettle(r.p)} className="px-3.5 h-[34px] rounded-full bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] text-[12px] font-bold active:scale-95">Settle</button></span>}</div>)); })()}</div>}
            {detailTab==="members" && <div className="space-y-2.5 mt-4">{group.members.map(m=>(<div key={m} className={`rounded-[22px] p-3.5 flex items-center gap-3 ${card}`}>{m ? <span className={`w-10 h-10 rounded-full grid place-items-center font-bold bg-gradient-to-br ${groupAvatarClass(group.id)} text-white`}>{m[0]}</span> : <LogoMark size="w-10 h-10" theme={theme} />}<div className="flex-1"><p className="font-semibold text-[13px] txt-main">{m}</p><p className={`text-[11px] ${muted}`}>{m===ME?"You · Organiser":"Member"}</p></div>{m!==ME && <button onClick={()=>{ setGroups(groups.map(g=>g.id===group.id?{...g,members:g.members.filter(x=>x!==m)}:g)); showToast(`${m} removed`); }} className="text-[12px] font-bold text-[#A67E6A] active:scale-95">Remove</button>}</div>))}{pending.map(p=>(<div key={p} className={`rounded-[22px] p-3.5 flex items-center gap-3 ${card}`}><span className="w-10 h-10 rounded-full glass-soft grid place-items-center"><Mail size={16} className="text-[#8A8171]"/></span><div className="flex-1"><p className="font-semibold text-[13px] [overflow-wrap:anywhere] txt-main">{p}</p><p className={`text-[11px] ${muted}`}>Pending invite</p></div></div>))}</div>}
            <button onClick={()=>{setExGroup(group.id); setView("add")}} className="mt-5 w-full h-[48px] rounded-full text-[#A67C3D] font-bold text-[13px] active:scale-[.98] glass-soft">+ Add expense to this group</button>
            <button onClick={()=>setInviteOpen(true)} className={`mt-3 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Invite to {group.name}</button>
          </div>
        )}
        {view==="groupSettings" && group && (
          <div className="px-5 pt-5 pb-24">
            <div className="flex items-center gap-3"><button onClick={()=>setView("detail")} className={`w-10 h-10 rounded-full grid place-items-center active:scale-95 glass`}><ArrowLeft size={18} className="txt-main"/></button><h1 className="font-bold text-[20px] txt-main tracking-[0.03em]">Group settings</h1></div>
            <p className="mt-4 text-[13px] font-semibold txt-main">Group info</p>
            <label className="block mt-2 text-[13px] font-semibold txt-main">Group name</label><input value={gsName} onChange={e=>setGsName(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 ${inputCls}`} placeholder="Group name"/>
            <p className="mt-4 text-[13px] font-semibold txt-main">Purpose</p>
            <div className="flex flex-wrap gap-2 mt-2">{["Trip","Home","Friends","Work"].map(p=><button key={p} onClick={()=>setGsPurpose(p)} className={`px-4 h-[36px] rounded-full text-[13px] font-semibold active:scale-95 ${gsPurpose===p?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]":"glass txt-mut"}`}>{p}</button>)}</div>
            <label className="block mt-4 text-[13px] font-semibold txt-main">Cadence</label><select value={gsCadence} onChange={e=>setGsCadence(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-3 text-[14px] ${inputCls}`}><option>Every week</option><option>Every 2 weeks</option><option>Monthly</option></select>
            <label className="block mt-4 text-[13px] font-semibold txt-main">Notes</label><textarea value={gsNotes} onChange={e=>setGsNotes(e.target.value)} rows={3} className={`mt-1.5 w-full rounded-[16px] px-4 py-3 text-[14px] ${inputCls}`} placeholder="Notes for this group"/>
            <button onClick={saveGroupSettings} className={`mt-4 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Save changes</button>
            <p className="mt-6 text-[13px] font-semibold txt-main">Members</p>
            <div className="space-y-2.5 mt-2">
              {group.members.map(m=>(
                <div key={m} className={`rounded-[22px] p-3.5 flex items-center gap-3 ${card}`}>{m ? <span className={`w-10 h-10 rounded-full grid place-items-center font-bold bg-gradient-to-br ${groupAvatarClass(group.id)} text-white`}>{m[0]}</span> : <LogoMark size="w-10 h-10" theme={theme} />}<div className="flex-1 min-w-0"><p className="font-semibold text-[13px] truncate [overflow-wrap:anywhere] txt-main">{m}</p><p className={`text-[11px] ${muted}`}>{m===ME?"Organiser":"Member"}</p></div>{m!==ME && <button onClick={()=>removeGroupMember(m)} className="text-[12px] font-bold text-[#A67E6A] active:scale-95 shrink-0">Remove</button>}</div>
              ))}
              {(groupPending[group.id]||[]).map(p=>(
                <div key={p} className={`rounded-[22px] p-3.5 flex items-center gap-3 ${card}`}><span className="w-10 h-10 rounded-full glass-soft grid place-items-center"><Mail size={16} className="text-[#8A8171]"/></span><div className="flex-1 min-w-0"><p className="font-semibold text-[13px] [overflow-wrap:anywhere] txt-main">{p}</p><p className={`text-[11px] ${muted}`}>Pending</p></div><span className="text-[10px] font-bold text-[#8A8171] glass-soft px-2 py-1 rounded-full">Pending</span></div>
              ))}
            </div>
            <div className="flex gap-2 mt-3"><input value={gsNewMember} onChange={e=>setGsNewMember(e.target.value)} className={`flex-1 h-[48px] rounded-[14px] px-3 text-[13px] ${inputCls}`} placeholder="Add member name"/><button onClick={addGroupPendingMember} className={`h-[48px] px-4 rounded-[14px] font-bold text-[13px] active:scale-95 ${cta}`}>Add</button></div>
            <p className="mt-6 text-[13px] font-semibold txt-main">Preferences</p>
            <div className={`mt-2 rounded-[22px] overflow-hidden divide-y ${card}`}>
              <button onClick={()=>setGsHadShare(!gsHadShare)} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span className="text-left"><span className="block font-semibold text-[13px] txt-main">I had my share</span><span className={`block text-[11px] ${muted}`}>{gsHadShare?"On":"Off"}</span></span><span className={`w-11 h-6 rounded-full p-0.5 flex shrink-0 ${gsHadShare?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
              <button onClick={()=>setGsLinkOpen(!gsLinkOpen)} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span className="text-left"><span className="block font-semibold text-[13px] txt-main">Anyone with link can join</span><span className={`block text-[11px] ${muted}`}>{gsLinkOpen?"On":"Off"}</span></span><span className={`w-11 h-6 rounded-full p-0.5 flex shrink-0 ${gsLinkOpen?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
              <button onClick={()=>setGsNotif(!gsNotif)} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span className="text-left"><span className="block font-semibold text-[13px] txt-main">Notifications for this group</span><span className={`block text-[11px] ${muted}`}>{gsNotif?"On":"Off"}</span></span><span className={`w-11 h-6 rounded-full p-0.5 flex shrink-0 ${gsNotif?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
            </div>
            <p className="mt-6 text-[13px] font-semibold txt-main">Danger zone</p>
            <div className={`mt-2 rounded-[22px] p-3 space-y-2 ${card}`}>
              <button onClick={()=>setConfirmAction("leave")} className="w-full h-[50px] rounded-full glass font-bold text-[13px] active:scale-[.98] txt-main">Leave group</button>
              <button onClick={()=>setConfirmAction("delete")} className="w-full h-[50px] rounded-full bg-[#A67E6A] text-white font-bold text-[13px] active:scale-[.98]">Delete group</button>
            </div>
          </div>
        )}
        {view==="add" && (
          <div className="px-5 pt-5 pb-24">
            <div className="flex items-center gap-3"><button onClick={()=>setView("detail")} className={`w-10 h-10 rounded-full grid place-items-center active:scale-95 glass`}><ArrowLeft size={18} className="txt-main"/></button><h1 className="font-bold text-[20px] txt-main tracking-[0.03em]">Add expense</h1></div>
            <label className="block mt-6 text-[13px] font-semibold txt-main">Title</label><input value={exTitle} onChange={e=>setExTitle(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 ${inputCls}`} placeholder="e.g. Dinner"/>
            <label className="block mt-4 text-[13px] font-semibold txt-main">Amount</label>
            <div className={`mt-1.5 rounded-[22px] p-4 text-center ${card}`}><p className="serif-lux text-[34px] font-black tracking-tight txt-main">{exAmount?fmt(parseFloat(exAmount)||0):"₹0"}</p><input inputMode="decimal" type="number" value={exAmount} onChange={e=>setExAmount(e.target.value)} className={`mt-2 w-full h-[44px] rounded-[12px] px-3 text-center font-bold ${inputCls}`} placeholder="Enter amount"/></div>
            <div className="grid grid-cols-2 gap-3 mt-4"><div><label className="text-[13px] font-semibold txt-main">Paid by</label><select value={exPayer} onChange={e=>setExPayer(e.target.value)} className={`mt-1.5 w-full h-[48px] rounded-[14px] px-3 ${inputCls}`}>{ALL.map(m=><option key={m}>{m}</option>)}</select></div><div><label className="text-[13px] font-semibold txt-main">Group</label><select value={exGroup} onChange={e=>setExGroup(e.target.value)} className={`mt-1.5 w-full h-[48px] rounded-[14px] px-3 ${inputCls}`}>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></div></div>
            <p className="mt-4 text-[13px] font-semibold txt-main">Split mode</p>
            <div className={`flex p-1 rounded-full mt-1.5 glass`}>{(["Equal","Custom"] as const).map(m=><button key={m} onClick={()=>setExSplit(m)} className={`flex-1 h-[38px] rounded-full text-[13px] font-bold active:scale-95 ${exSplit===m?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]":"txt-mut"}`}>{m}</button>)}</div>
            <button onClick={()=>setExHadShare(!exHadShare)} className={`mt-3 w-full rounded-[16px] p-3 flex items-center justify-between active:scale-[.98] ${card}`}><span className="text-[13px] font-semibold txt-main">I had my share</span><span className={`w-10 h-6 rounded-full p-0.5 flex ${exHadShare?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
            {exSplit==="Equal" ? <p className={`mt-3 text-[13px] ${muted}`}>Per person: <b className="txt-main">{exAmount?fmt((parseFloat(exAmount)||0)/Math.max(1,(groups.find(g=>g.id===exGroup)?.members.filter(m=>exHadShare||m!==ME).length||1))):"₹0"}</b> · {groups.find(g=>g.id===exGroup)?.members.filter(m=>exHadShare||m!==ME).length} people</p> : <div className="mt-3 space-y-2">{(groups.find(g=>g.id===exGroup)?.members||[]).map(m=>(<div key={m} className="flex items-center gap-2"><span className="text-[13px] font-medium w-20 txt-main">{m}</span><input type="number" value={exCustom[m]||""} onChange={e=>setExCustom({...exCustom,[m]:e.target.value})} className={`flex-1 h-[44px] rounded-[12px] px-3 ${inputCls}`} placeholder="0"/></div>))}<p className="text-[12px] font-bold text-[#A67E6A]">Remaining {fmt((parseFloat(exAmount)||0)-Object.values(exCustom).reduce((a,v)=>a+(parseFloat(v)||0),0))}</p></div>}
            <label className="block mt-4 text-[13px] font-semibold txt-main">Date</label><select value={exDate} onChange={e=>setExDate(e.target.value)} className={`mt-1.5 w-full h-[48px] rounded-[14px] px-3 ${inputCls}`}><option>Today</option><option>Yesterday</option><option>2 days ago</option></select>
            <button onClick={addExpense} className={`mt-6 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Add expense</button>
          </div>
        )}
        {view==="balances" && (
          <div className="px-4 pt-5 pb-28">
            <h1 className="font-bold text-[22px] px-1 txt-main tracking-[0.03em]">Balances</h1>
            <div className="mt-4 rounded-[24px] p-5 bg-gradient-to-br from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] grid grid-cols-3 gap-2 text-center relative overflow-hidden shadow-lg">
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
              <div className="relative"><p className="text-[#1A1408]/75 text-[11px] tracking-widest uppercase">You are owed</p><p className="font-extrabold text-[15px] mt-1">{fmt(owedToMe)}</p></div><div className="relative"><p className="text-[#1A1408]/75 text-[11px] tracking-widest uppercase">You owe</p><p className="font-extrabold text-[15px] mt-1">{fmt(iOwe)}</p></div><div className="relative"><p className="text-[#1A1408]/75 text-[11px] tracking-widest uppercase">Net</p><p className="font-extrabold text-[15px] mt-1">{netTotal>=0?"+":""}{fmt(netTotal)}</p></div></div>
            <div className="mt-5 px-1"><div className="flex items-center justify-between gap-2"><h2 className="font-bold text-[16px] txt-main tracking-[0.03em]">People who owe you</h2><button onClick={handleNudgeAll} className="px-3.5 h-[32px] rounded-full bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] text-[12px] font-bold active:scale-95 shrink-0">Nudge all</button></div><p className={`text-[12px] mt-1 ${muted}`}>{nudgesSent} nudges sent this week</p><div className={`mt-3 rounded-[24px] divide-y overflow-hidden ${card}`}>{NUDGE_PEOPLE.map(p=>(<div key={p.name} className="flex items-center gap-3 p-3.5"><span className="w-10 h-10 rounded-full grid place-items-center font-bold text-white bg-gradient-to-br from-[#8A8171] to-[#A99E8A] shrink-0">{p.name[0]}</span><div className="flex-1 min-w-0"><p className="font-semibold text-[13px] txt-main">{p.name}</p><p className={`text-[11px] ${muted}`}>{p.group} · {p.detail}</p><p className="text-[11px] font-semibold text-[#A67E6A]">{p.overdue}</p></div><div className="text-right shrink-0"><p className="font-bold text-[13px] txt-main">{fmt(p.amount)}</p><button onClick={()=>handleNudge(p.name)} className={`mt-1 px-3 h-[30px] rounded-full text-[11px] font-bold active:scale-95 ${nudged[p.name]?"glass-soft text-[#7A8B6F]":"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]"}`}>{nudged[p.name]?"Nudged ✓":"Nudge"}</button></div></div>))}</div><div className={`mt-3 text-[12px] ${muted}`}><p>Nudged Karthi yesterday</p><p className="mt-1">Nudged Meera 2d ago</p></div></div>
            {owedToMe===0 && iOwe===0 ? <div className={`mt-4 rounded-[24px] p-6 text-center ${card}`}><p className="font-bold txt-main">Nothing unsettled</p><p className={`text-[13px] mt-1 ${muted}`}>All settled with friends.</p></div> : <div className="space-y-2.5 mt-4">{allPeople.filter(p=>p!==ME).map(p=>{const net=(owesAll[p]?.[ME]||0)-(owesAll[ME]?.[p]||0); if(Math.abs(net)<0.01) return null; return (<div key={p} className={`rounded-[24px] p-3.5 flex items-center gap-3 ${card}`}><span className="w-11 h-11 rounded-full glass-soft grid place-items-center text-[#8A8171] font-bold">{p[0]}</span><div className="flex-1"><p className="font-bold text-[14px] txt-main">{p}</p><p className={`text-[12px] ${net>0?"text-[#7A8B6F]":"text-[#A67E6A]"}`}>{net>0?`Owes you ${fmt(net)}`:`You owe ${fmt(Math.abs(net))}`}</p></div><button onClick={()=>openSettle(p)} className="px-4 h-[36px] rounded-full bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] text-[12px] font-bold active:scale-95">Settle</button></div>); })}</div>}
          </div>
        )}
        {view==="settle" && (
          <div className="px-5 pt-5 pb-24">
            <div className="flex items-center gap-3"><button onClick={()=>setView("balances")} className={`w-10 h-10 rounded-full grid place-items-center active:scale-95 glass`}><ArrowLeft size={18} className="txt-main"/></button><h1 className="font-bold text-[20px] txt-main tracking-[0.03em]">Settle up</h1></div>
            {settleSuccess!==null ? (
              <div className="mt-10 text-center"><div className="w-[72px] h-[72px] mx-auto rounded-full glass-soft grid place-items-center"><Check size={34} className="text-[#7A8B6F]"/></div><h2 className="text-[22px] font-bold mt-4 txt-main">Settled {fmt(settleSuccess)} with {setTo===ME?setFrom:setTo}</h2><p className={`text-[13px] mt-2 ${muted}`}>{setFrom} → {setTo} · {setNote||"Settling up"}</p><button onClick={()=>{setSettleSuccess(null); setView("balances");}} className={`mt-8 w-full h-[52px] rounded-full font-bold active:scale-[.98] ${cta}`}>Done</button></div>
            ):(
              <>
                <div className="grid grid-cols-2 gap-3 mt-6"><div><label className="text-[12px] font-semibold txt-main">From</label><select value={setFrom} onChange={e=>setSetFrom(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[14px] px-3 ${inputCls}`}>{ALL.map(m=><option key={m}>{m}</option>)}</select></div><div><label className="text-[12px] font-semibold txt-main">To</label><select value={setTo} onChange={e=>setSetTo(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[14px] px-3 ${inputCls}`}>{ALL.map(m=><option key={m}>{m}</option>)}</select></div></div>
                <div className={`mt-4 rounded-[24px] p-5 text-center ${card}`}><p className={`text-[12px] ${muted} tracking-widest uppercase`}>Amount to settle</p><p className="serif-lux text-[38px] font-black tracking-tight mt-1 txt-main">{setAmount?fmt(parseFloat(setAmount)||0):"₹0"}</p><p className="text-[12px] text-[#A67C3D] font-semibold">{setFrom} → {setTo}</p></div>
                <label className="block mt-4 text-[13px] font-semibold txt-main">Note</label><input value={setNote} onChange={e=>setSetNote(e.target.value)} className={`mt-1.5 w-full h-[50px] rounded-[16px] px-4 ${inputCls}`} placeholder="e.g. Dinner"/>
                <div className="grid grid-cols-3 gap-2 mt-4">{["1","2","3","4","5","6","7","8","9",".","0","⌫"].map(k=><button key={k} onClick={()=>keypad(k)} className={`h-[52px] rounded-[16px] font-bold text-[18px] active:scale-95 active:bg-[#C9A86A]/20 ${card}`}>{k==="⌫"?<Delete className="mx-auto" size={20}/>:k}</button>)}</div>
                <button onClick={doSettle} className={`mt-5 w-full h-[54px] rounded-full font-extrabold active:scale-[.98] ${cta}`}>Settle now</button>
                <button onClick={()=>setSetAmount("0")} className={`w-full mt-2 h-[40px] text-[12px] font-semibold ${muted} active:scale-95`}>Clear amount</button>
              </>
            )}
          </div>
        )}
        {view==="profile" && (
          <div className="px-4 pt-5 pb-28">
            <div className="flex items-center justify-between px-1"><h1 className="font-bold text-[22px] txt-main tracking-[0.03em]">Profile</h1>{themeToggleBtn}</div>
            <div className={`mt-4 rounded-[24px] p-5 flex items-center gap-3 ${card}`}><LogoMark size="w-[92px] h-[92px]" theme={theme} /><div className="flex-1 min-w-0"><p className="font-bold text-[17px] [overflow-wrap:anywhere] txt-main">{user.name}</p><p className={`text-[12px] ${muted} [overflow-wrap:anywhere]`}>{user.email}</p></div><button onClick={()=>showToast("Edit profile is in this prototype as name + email on login")} className="text-[12px] font-bold text-[#A67C3D]">Edit</button></div>
            <div className={`mt-4 rounded-[24px] overflow-hidden divide-y ${card}`}>
              <button onClick={toggleTheme} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span><span className="block font-semibold text-[13px] text-left txt-main">Theme</span><span className={`block text-[11px] ${muted} text-left`}>{theme==="dark"?"Dark black":"Light white"} · Tap to switch</span></span><span className="flex items-center gap-2"><span className="text-[12px] font-bold text-[#A67C3D]">{theme==="dark"?"Dark":"Light"}</span><span className={`w-11 h-6 rounded-full p-0.5 flex ${theme==="light"?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow flex items-center justify-center">{theme==="light"?<Sun size={12} className="text-[#C9A86A]"/>:<Moon size={12} className="text-[#8A8171]"/>}</span></span></span></button>
              <button onClick={()=>{setNotif(!notif); showToast(notif?"Notifications off":"Notifications on")}} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span className="font-semibold text-[13px] txt-main">Notifications</span><span className={`w-11 h-6 rounded-full p-0.5 flex ${notif?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
              <button onClick={()=>showToast("Currency is Indian Rupee (₹)")} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span className="font-semibold text-[13px] txt-main">Currency</span><span className={`text-[13px] ${muted}`}>₹ INR ▸</span></button>
              <button onClick={()=>showToast("Evenly v2 helps friends split fairly and settle between two people.")} className="w-full flex items-center justify-between p-4 active:bg-white/5"><span className="font-semibold text-[13px] txt-main">About</span><ChevronRight size={16} className="txt-mut"/></button>
            </div>
            <button onClick={()=>{setView("login"); showToast("Logged out");}} className="mt-3 w-full h-[52px] rounded-full glass text-[#A67C3D] font-bold active:scale-[.98]">Log out</button>
          </div>
        )}
        </div>
        {(view==="home"||view==="balances"||view==="profile"||view==="analytics") && (
          <div aria-hidden="true" className="pointer-events-none absolute left-0 right-0 bottom-0 z-30 h-[110px] w-full" style={{background: theme==="dark" ? "linear-gradient(to bottom, rgba(14,13,11,0) 0%, rgba(14,13,11,0.45) 55%, rgba(14,13,11,0.95) 100%)" : "linear-gradient(to bottom, rgba(250,248,244,0) 0%, rgba(250,248,244,0.45) 55%, rgba(250,248,244,0.95) 100%)", backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)", WebkitMaskImage:"linear-gradient(to bottom, transparent 0%, black 45%, black 100%)", maskImage:"linear-gradient(to bottom, transparent 0%, black 45%, black 100%)"}}>
            <div className="absolute top-0 left-0 right-0 h-px" style={{background:"rgba(201,168,106,0.15)"}} />
          </div>
        )}
        {(view==="home"||view==="balances"||view==="profile"||view==="detail"||view==="analytics") && (
          <div className="absolute left-3 right-3 bottom-3 z-40">
            <div className="relative flex items-end justify-between rounded-[28px] px-2 pt-2 pb-2.5 glass">
              <button onClick={()=>setView("home")} className={`nav-btn ${view==="home"||view==="detail"?"active":""} flex flex-col items-center gap-0.5 w-14 py-1 active:scale-95 hover:scale-[1.08] transition-transform bg-transparent`}><Users size={20}/><span className={`text-[10px] ${view==="home"||view==="detail"?"font-extrabold":"font-bold"}`}>Groups</span><span className={`w-1 h-[3px] rounded-full ${view==="home"||view==="detail"?"bg-[#C9A86A]":"bg-transparent"}`}/></button>
              <button onClick={()=>setView("balances")} className={`nav-btn ${view==="balances"?"active":""} flex flex-col items-center gap-0.5 w-14 py-1 active:scale-95 hover:scale-[1.08] transition-transform bg-transparent`}><Wallet size={20}/><span className={`text-[10px] ${view==="balances"?"font-extrabold":"font-bold"}`}>Balances</span><span className={`w-1 h-[3px] rounded-full ${view==="balances"?"bg-[#C9A86A]":"bg-transparent"}`}/></button>
              <span className="w-[54px] shrink-0" aria-hidden="true" />
              <button onClick={()=>setView("analytics")} className={`nav-btn ${view==="analytics"?"active":""} flex flex-col items-center gap-0.5 w-14 py-1 active:scale-95 hover:scale-[1.08] transition-transform bg-transparent`}><BarChart3 size={20}/><span className={`text-[10px] ${view==="analytics"?"font-extrabold":"font-bold"}`}>Analytics</span><span className={`w-1 h-[3px] rounded-full ${view==="analytics"?"bg-[#C9A86A]":"bg-transparent"}`}/></button>
              <button onClick={()=>setView("profile")} className={`nav-btn ${view==="profile"?"active":""} flex flex-col items-center gap-0.5 w-14 py-1 active:scale-95 hover:scale-[1.08] transition-transform bg-transparent`}><User size={20}/><span className={`text-[10px] ${view==="profile"?"font-extrabold":"font-bold"}`}>Profile</span><span className={`w-1 h-[3px] rounded-full ${view==="profile"?"bg-[#C9A86A]":"bg-transparent"}`}/></button>
              <button onClick={()=>setShowActions(true)} aria-label="Quick actions" className="absolute left-1/2 -translate-x-1/2 -top-5 w-[54px] h-[54px] rounded-full bg-gradient-to-br from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408] grid place-items-center shadow-[0_12px_30px_rgba(201,168,106,0.5)] active:scale-90"><Plus size={26}/></button>
            </div>
          </div>
        )}
        {showActions && (
          <div className="absolute inset-0 z-50 flex items-end">
            <button aria-label="Close quick actions" onClick={()=>setShowActions(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
            <div className={`relative w-full rounded-t-[28px] p-5 pb-8 glass txt-main`}>
              <div className="w-10 h-1 rounded-full glass-soft mx-auto mb-4"/>
              <h2 className="font-bold text-[18px] tracking-[0.02em]">What do you want to do?</h2>
              <p className={`text-[12px] mt-1 ${muted}`}>Choose one to continue.</p>
              <button onClick={()=>{ setShowActions(false); setExGroup(group?.id||"goa"); setView("add"); }} className={`mt-4 w-full rounded-[20px] p-4 flex items-center gap-3 text-left active:scale-[.98] ${card}`}>
                <span className="w-10 h-10 rounded-full bg-gradient-to-r from-[#C9A86A] to-[#A67C3D] grid place-items-center text-[#1A1408] font-black text-[18px]">₹</span>
                <span><span className="block text-[14px] font-bold txt-main">Add expense</span><span className={`block text-[12px] ${muted}`}>Add an expense to an existing group</span></span>
                <ChevronRight size={16} className="ml-auto txt-mut"/>
              </button>
              <button onClick={()=>{ setShowActions(false); setView("create"); }} className={`mt-3 w-full rounded-[20px] p-4 flex items-center gap-3 text-left active:scale-[.98] ${card}`}>
                <span className="w-10 h-10 rounded-full glass-soft grid place-items-center txt-main"><Plus size={18}/></span>
                <span><span className="block text-[14px] font-bold txt-main">Create group</span><span className={`block text-[12px] ${muted}`}>Start a new trip, home or friends group</span></span>
                <ChevronRight size={16} className="ml-auto txt-mut"/>
              </button>
              <button onClick={()=>setShowActions(false)} className="mt-4 w-full h-[48px] rounded-full glass font-bold txt-main active:scale-[.98]">Cancel</button>
            </div>
          </div>
        )}
        {inviteOpen && group && (
          <div className="absolute inset-0 z-30 flex items-end">
            <button aria-label="Close invite" onClick={()=>setInviteOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
            <div className={`relative w-full rounded-t-[28px] p-5 pb-8 max-h-[88%] overflow-y-auto no-scrollbar glass txt-main`}>
              <div className="w-10 h-1 rounded-full glass-soft mx-auto mb-4"/>
              <div className="flex items-center justify-between"><h2 className="font-bold text-[18px] tracking-[0.02em]">Invite to {group.name}</h2><button onClick={()=>setInviteOpen(false)} className="w-8 h-8 rounded-full glass grid place-items-center active:scale-90"><X size={16} className="txt-main"/></button></div>
              <p className={`text-[12px] mt-1 ${muted}`}>Share the link or invite by email.</p>
              <label className="block mt-4 text-[12px] font-semibold txt-main">Group invite link</label>
              <div className="flex gap-2 mt-1.5"><input ref={linkRef} readOnly value={`evenly.app/join/${group.code}`} className={`flex-1 h-[48px] rounded-[14px] px-3 text-[13px] ${inputCls}`}/><button onClick={copyLink} className={`h-[48px] px-4 rounded-[14px] font-bold text-[13px] active:scale-95 flex items-center gap-1 ${cta}`}>{copied?<Check size={16}/> :<Copy size={16}/>} {copied?"Copied!":"Copy"}</button></div>
              <button onClick={()=>showToast("WhatsApp share opened")} className="mt-3 w-full h-[48px] rounded-full text-[#A67C3D] font-bold text-[13px] flex items-center justify-center gap-2 active:scale-[.98] glass-soft"><Share2 size={16}/> Share via WhatsApp</button>
              <label className="block mt-5 text-[12px] font-semibold txt-main">Add by email</label>
              <div className="flex gap-2 mt-1.5"><input value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} className={`flex-1 h-[48px] rounded-[14px] px-3 text-[13px] ${inputCls}`} placeholder="friend@example.com"/><button onClick={()=>{ if(!inviteEmail.includes("@")){showToast("Enter a valid email"); return;} setPending([inviteEmail,...pending]); setInviteEmail(""); showToast("Invite sent"); }} className={`h-[48px] px-4 rounded-[14px] font-bold text-[13px] active:scale-95 ${cta}`}>Send invite</button></div>
              {pending.length>0 && <div className="mt-4 space-y-2">{pending.map(p=><div key={p} className={`flex items-center gap-2 rounded-[14px] p-3 ${card}`}><Mail size={15} className="text-[#8A8171]"/><span className="text-[12px] font-medium flex-1 [overflow-wrap:anywhere] txt-main">{p}</span><span className="text-[10px] font-bold text-[#8A8171] glass-soft px-2 py-1 rounded-full">Pending</span></div>)}</div>}
              <button onClick={()=>{setLinkOpen(!linkOpen); showToast(linkOpen?"Link joining off":"Anyone with link can join")}} className={`mt-4 w-full rounded-[16px] p-3.5 flex items-center justify-between active:scale-[.98] ${card}`}><span className="text-left"><span className="block text-[13px] font-semibold txt-main">Anyone with link can join</span><span className={`block text-[11px] ${muted}`}>{linkOpen?"On":"Off"}</span></span><span className={`w-11 h-6 rounded-full p-0.5 flex ${linkOpen?"justify-end bg-gradient-to-r from-[#C9A86A] to-[#A67C3D]":"justify-start glass-soft"}`}><span className="w-5 h-5 bg-[#F5F1E8] rounded-full shadow"/></span></button>
              <button onClick={()=>{setInviteOpen(false); setView("detail");}} className={`mt-4 w-full h-[50px] rounded-full font-bold active:scale-[.98] ${cta}`}>Done</button>
            </div>
          </div>
        )}
        {editingExpense && (
          <div className="absolute inset-0 z-30 flex items-end">
            <button aria-label="Close edit expense" onClick={()=>setEditingExpense(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
            <div className={`relative w-full rounded-t-[28px] p-5 pb-8 max-h-[88%] overflow-y-auto no-scrollbar glass txt-main`}>
              <div className="w-10 h-1 rounded-full glass-soft mx-auto mb-4"/>
              <div className="flex items-center justify-between"><h2 className="font-bold text-[18px] tracking-[0.02em]">Edit expense</h2><button onClick={()=>setEditingExpense(null)} className="w-8 h-8 rounded-full glass grid place-items-center active:scale-90"><X size={16} className="txt-main"/></button></div>
              <label className="block mt-4 text-[12px] font-semibold txt-main">Title</label><input value={editTitle} onChange={e=>setEditTitle(e.target.value)} className={`mt-1.5 w-full h-[48px] rounded-[14px] px-3 text-[13px] ${inputCls}`} placeholder="Title"/>
              <label className="block mt-3 text-[12px] font-semibold txt-main">Amount</label><input type="number" inputMode="decimal" value={editAmount} onChange={e=>setEditAmount(e.target.value)} className={`mt-1.5 w-full h-[48px] rounded-[14px] px-3 text-[13px] ${inputCls}`} placeholder="Amount"/>
              <label className="block mt-3 text-[12px] font-semibold txt-main">Paid by</label><select value={editPayer} onChange={e=>setEditPayer(e.target.value)} className={`mt-1.5 w-full h-[48px] rounded-[14px] px-3 text-[13px] ${inputCls}`}>{(group?.members||ALL).map(m=><option key={m}>{m}</option>)}</select>
              <p className="mt-3 text-[12px] font-semibold txt-main">Split mode</p>
              <div className={`flex p-1 rounded-full mt-1.5 glass`}>{(["Equal","Custom"] as const).map(m=><button key={m} onClick={()=>setEditSplit(m)} className={`flex-1 h-[38px] rounded-full text-[13px] font-bold active:scale-95 ${editSplit===m?"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]":"txt-mut"}`}>{m}</button>)}</div>
              <button onClick={saveEditExpense} className={`mt-4 w-full h-[50px] rounded-full font-bold active:scale-[.98] ${cta}`}>Save</button>
              <button onClick={deleteEditExpense} className="mt-2 w-full h-[50px] rounded-full bg-[#A67E6A] text-white font-bold text-[13px] active:scale-[.98] flex items-center justify-center gap-2"><Trash2 size={16}/> Delete expense</button>
            </div>
          </div>
        )}
        {confirmAction && group && (
          <div className="absolute inset-0 z-40 flex items-center justify-center px-5">
            <button aria-label="Close confirm" onClick={()=>setConfirmAction(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
            <div className={`relative w-full rounded-[24px] p-5 glass txt-main`}>
              <h2 className="font-bold text-[17px] [overflow-wrap:anywhere]">{confirmAction==="delete" ? `Delete ${group.name}?` : `Leave ${group.name}?`}</h2>
              <p className={`text-[13px] mt-2 leading-relaxed ${muted}`}>{confirmAction==="delete" ? `Delete ${group.name}? This removes all its expenses.` : `You will no longer see this group in your list.`}</p>
              <div className="flex gap-2 mt-5"><button onClick={()=>setConfirmAction(null)} className="flex-1 h-[48px] rounded-full glass font-bold text-[13px] active:scale-95 txt-main">Cancel</button><button onClick={confirmAction==="delete"?deleteGroup:leaveGroup} className={`flex-1 h-[48px] rounded-full font-bold text-[13px] active:scale-95 ${confirmAction==="delete"?"bg-[#A67E6A] text-white":"bg-gradient-to-r from-[#C9A86A] via-[#B8935A] to-[#A67C3D] text-[#1A1408]"}`}>{confirmAction==="delete"?"Delete":"Leave"}</button></div>
            </div>
          </div>
        )}
        {toast && <div className="absolute left-1/2 -translate-x-1/2 bottom-[92px] z-50 glass txt-main text-[13px] font-semibold px-4 py-2.5 rounded-full shadow-xl whitespace-nowrap max-w-[92%] overflow-hidden text-ellipsis">{toast}</div>}
      </div>
    </div>
  );
}
