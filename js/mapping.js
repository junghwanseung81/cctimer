function collectMappings(obj){
 if(!obj||typeof obj!=="object")return;
 if(Array.isArray(obj)){obj.forEach(collectMappings);return;}
 const id=obj.dataId??obj.data_id??obj.id??obj._id;
 const displayName=obj.name??obj.Name??obj.ko??obj.korean;
 const englishName=obj.en??obj.englishName??obj.english??obj.assetName??obj.asset_name??displayName;
 if(id!==undefined&&/^\d+$/.test(String(id))){
  const key=String(id);
  if(typeof displayName==="string")mapping[key]=displayName;
  if(typeof englishName==="string")assetMapping[key]=englishName;
  buildingMetaMapping[key]={...(buildingMetaMapping[key]||{}),...obj};
 }
 Object.entries(obj).forEach(([key,value])=>{
  if(/^\d+$/.test(key)){
   if(typeof value==="string"){mapping[key]=value;assetMapping[key]=value;}
   else if(value&&typeof value==="object"){
    const dn=value.name??value.Name??value.ko??value.korean??value.en??value.englishName??value.english;
    const en=value.en??value.englishName??value.english??value.assetName??value.asset_name??value.name??value.Name;
    if(typeof dn==="string")mapping[key]=dn;if(typeof en==="string")assetMapping[key]=en;
    buildingMetaMapping[key]={...(buildingMetaMapping[key]||{}),...value};
   }
  }
  if(value&&typeof value==="object")collectMappings(value);
 });
}
async function loadBuildingStaticData(){
 try{
  const r=await fetch(STATIC_DATA_URL,{cache:"no-store"});
  if(!r.ok)throw new Error("ClashKing static data 연결 실패");
  const data=await r.json();
  buildingMetaMapping={...buildingMetaMapping};
  const add=(arr,kind)=>{if(!Array.isArray(arr))return;arr.forEach(item=>{const id=item?._id??item?.dataId??item?.id;if(id===undefined)return;buildingMetaMapping[String(id)]={...(buildingMetaMapping[String(id)]||{}),...item,_sourceKind:kind};if(item.name&&!mapping[String(id)])mapping[String(id)]=item.name;if(item.name&&!assetMapping[String(id)])assetMapping[String(id)]=item.name;});};
  add(data.buildings,"building");add(data.traps,"trap");
  // ClashKing static_data의 각 레벨 build_cost/build_time을 업그레이드 비용표로 자동 변환
  const costRows=[];
  const addCosts=(arr)=>{if(!Array.isArray(arr))return;arr.forEach(item=>{
   const id=String(item?._id??item?.dataId??item?.id??"");
   if(!id||!Array.isArray(item.levels))return;
   const villageRaw=String(item.village||"home").toLowerCase();
   const village=(villageRaw.includes("builder")||villageRaw==="builderbase")?"builder":"main";
   const resourceRaw=String(item.upgrade_resource||item.resource||"").toLowerCase();
   const resource=resourceRaw.includes("dark")?"darkElixir":resourceRaw.includes("elixir")?"elixir":resourceRaw.includes("gold")?"gold":"";
   if(!resource)return;
   item.levels.forEach(levelData=>{
    const level=Number(levelData?.level),cost=Number(levelData?.build_cost),timeSeconds=Number(levelData?.build_time);
    if(Number.isInteger(level)&&level>1&&Number.isFinite(cost)&&Number.isFinite(timeSeconds))
     costRows.push({id,village,level,resource,cost,timeSeconds,name:item.name||"",source:"ClashKing static_data.json"});
   });
  });};
  addCosts(data.buildings);addCosts(data.traps);
  if(costRows.length){
   cctPriorityCosts=cctNormalizeCosts({records:costRows});
   cctPrioritySource="ClashKing static_data.json";
   try{localStorage.setItem(CCT_PRIORITY_DB_KEY,JSON.stringify({records:costRows,source:cctPrioritySource}));}catch(e){}
   cctSetCostStatus("자동 연결 완료 · ClashKing static_data.json · "+cctPriorityCosts.length.toLocaleString("ko-KR")+"개 레벨별 비용 데이터");
  }
  buildingStaticReady=true;
  const status=document.getElementById("mappingStatus");if(status)status.textContent+=" · ClashKing 건물 분류 연결 "+Object.keys(buildingMetaMapping).length+"개";
  accounts.forEach(a=>(a.buildingItems||[]).forEach(x=>{const meta=buildingMetaMapping[String(x.id)]||{};x.name=getName(x.id);x.assetName=assetMapping[String(x.id)]||meta.name||"";x.staticType=meta.type||"";x.staticVillage=meta.village||"";}));
 }catch(e){const status=document.getElementById("mappingStatus");if(status)status.textContent+=" · 건물 상세 분류 데이터 연결 실패";}
}
async function loadMapping(){
 const status=document.getElementById("mappingStatus");
 try{
  const rawUrl="https://gist.githubusercontent.com/rahulkhatri137/"+GIST_ID+"/raw/6a5b8921180eed47fdf7dc7a95a8251cffbb79d0/cocMapping.json";
  const r=await fetch(rawUrl,{cache:"no-store"});
  if(!r.ok)throw new Error("매핑 원본 다운로드 실패 (HTTP "+r.status+")");
  const data=await r.json();
  mapping={};assetMapping={};buildingMetaMapping={};
  collectMappings(data);mappingReady=true;
  status.textContent="✓ 매핑 연결 완료 / "+Object.keys(mapping).length+"개 ID";
  await loadBuildingStaticData();
  accounts.forEach(a=>{
   a.upgrades.forEach(x=>x.name=getName(x.id));
   a.heroLevels.forEach(x=>x.name=getName(x.id));
   a.buildingItems.forEach(x=>{
    const meta=buildingMetaMapping[String(x.id)]||{};
    x.name=getName(x.id);
    x.assetName=assetMapping[String(x.id)]||meta.name||mapping[String(x.id)]||"";
    x.staticType=meta.type||x.staticType||"";
    x.staticVillage=meta.village||x.staticVillage||"";
   });
  });
  render();
  if(document.getElementById("view-heroes")?.classList.contains("active"))selectInfoTab(currentInfoTab);
 }catch(e){
  status.textContent="⚠ 매핑 연결 실패: "+e.message;
 }
}
function getName(id){return mapping[String(id)]||"미등록 ID: "+id}
function slug(name){return String(name).toLowerCase().replace(/[.?!]/g,"").replace(/[’]/g,"").replace(/\\q/g,"").replace(/\s+/g,"_").replace(/&/g,"and")}
function equipmentInfo(id){return EQUIPMENT_INFO[String(id)]||{en:"Unknown Equipment",ko:"미확인 장비",hero:"unknown",heroName:"미확인"}}
function equipmentNumber(id){let n=Number(String(id).replace("900000",""));if(!Number.isFinite(n))return"-";if(n===4)n=52;else if(n===52)n=4;return n+1}
function buildingAssetSlug(value){
 const key=String(value||"").toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
 // ClashKing의 실제 폴더명은 표시 이름과 다를 수 있어 별칭만 정규화한다.
 const aliases={
  "battle_machine_altar":"battle_machine",
  "battle_machine":"battle_machine",
  "battle_copter_altar":"battle_copter",
  "battle_copter":"battle_copter",
  "b_o_t_o_s_shack":"botos_shack",
  "botos_shack":"botos_shack",
  "b_o_t_o_shack":"botos_shack"
 };
 return aliases[key]||key;
}
function imageCandidates(item){
const mapped=assetMapping[String(item.id||"")]||buildingMetaMapping[String(item.id||"")]?.name||"";
const raw=String(item.assetName||item.englishName||item.nameEn||mapped||item.name||"").trim();
if(!raw||String(item.name||"").startsWith("미등록 ID"))return[];
const level=Math.max(1,Number(item.level)||1);
const baseSlug=buildingAssetSlug(raw);
const names=[...new Set([baseSlug,slug(raw),slug(raw).replace(/_/g,"-"),slug(raw).replace(/-/g,"_")])].filter(Boolean);
const p=[],seen=new Set(),add=x=>{const url=ASSET+"/"+x;if(!seen.has(url)){seen.add(url);p.push(url);}};
const category=String(item.category||"");
const village=(category==="buildings2"||category==="traps2"||category==="units2"||category==="heroes2")?"builder-base":"home-village";
names.forEach(name=>{
if(category==="buildings"||category==="buildings2"){
add("buildings/"+village+"/"+name+"/level_"+level+".webp");
if(level!==1)add("buildings/"+village+"/"+name+"/level_1.webp");
add("buildings/"+village+"/"+name+"/icon.webp");
}else if(category==="traps"||category==="traps2"){
add("traps/"+village+"/"+name+"/level_"+level+".webp");
if(level!==1)add("traps/"+village+"/"+name+"/level_1.webp");
add("traps/"+village+"/"+name+"/icon.webp");
}else if(category==="units"||category==="units2"||category==="siege_machines"){
add("troops/"+name+"/icon.webp");
add("troops/"+name+".webp");
}else if(category==="heroes"||category==="heroes2"){
add("heroes/"+name+"/icon.webp");
add("heroes/"+name+".webp");
add("heroes/"+name+"/level_"+level+".webp");
}else if(category==="spells"){
add("spells/"+name+".webp");
add("spells/"+name+"/icon.webp");
}else if(category==="equipment"){
add("equipment/"+name+".webp");
add("equipment/"+name+"/icon.webp");
add("hero-equipment/"+name+".webp");
add("hero_equipment/"+name+"/icon.webp");
}
});
return p;
}
function makeIcon(item){
const box=document.createElement("div");box.className="iconbox";
const fallback=document.createElement("span");fallback.className="icon-fallback";fallback.textContent=item.fallbackIcon||"⚔";
const img=document.createElement("img");
const direct=item.iconUrl||item.img||"";
const candidates=[...(direct?[direct]:[]),...imageCandidates(item)];
if(!candidates.length){if(!item.hideFallback)box.appendChild(fallback);return box;}
let index=0;img.alt=item.alt||item.name||"Clash of Clans";img.loading="lazy";img.decoding="async";
img.onerror=()=>{index++;if(index<candidates.length)img.src=candidates[index];else{img.remove();if(item.hideFallback){box.remove();item.onImageFail?.();}else fallback.style.display="block";}};
fallback.style.display="none";img.src=candidates[0];box.append(img,fallback);return box;
}
