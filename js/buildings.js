const BUILDING_CATEGORIES=["buildings","traps","buildings2","traps2"];
function extractBuildingItems(json){
 const out=[];
 BUILDING_CATEGORIES.forEach(category=>{const src=Array.isArray(json[category])?json[category]:[];src.forEach(item=>{if(!item||item.data===undefined)return;const id=String(item.data),level=Number(item.lvl??item.level??0);const rawCount=Number(item.cnt??item.count??item.quantity??1);const count=Number.isFinite(rawCount)&&rawCount>0?rawCount:1;const meta=buildingMetaMapping[id]||{};out.push({id,name:getName(id),category,categoryName:categories[category],village:villageOf[category],level:Number.isFinite(level)?level:0,count,assetName:assetMapping[id]||meta.name||mapping[id]||"",staticType:meta.type||"",staticVillage:meta.village||"",isTrap:category==="traps"||category==="traps2"});});});
 const merged=new Map();out.forEach(x=>{const key=x.category+":"+x.id;if(!merged.has(key))merged.set(key,{...x,count:0,levels:{}});const group=merged.get(key);group.count+=x.count;const lv=String(x.level||0);group.levels[lv]=(group.levels[lv]||0)+x.count;if(x.level>group.level)group.level=x.level;});
 return [...merged.values()];
}
function selectBuildingVillage(village){buildingVillage=village;renderBuildings(currentAccount());}
function setBuildingFilter(filter){buildingFilter=filter;document.querySelectorAll("[data-building-filter]").forEach(b=>b.classList.toggle("active",b.dataset.buildingFilter===filter));renderBuildings(currentAccount());}
function buildingKindFor(item){
 if(item.isTrap)return "trap";
 const meta=buildingMetaMapping[String(item.id)]||{};
 const raw=String(meta.type||meta.kind||meta.category||meta.building_type||item.staticType||"").toLowerCase().replace(/[ _-]/g,"");
 if(meta.isDefense===true||meta.is_defense===true||meta.defense===true||raw==="defense"||raw==="defence"||raw==="defensive")return "defense";
 if(meta.isTrap===true||meta.is_trap===true||raw==="trap"||raw==="traps")return "trap";
 if(raw)return "other";
 return "unknown";
}
function buildingMissingFromMaxLevel(item){
 if(!maxLevelStaticData||typeof maxLevelSourceEntries!=="function")return false;
 const entries=maxLevelSourceEntries(maxLevelStaticData,buildingVillage);
 const id=String(item.id??"");
 if(entries.some(x=>String(x.id)===id&&(x.sourceCategory==="buildings"||x.sourceCategory==="traps")))return false;
 const normalize=value=>String(value??"").toLowerCase().replace(/[^a-z0-9가-힣]/g,"");
 const names=[item.name,item.assetName].map(normalize).filter(Boolean);
 return !entries.some(x=>(x.sourceCategory==="buildings"||x.sourceCategory==="traps")&&
  [x.name,x.english,x.assetName].some(value=>names.includes(normalize(value))));
}
function renderBuildings(account){
 const list=document.getElementById("buildingList");if(!list||!account)return;
 const all=(account.buildingItems||[]).filter(x=>x.village===buildingVillage);const q=(document.getElementById("buildingSearch")?.value||"").trim().toLowerCase();
 document.getElementById("buildingMainTab")?.classList.toggle("active",buildingVillage==="main");document.getElementById("buildingBuilderTab")?.classList.toggle("active",buildingVillage==="builder");
 document.getElementById("buildingAccountLabel").textContent=account.name+" · "+(buildingVillage==="main"?"본마을":"장인기지")+" 건물 및 함정";
 const defenses=all.filter(x=>buildingKindFor(x)==="defense"),traps=all.filter(x=>buildingKindFor(x)==="trap");document.getElementById("buildingTotal").textContent=all.length;document.getElementById("buildingCount").textContent=all.reduce((n,x)=>n+(Number(x.count)||1),0);document.getElementById("buildingDefense").textContent=defenses.reduce((n,x)=>n+(Number(x.count)||1),0);document.getElementById("buildingTraps").textContent=traps.reduce((n,x)=>n+(Number(x.count)||1),0);
 const filtered=all.filter(x=>{const kind=buildingKindFor(x);const match=buildingFilter==="all"||(buildingFilter==="trap"&&kind==="trap")||(buildingFilter==="defense"&&kind==="defense")||(buildingFilter==="other"&&kind!=="trap"&&kind!=="defense");const text=[x.id,x.name,x.assetName,x.categoryName].join(" ").toLowerCase();return match&&(!q||text.includes(q));}).sort((a,b)=>Number(b.level)-Number(a.level)||a.name.localeCompare(b.name,"ko"));
 list.innerHTML="";if(!all.length){list.innerHTML='<div class="building-empty">이 계정의 건물 데이터가 없습니다.<br>계정 선택 탭에서 게임 JSON을 다시 가져와 주세요.</div>';return;}if(!filtered.length){list.innerHTML='<div class="building-empty">검색 결과가 없습니다.</div>';return;}
 const grid=document.createElement("div");grid.className="building-grid";filtered.forEach(item=>{const kind=buildingKindFor(item);const card=document.createElement("div");card.className="building-card"+(kind==="trap"?" trap":kind==="defense"?" defense":"");const iconItem={name:item.name,englishName:item.assetName,assetName:item.assetName,category:item.category,level:item.level,fallbackIcon:kind==="trap"?"💣":kind==="defense"?"🛡️":"🏰",alt:item.name};card.appendChild(makeIcon(iconItem));const main=document.createElement("div");main.className="building-card-main";const name=document.createElement("div");name.className="building-card-name";const missingFromMaxLevel=buildingMissingFromMaxLevel(item);if(missingFromMaxLevel)name.classList.add("building-maxlevel-missing");name.textContent=item.name;const en=document.createElement("div");en.className="building-card-en";en.textContent=(kind==="defense"?"방어 시설":kind==="trap"?"함정":kind==="unknown"?"분류 미확인":"일반 건물")+" · "+item.categoryName+(item.assetName?" · "+item.assetName:" · 이름 매핑 확인 필요");if(missingFromMaxLevel)en.textContent+=" · 만렙표 미등록";const meta=document.createElement("div");meta.className="building-card-meta";[["총 "+item.count+"개","level"],["ID "+item.id,""]].forEach(([v,c])=>{const chip=document.createElement("span");chip.className="building-chip "+c;chip.textContent=v;meta.appendChild(chip);});
 const levelDetails=document.createElement("div");levelDetails.className="building-card-meta building-level-breakdown";if(item.levels&&Object.keys(item.levels).length){Object.entries(item.levels).sort((a,b)=>Number(b[0])-Number(a[0])).forEach(([lv,cnt])=>{const chip=document.createElement("span");chip.className="building-chip";chip.textContent="Lv."+lv+" · "+cnt+"개";levelDetails.appendChild(chip);});}else{const chip=document.createElement("span");chip.className="building-chip";chip.textContent="레벨별 수량은 JSON 재가져오기 필요";levelDetails.appendChild(chip);}main.append(name,en,meta,levelDetails);card.appendChild(main);grid.appendChild(card);});list.appendChild(grid);
}
