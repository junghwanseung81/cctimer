/* 회관 레벨별 최대 레벨표 */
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
// 구역별 접힘 상태는 검색·필터·회관 전환 후에도 유지합니다.
const maxLevelGroupExpandedState=new Map();
function maxLevelGetId(item){return String(item?.dataId??item?.data_id??item?.data??item?.id??item?._id??"");}
function maxLevelSuperTroopActive(account,item){const ids=(account?.superTroopActiveIds||[]).map(String);const original=item?.super_troop?.original_id??item?.superTroop?.originalId??item?.original_id;return ids.includes(String(maxLevelGetId(item)))||(original!==undefined&&ids.includes(String(original)));}
function maxLevelGetHall(item){return Number(item?.required_townhall??item?.requiredTownHall??item?.required_town_hall??item?.townhall_level??item?.townHallLevel??0);}
function maxLevelIsBuilder(item){
 const v=String(item?.village??item?.village_type??item?.villageType??"").toLowerCase();
 return v.includes("builder")||v.includes("builderbase")||v==="bh";
}
function maxLevelAllowed(item,hall){
 // Firecracker Tower는 TH19에서 해금되므로 별도 처리합니다.
 if(maxLevelGetId(item)==="1000108"&&hall<19)return 0;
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
// 계정 JSON은 화면을 그릴 때마다 반복 순회하지 않도록 ID/이름 인덱스를 캐시합니다.
const maxLevelAccountIndexes=new WeakMap();
const maxLevelEntriesCache=new WeakMap();
function maxLevelGetAccountIndex(account){
 let cached=maxLevelAccountIndexes.get(account);
 if(cached)return cached;
 const building={main:{buildings:new Set(),traps:new Set(),buildingNames:new Set(),trapNames:new Set()},builder:{buildings:new Set(),traps:new Set(),buildingNames:new Set(),trapNames:new Set()}};
 (account.buildingItems||[]).forEach(x=>{
  const village=x.village==="builder"?"builder":"main";
  const category=String(x.category||"").startsWith("traps")?"traps":"buildings";
  const idSet=building[village][category],nameSet=building[village][category==="traps"?"trapNames":"buildingNames"];
  if(x.id!==undefined)idSet.add(String(x.id));
  const name=maxLevelNormalizeName(x.name);if(name)nameSet.add(name);
 });
 const levels={};
 const aliases={troops:["troopLevels","troops","units","units2","siege_machines","siegeMachines"],spells:["spellLevels","spells"],siege:["troopLevels","troops","units","siege_machines","siegeMachines"],heroes:["heroLevels","heroes"],pets:["petLevels","pets"],equipment:["equipmentLevels","heroEquipment","hero_equipment","equipment"]};
 Object.entries(aliases).forEach(([category,keys])=>{
  const map=new Map();
  keys.forEach(key=>(Array.isArray(account[key])?account[key]:[]).forEach(entry=>{
   if(!entry)return;
   const village=entry.village==="builder"?"builder":"main";
   const id=String(entry.id??entry.data??entry.dataId??entry.data_id??entry._id??"");
   const name=maxLevelNormalizeName(entry.name??entry.Name??entry.displayName);
   const level=Number(entry.level??entry.lvl??entry.currentLevel??entry.current_level);
   if(!Number.isFinite(level)||level<=0)return;
   if(id){const k=village+":"+id;map.set(k,Math.max(map.get(k)||0,level));}
   if(name){const k=village+":name:"+name;map.set(k,Math.max(map.get(k)||0,level));}
  }));
  levels[category]=map;
 });
 cached={building,levels};maxLevelAccountIndexes.set(account,cached);return cached;
}
function maxLevelHasBuildingInJSON(account,item,category){
 const id=String(maxLevelGetId(item)),name=maxLevelNormalizeName(item?.name??item?.Name??mapping[id]??"");
 if(category==="spells"){
  const entries=[...(Array.isArray(account.spellLevels)?account.spellLevels:[]),...(Array.isArray(account.spells)?account.spells:[])];
  return entries.some(entry=>{
   if(!entry)return false;
   const entryId=String(entry.id??entry.data??entry.dataId??entry.data_id??entry._id??"");
   const entryName=maxLevelNormalizeName(entry.name??entry.Name??entry.displayName??"");
   return (entryId!==""&&entryId===id)||(!!name&&entryName===name);
  });
 }
 if(category!=="buildings"&&category!=="traps")return true;
 const index=maxLevelGetAccountIndex(account).building[maxLevelVillage];
 const isTrap=category==="traps",ids=isTrap?index.traps:index.buildings;
 const names=isTrap?index.trapNames:index.buildingNames;
 return ids.has(id)||(!!name&&names.has(name));
}
function maxLevelCurrentInfo(account,item,category){
 const id=maxLevelGetId(item),name=maxLevelNormalizeName(item?.name??item?.Name??mapping[id]??"");
 const village=maxLevelVillage,index=maxLevelGetAccountIndex(account);
 if(category==="buildings"||category==="traps"){
  const b=index.building[village],isTrap=category==="traps";
  const matches=(account.buildingItems||[]).filter(x=>x.village===village&&(isTrap?String(x.category||"").startsWith("traps"):String(x.category||"").startsWith("buildings"))&&(String(x.id)===id||(name&&maxLevelNormalizeName(x.name)===name)));
  if(!matches.length)return {level:0,label:"-",percent:null};
  const levels={};
  matches.forEach(x=>{
   const distribution=x.levels&&typeof x.levels==="object"?x.levels:{[String(Number(x.level)||0)]:Number(x.count)||1};
   Object.entries(distribution).forEach(([lv,count])=>{const n=Number(lv),cnt=Number(count)||0;if(n>0&&cnt>0)levels[n]=(levels[n]||0)+cnt;});
  });
  const entries=Object.entries(levels).map(([lv,count])=>({level:Number(lv),count}));
  if(!entries.length)return {level:0,label:"-",percent:null};
  const highest=Math.max(...entries.map(x=>x.level)),total=entries.reduce((n,x)=>n+x.count,0);
  const weighted=entries.reduce((n,x)=>n+x.level*x.count,0);
  const label=entries.sort((a,b)=>b.level-a.level).map(x=>"Lv."+x.level+(total>1?" ×"+x.count:"")).join(", ");
  return {level:highest,label,percent:Math.min(100,Math.round(weighted/(total*item.max)*100))};
 }
 // 마법은 JSON의 spells 배열을 별도 보유하므로, 저장된 원본 배열도 직접 확인해 ID/이름 매칭을 보강합니다.
 if(category==="spells"){
  const candidates=[...(Array.isArray(account.spellLevels)?account.spellLevels:[]),...(Array.isArray(account.spells)?account.spells:[])];
  const matched=candidates.filter(entry=>{
   if(!entry)return false;
   const entryId=String(entry.id??entry.data??entry.dataId??entry.data_id??entry._id??"");
   const entryName=maxLevelNormalizeName(entry.name??entry.Name??entry.displayName??"");
   return (entryId!==""&&entryId===id)||(name!==""&&entryName===name);
  });
  const spellLevel=matched.reduce((highest,entry)=>{
   const value=Number(entry.level??entry.lvl??entry.currentLevel??entry.current_level??0);
   return Number.isFinite(value)&&value>highest?value:highest;
  },0);
  if(spellLevel>0)return {level:spellLevel,label:"Lv. "+spellLevel,percent:Math.min(100,Math.round(spellLevel/item.max*100))};
 }
 const map=index.levels[category]||new Map(),key=village+":"+id,nameKey=village+":name:"+name;
 const level=Math.max(map.get(key)||0,name?map.get(nameKey)||0:0);
 return level>0?{level,label:"Lv. "+level,percent:Math.min(100,Math.round(level/item.max*100))}:{level:0,label:"-",percent:null};
}
function maxLevelSourceEntries(data,village,hall){
 let byHall=maxLevelEntriesCache.get(data);
 if(!byHall){byHall={};maxLevelEntriesCache.set(data,byHall);}
 const cacheKey=village+":"+hall;
 if(byHall[cacheKey])return byHall[cacheKey];
 const out=[];
 MAXLEVEL_CATEGORIES.forEach(cat=>{
  cat.keys.forEach(key=>{
   const arr=data?.[key];
   if(!Array.isArray(arr))return;
   arr.forEach(item=>{
    if(!item||maxLevelIsBuilder(item)!==(village==="builder"))return;
    if(item.is_seasonal===true||item.isSeasonal===true||item.seasonal===true)return;
    const id=maxLevelGetId(item);if(!id)return;
    const external=maxLevelExternalByHall.get(maxLevelExternalKey(village,hall));
    const override=external?.overrides?.get(id);
    const max=override?.max||maxLevelAllowed(item,hall);
    if(max<=1&&cat.key!=="spells")return;
    let category=cat.label;
    if(cat.key==="troops"&&(item.is_siege_machine||item.isSiegeMachine))category="시즈 머신";
    const name=mapping[id]||item.name||item.Name||("ID "+id);
    out.push({id,name,max,category,english:item.name||item.Name||"",assetName:assetMapping[id]||item.name||item.Name||"",key:cat.key,iconCategory:cat.key==="troops"?"units":cat.key,sourceCategory:cat.key,isSuperTroop:!!(item.super_troop||item.superTroop),superTroopOriginalId:item.super_troop?.original_id??item.superTroop?.originalId??null});
   });
  });
 });
 const seen=new Set();
 const result=out.filter(x=>{const k=x.category+":"+x.id;if(seen.has(k))return false;seen.add(k);return true;})
  .sort((a,b)=>MAXLEVEL_CATEGORIES.findIndex(c=>c.label===a.category)-MAXLEVEL_CATEGORIES.findIndex(c=>c.label===b.category)||a.name.localeCompare(b.name,"ko"));
 byHall[cacheKey]=result;return result;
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
   if(typeof renderBuildings==="function"&&currentAccount())renderBuildings(currentAccount());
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
 document.getElementById("maxLevelAccountLabel").textContent=getAccountDisplayName(account)+" · "+(maxLevelVillage==="builder"?"장인회관":"마을회관")+" "+(hall||"레벨 미확인")+" 기준";
 document.getElementById("maxLevelHall").textContent=hall?(maxLevelVillage==="builder"?"BH":"TH")+hall:"-";
 if(!hall){list.innerHTML='<div class="maxlevel-empty">계정 JSON에서 '+(maxLevelVillage==="builder"?"장인회관":"마을회관")+' 레벨을 확인할 수 없습니다.</div>';document.getElementById("maxLevelKinds").textContent="0";return;}
 if(!maxLevelStaticData){list.innerHTML='<div class="maxlevel-empty">게임 데이터 연결을 기다리는 중입니다.</div>';loadMaxLevelData();return;}
 const externalKey=maxLevelExternalKey(maxLevelVillage,hall);
 const entries=maxLevelSourceEntries(maxLevelStaticData,maxLevelVillage,hall);
 const q=(document.getElementById("maxLevelSearch")?.value||"").trim().toLowerCase();
 const categories=[...new Set(entries.map(x=>x.category))];
 const filters=document.getElementById("maxLevelFilters");filters.innerHTML="";
 [["all","전체"],...categories.map(x=>[x,x])].forEach(([value,label])=>{
  const button=document.createElement("button");button.type="button";button.textContent=label;button.classList.toggle("active",maxLevelFilter===value);
  button.addEventListener("click",()=>setMaxLevelFilter(value));filters.appendChild(button);
 });
 const filtered=entries.filter(x=>(maxLevelFilter==="all"||x.category===maxLevelFilter)&&(!q||[x.name,x.english,x.id,x.category].join(" ").toLowerCase().includes(q)));
 const allGuide=document.getElementById("maxLevelAllGuide");
 if(allGuide)allGuide.hidden=maxLevelFilter!=="all"||!filtered.length;
 document.getElementById("maxLevelKinds").textContent=filtered.length.toLocaleString("ko-KR");
 document.getElementById("maxLevelSource").textContent="게임 건물정보·JSON 연동";
 list.innerHTML="";
 if(!filtered.length){list.innerHTML='<div class="maxlevel-empty">표시할 항목이 없습니다. (최대 레벨 1인 항목은 제외됩니다.)</div>';return;}
 const groupOrder=["건물","함정","유닛","마법","기타"];
 const groupName=item=>item.sourceCategory==="buildings"?"건물":item.sourceCategory==="traps"?"함정":item.sourceCategory==="troops"||item.sourceCategory==="siege"||item.sourceCategory==="heroes"||item.sourceCategory==="pets"||item.sourceCategory==="equipment"?"유닛":item.sourceCategory==="spells"?"마법":"기타";
 const groups=new Map();
 filtered.forEach(x=>{const key=groupName(x);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x);});
 [...groups.keys()].sort((a,b)=>groupOrder.indexOf(a)-groupOrder.indexOf(b)).forEach(category=>{
  const items=groups.get(category);
  // 현재 레벨이 확인되는 항목을 위에, JSON에 없는 항목은 아래에 배치합니다.
  items.sort((a,b)=>{
   const aHas=maxLevelCurrentInfo(account,a,a.sourceCategory).level>0?1:0;
   const bHas=maxLevelCurrentInfo(account,b,b.sourceCategory).level>0?1:0;
   return bHas-aHas||a.name.localeCompare(b.name,"ko");
  });
  const section=document.createElement("section");section.className="maxlevel-group";
  const knownCount=items.filter(x=>maxLevelCurrentInfo(account,x,x.sourceCategory).level>0).length;
  const groupStateKey=maxLevelVillage+":"+(maxLevelFilter==="all"?"all":"single")+":"+category;
  const heading=document.createElement("button");heading.type="button";heading.className="maxlevel-group-title";
  heading.setAttribute("aria-controls","maxlevel-table-"+groupStateKey.replace(/[^a-z0-9_-]/gi,"-"));
  const headingLabel=document.createElement("span");headingLabel.textContent=category+" · "+items.length+"개 (내 레벨 확인 "+knownCount+"개)";
  const headingIcon=document.createElement("span");headingIcon.className="maxlevel-group-toggle-icon";
  const wrap=document.createElement("div");wrap.className="maxlevel-table-wrap";wrap.id=heading.getAttribute("aria-controls");
  // 전체 분류에서는 모든 구역을 접고, 개별 분류에서는 해당 구역을 펼쳐 보여줍니다.
  const initiallyExpanded=maxLevelGroupExpandedState.has(groupStateKey)
   ?maxLevelGroupExpandedState.get(groupStateKey)
   :maxLevelFilter!=="all";
  wrap.hidden=!initiallyExpanded;
  heading.setAttribute("aria-expanded",String(initiallyExpanded));
  headingIcon.textContent=initiallyExpanded?"접기":"열기";
  heading.append(headingLabel,headingIcon);
  heading.addEventListener("click",()=>{
   const expanded=wrap.hidden;
   maxLevelGroupExpandedState.set(groupStateKey,expanded);
   wrap.hidden=!expanded;
   heading.setAttribute("aria-expanded",String(expanded));
   headingIcon.textContent=expanded?"접기":"열기";
  });
  const table=document.createElement("table");table.className="maxlevel-table";
  table.innerHTML="<thead><tr><th>항목</th><th>내 레벨</th><th>최대 레벨</th><th>진행률</th></tr></thead>";
  const tbody=document.createElement("tbody");
  let missingDividerAdded=false;
  items.forEach(item=>{
   const hasCurrent=maxLevelCurrentInfo(account,item,item.sourceCategory).level>0;
   if(!hasCurrent&&!missingDividerAdded){
    missingDividerAdded=true;
    const divider=document.createElement("tr");divider.className="maxlevel-missing-divider";
    const cell=document.createElement("td");cell.colSpan=4;cell.textContent="아래 항목은 JSON에서 내 레벨을 찾지 못함";divider.appendChild(cell);tbody.appendChild(divider);
   }
   const tr=document.createElement("tr");if(!hasCurrent)tr.classList.add("maxlevel-no-current");const name=document.createElement("td");name.className="maxlevel-name-cell";const icon=makeIcon({id:item.id,name:item.name,englishName:item.assetName,assetName:item.assetName,category:item.iconCategory,level:1,hideFallback:true,alt:item.name});icon.classList.add("maxlevel-icon");if(icon.querySelector("img"))name.appendChild(icon);const details=document.createElement("span");details.className="maxlevel-name-details";const title=document.createElement("span");title.className="maxlevel-name-title";title.textContent=item.name;if(item.isSuperTroop){title.classList.add(maxLevelSuperTroopActive(account,item)?"maxlevel-super-active":"maxlevel-super-inactive");}if(!maxLevelHasBuildingInJSON(account,item,item.sourceCategory)){title.classList.add("maxlevel-missing-in-json");title.title=item.sourceCategory==="spells"?"JSON 마법 정보에 없는 항목":"JSON 건물 정보에 없는 항목";}const id=document.createElement("small");id.className="maxlevel-id";id.textContent="ID "+item.id;details.append(title,id);name.appendChild(details);if(item.isSuperTroop){const status=document.createElement("small");status.className="maxlevel-super-status";status.textContent=maxLevelSuperTroopActive(account,item)?"활성화":"비활성화";details.appendChild(status);}const currentInfo=maxLevelCurrentInfo(account,item,item.sourceCategory);if(currentInfo.level>=item.max&&currentInfo.level>0)title.classList.add("maxlevel-is-max");const mine=document.createElement("td");mine.className="maxlevel-current";mine.textContent=currentInfo.label;const max=document.createElement("td");max.className="maxlevel-max";max.textContent="Lv. "+item.max;const progress=document.createElement("td");progress.className="maxlevel-progress";const percent=currentInfo.percent;progress.appendChild(document.createTextNode(percent===null?"-":percent+"%"));if(percent!==null){const bar=document.createElement("span");bar.className="maxlevel-progress-bar";const fill=document.createElement("i");fill.style.width=percent+"%";bar.appendChild(fill);progress.appendChild(bar);}tr.append(name,mine,max,progress);tbody.appendChild(tr);});
  table.appendChild(tbody);wrap.appendChild(table);section.append(heading,wrap);list.appendChild(section);
 });
}


