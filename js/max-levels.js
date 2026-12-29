/* 회관 레벨별 최대 레벨표 — ClashKing static_data.json 기반 */
const MAXLEVEL_DATA_URL=STATIC_DATA_URL;
const MAXLEVEL_CATEGORIES=[
 {key:"buildings",label:"건물",keys:["buildings"]},
 {key:"traps",label:"함정",keys:["traps"]},
 {key:"troops",label:"병력",keys:["troops","units"]},
 {key:"spells",label:"마법",keys:["spells"]},
 {key:"siege",label:"시즈 머신",keys:["siege_machines","siegeMachines"]},
 {key:"heroes",label:"영웅",keys:["heroes"]},
 {key:"pets",label:"펫",keys:["pets"]},
 {key:"equipment",label:"영웅 장비",keys:["equipment"]}
];
let maxLevelStaticData=null;
let maxLevelLoading=null;
let maxLevelVillage="main";
let maxLevelFilter="all";
function maxLevelGetId(item){return String(item?._id??item?.dataId??item?.data_id??item?.id??"");}
function maxLevelGetHall(item){return Number(item?.required_townhall??item?.requiredTownHall??item?.required_town_hall??item?.townhall_level??item?.townHallLevel??0);}
function maxLevelIsBuilder(item){
 const v=String(item?.village??item?.village_type??item?.villageType??"").toLowerCase();
 return v.includes("builder")||v.includes("builderbase")||v==="bh";
}
function maxLevelAllowed(item,hall){
 const levels=Array.isArray(item?.levels)?item.levels:[];
 if(!levels.length){
  const req=maxLevelGetHall(item);
  const cap=Number(item?.max_level??item?.maxLevel??item?.level??0);
  return cap>0&&(!req||req<=hall)?cap:0;
 }
 let max=0;
 levels.forEach(level=>{
  const lv=Number(level?.level??level?.lvl??0);
  if(!Number.isFinite(lv)||lv<=0)return;
  const req=maxLevelGetHall(level);
  if(!req||req<=hall)max=Math.max(max,lv);
 });
 return max;
}
function maxLevelNormalizeName(value){return String(value??"").toLowerCase().replace(/[^a-z0-9가-힣]/g,"");}
function maxLevelCurrentLevel(account,item,category){
 const aliases={
  buildings:["buildings"],traps:["traps"],troops:["troops","units"],spells:["spells"],
  siege:["troops","siege_machines","siegeMachines"],heroes:["heroes"],pets:["pets"],
  equipment:["heroEquipment","hero_equipment","equipment"]
 };
 const keys=aliases[category]||[category], wantedId=maxLevelGetId(item);
 const wantedNames=[item?.name,item?.Name,mapping[wantedId]].map(maxLevelNormalizeName).filter(Boolean);
 let found=[];
 keys.forEach(key=>{
  const arr=account?.[key];
  if(!Array.isArray(arr))return;
  arr.forEach(entry=>{
   if(!entry)return;
   const entryId=maxLevelGetId(entry);
   const entryName=maxLevelNormalizeName(entry.name??entry.Name??entry.displayName);
   if((wantedId&&entryId===wantedId)||(entryName&&wantedNames.includes(entryName))){
    const level=Number(entry.level??entry.lvl??entry.currentLevel??entry.current_level);
    if(Number.isFinite(level)&&level>0)found.push(level);
   }
  });
 });
 return found.length?Math.max(...found):0;
}
function maxLevelSourceEntries(data,village){
 const out=[];
 MAXLEVEL_CATEGORIES.forEach(cat=>{
  cat.keys.forEach(key=>{
   const arr=data?.[key];
   if(!Array.isArray(arr))return;
   arr.forEach(item=>{
    if(!item||maxLevelIsBuilder(item)!==(village==="builder"))return;
    if(item.is_seasonal===true||item.isSeasonal===true||item.seasonal===true)return;
    const id=maxLevelGetId(item);if(!id)return;
    const max=maxLevelAllowed(item,village==="builder"?Number(currentAccount()?.builderHallLevel)||1:Number(currentAccount()?.mainHallLevel)||1);
    if(max<=1)return;
    let category=cat.label;
    if(cat.key==="troops"&&(item.is_siege_machine||item.isSiegeMachine))category="시즈 머신";
    const name=mapping[id]||item.name||item.Name||("ID "+id);
    out.push({id,name,max,category,english:item.name||item.Name||"",assetName:assetMapping[id]||item.name||item.Name||"",key:cat.key,iconCategory:cat.key==="troops"?"units":cat.key,sourceCategory:cat.key});
   });
  });
 });
 const seen=new Set();
 return out.filter(x=>{const k=x.category+":"+x.id;if(seen.has(k))return false;seen.add(k);return true;})
  .sort((a,b)=>MAXLEVEL_CATEGORIES.findIndex(c=>c.label===a.category)-MAXLEVEL_CATEGORIES.findIndex(c=>c.label===b.category)||a.name.localeCompare(b.name,"ko"));
}
async function loadMaxLevelData(force=false){
 const list=document.getElementById("maxLevelList");
 if(maxLevelStaticData&&!force){if(list&&currentAccount())renderMaxLevels(currentAccount());return true;}
 if(maxLevelLoading&&!force)return maxLevelLoading;
 maxLevelLoading=(async()=>{
  try{
   if(list)list.innerHTML='<div class="maxlevel-empty">최대 레벨 데이터를 불러오는 중...</div>';
   const response=await fetch(MAXLEVEL_DATA_URL,{cache:force?"reload":"default"});
   if(!response.ok)throw new Error("게임 데이터 연결 실패 (HTTP "+response.status+")");
   const data=await response.json();
   maxLevelStaticData=data;
   if(list&&currentAccount())renderMaxLevels(currentAccount());
   return true;
  }catch(error){
   if(list)list.innerHTML='<div class="maxlevel-empty">만렙 데이터 연결 실패: '+String(error.message||error)+'<br>잠시 후 데이터 갱신을 눌러주세요.</div>';
   return false;
  }finally{maxLevelLoading=null;}
 })();
 return maxLevelLoading;
}
function selectMaxLevelVillage(village){
 maxLevelVillage=village==="builder"?"builder":"main";
 maxLevelFilter="all";
 renderMaxLevels(currentAccount());
}
function setMaxLevelFilter(filter){
 maxLevelFilter=filter;
 renderMaxLevels(currentAccount());
}
function renderMaxLevels(account){
 const list=document.getElementById("maxLevelList");if(!list||!account)return;
 const hall=maxLevelVillage==="builder"?Number(account.builderHallLevel)||0:Number(account.mainHallLevel)||0;
 document.getElementById("maxLevelMainTab")?.classList.toggle("active",maxLevelVillage==="main");
 document.getElementById("maxLevelBuilderTab")?.classList.toggle("active",maxLevelVillage==="builder");
 document.getElementById("maxLevelAccountLabel").textContent=account.name+" · "+(maxLevelVillage==="builder"?"장인회관":"마을회관")+" "+(hall||"레벨 미확인")+" 기준";
 document.getElementById("maxLevelHall").textContent=hall?(maxLevelVillage==="builder"?"BH":"TH")+hall:"-";
 if(!hall){list.innerHTML='<div class="maxlevel-empty">계정 JSON에서 '+(maxLevelVillage==="builder"?"장인회관":"마을회관")+' 레벨을 확인할 수 없습니다.</div>';document.getElementById("maxLevelKinds").textContent="0";return;}
 if(!maxLevelStaticData){list.innerHTML='<div class="maxlevel-empty">게임 데이터 연결을 기다리는 중입니다.</div>';loadMaxLevelData();return;}
 const entries=maxLevelSourceEntries(maxLevelStaticData,maxLevelVillage);
 const q=(document.getElementById("maxLevelSearch")?.value||"").trim().toLowerCase();
 const categories=[...new Set(entries.map(x=>x.category))];
 const filters=document.getElementById("maxLevelFilters");filters.innerHTML="";
 [["all","전체"],...categories.map(x=>[x,x])].forEach(([value,label])=>{
  const button=document.createElement("button");button.type="button";button.textContent=label;button.classList.toggle("active",maxLevelFilter===value);
  button.addEventListener("click",()=>setMaxLevelFilter(value));filters.appendChild(button);
 });
 const filtered=entries.filter(x=>(maxLevelFilter==="all"||x.category===maxLevelFilter)&&(!q||[x.name,x.english,x.id,x.category].join(" ").toLowerCase().includes(q)));
 document.getElementById("maxLevelKinds").textContent=filtered.length.toLocaleString("ko-KR");
 document.getElementById("maxLevelSource").textContent="실시간";
 list.innerHTML="";
 if(!filtered.length){list.innerHTML='<div class="maxlevel-empty">표시할 항목이 없습니다. (최대 레벨 1인 항목은 제외됩니다.)</div>';return;}
 const groups=new Map();filtered.forEach(x=>{if(!groups.has(x.category))groups.set(x.category,[]);groups.get(x.category).push(x);});
 groups.forEach((items,category)=>{
  const section=document.createElement("section");section.className="maxlevel-group";
  const heading=document.createElement("div");heading.className="maxlevel-group-title";heading.textContent=category+" · "+items.length+"개";
  const wrap=document.createElement("div");wrap.className="maxlevel-table-wrap";
  const table=document.createElement("table");table.className="maxlevel-table";
  table.innerHTML="<thead><tr><th>항목</th><th>내 레벨</th><th>최대 레벨</th><th>진행률</th></tr></thead>";
  const tbody=document.createElement("tbody");
  items.forEach(item=>{const tr=document.createElement("tr");const name=document.createElement("td");name.className="maxlevel-name-cell";const icon=makeIcon({name:item.name,englishName:item.assetName,assetName:item.assetName,category:item.iconCategory,level:1,fallbackIcon:item.category==="건물"?"🏰":item.category==="함정"?"💣":item.category==="영웅"?"👑":item.category==="펫"?"🐾":item.category==="마법"?"✨":"⚔",alt:item.name});icon.classList.add("maxlevel-icon");name.appendChild(icon);const details=document.createElement("span");details.className="maxlevel-name-details";const title=document.createElement("span");title.className="maxlevel-name-title";title.textContent=item.name;const id=document.createElement("small");id.className="maxlevel-id";id.textContent="ID "+item.id;details.append(title,id);name.appendChild(details);const current=maxLevelCurrentLevel(account,item,item.sourceCategory);const mine=document.createElement("td");mine.className="maxlevel-current";mine.textContent=current?"Lv. "+current:"-";const max=document.createElement("td");max.className="maxlevel-max";max.textContent="Lv. "+item.max;const progress=document.createElement("td");progress.className="maxlevel-progress";const percent=current?Math.min(100,Math.round(current/item.max*100)):0;progress.textContent=current?percent+"%":"-";if(current){const bar=document.createElement("span");bar.className="maxlevel-progress-bar";const fill=document.createElement("i");fill.style.width=percent+"%";bar.appendChild(fill);progress.appendChild(bar);}tr.append(name,mine,max,progress);tbody.appendChild(tr);});
  table.appendChild(tbody);wrap.appendChild(table);section.append(heading,wrap);list.appendChild(section);
 });
}