/* 최대 레벨 보완 데이터를 구성합니다. */
const MAXLEVEL_GOBLINS_BASE="https://raw.githubusercontent.com/GoblinsFarm/clash-of-clans-data/main/data/";
const maxLevelExternalByHall=new Map();
const maxLevelExternalLoading=new Map();

function maxLevelExternalKey(village,hall){return (village==="builder"?"builder":"main")+":"+Number(hall);}
function maxLevelCatalog(data,village){
 const out=[];
 MAXLEVEL_CATEGORIES.forEach(cat=>cat.keys.forEach(key=>{
  const arr=data?.[key];if(!Array.isArray(arr))return;
  arr.forEach(item=>{
   if(!item||maxLevelIsBuilder(item)!==(village==="builder"))return;
   const id=maxLevelGetId(item),name=String(item.name??item.Name??assetMapping[id]??"").trim();
   if(id&&name)out.push({id,name,item,category:cat.key});
  });
 }));
 return out;
}
function maxLevelParseCocTools(html,data,village){
 const doc=new DOMParser().parseFromString(html,"text/html");
 const catalog=maxLevelCatalog(data,village);
 const byName=new Map();
 catalog.forEach(x=>{const k=maxLevelNormalizeName(x.name);if(k&&!byName.has(k))byName.set(k,x);});
 const overrides=new Map();
 doc.querySelectorAll("table").forEach(table=>{
  const headers=Array.from(table.querySelectorAll("thead th")).map(x=>x.textContent.trim().toLowerCase());
  let maxIndex=headers.findIndex(x=>x.includes("max")&&(x.includes("lvl")||x.includes("level")));
  if(maxIndex<0)return;
  table.querySelectorAll("tbody tr").forEach(row=>{
   const cells=Array.from(row.querySelectorAll("td"));if(!cells[maxIndex])return;
   const maxMatch=cells[maxIndex].textContent.trim().match(/^\s*(\d+)/);if(!maxMatch)return;
   const max=Number(maxMatch[1]);if(!Number.isFinite(max)||max<=0)return;
   const rowText=cells.map(x=>x.textContent||"").join(" ");
   const normalizedRow=maxLevelNormalizeName(rowText);
   let match=null,bestLength=0;
   catalog.forEach(candidate=>{
    const key=maxLevelNormalizeName(candidate.name);
    if(key.length>bestLength&&key.length>=3&&normalizedRow.includes(key)){match=candidate;bestLength=key.length;}
   });
   if(!match)return;
   overrides.set(match.id,{max,source:"COC.tools"});
  });
 });
 return overrides;
}
async function maxLevelFetchGoblinsFallback(data,village,hall,overrides){
 const files=village==="builder"
  ?["bb_buildings.json","bb_troops.json"]
  :["buildings.json","traps.json","troops.json","spells.json","heroes.json","pets.json","equipment.json"];
 const catalog=maxLevelCatalog(data,village);
 const byName=new Map();
 catalog.forEach(x=>{const k=maxLevelNormalizeName(x.name);if(k&&!byName.has(k))byName.set(k,x);});
 const results=await Promise.all(files.map(async file=>{
  try{const response=await fetch(MAXLEVEL_GOBLINS_BASE+file,{cache:"no-store"});if(!response.ok)return null;return await response.json();}
  catch(error){return null;}
 }));
 let added=0;
 results.filter(Boolean).forEach(dataset=>{
  (dataset.entries||[]).forEach(entry=>{
   const name=maxLevelNormalizeName(entry.name||entry.slug||"");
   const match=byName.get(name);if(!match||overrides.has(match.id))return;
   let cap=0;
   (entry.tables||[]).forEach(table=>{
    (table.records||[]).forEach(record=>{
     const recordHall=Number(record.town_hall??record.builder_hall??record.builder_hall_level??record.hall??0);
     const level=Number(record.level??record.lvl??0);
     if(recordHall>0&&recordHall<=hall&&level>cap)cap=level;
    });
   });
   if(cap>0){
    overrides.set(match.id,{max:cap,source:"Goblins Farm"});
    added++;
   }
  });
 });
 return added;
}
async function maxLevelEnsureExternalOverrides(data,account,village){
 const hall=village==="builder"?Number(account?.builderHallLevel)||0:Number(account?.mainHallLevel)||0;
 if(!hall)return;
 const key=maxLevelExternalKey(village,hall);
 if(maxLevelExternalByHall.has(key))return;
 if(maxLevelExternalLoading.has(key))return maxLevelExternalLoading.get(key);
 const task=(async()=>{
  const overrides=new Map();
  let cocCount=0,goblinsCount=0,cocError="";
  const pageUrl="https://coc.tools/"+(village==="builder"?"bh":"th")+hall;
  try{
   const response=await fetch(pageUrl,{cache:"no-store"});
   if(!response.ok)throw new Error("HTTP "+response.status);
   const html=await response.text();
   const parsed=maxLevelParseCocTools(html,data,village);
   parsed.forEach((value,id)=>overrides.set(id,value));
   cocCount=parsed.size;
   if(!cocCount)throw new Error("COC.tools 페이지에서 Max lvl 표를 찾지 못했습니다.");
  }catch(error){cocError=String(error.message||error);}
  try{goblinsCount=await maxLevelFetchGoblinsFallback(data,village,hall,overrides);}
  catch(error){goblinsCount=0;}
  const source=cocCount&&goblinsCount?"COC.tools + Goblins Farm":cocCount?"COC.tools":goblinsCount?"Goblins Farm 보완":"기본 카탈로그";
  maxLevelExternalByHall.set(key,{overrides,source,cocCount,goblinsCount,cocError});
 }).finally(()=>maxLevelExternalLoading.delete(key));
 maxLevelExternalLoading.set(key,task);
 return task;
}
