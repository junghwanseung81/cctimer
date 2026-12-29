/*
 * mapping.js — ID 매핑 및 이미지 연결
 *
 * 주요 역할
 * 1. 외부 JSON의 숫자 ID를 한국어 이름·영문 에셋 이름으로 변환
 * 2. ClashKing 정적 데이터에서 건물/함정 분류와 업그레이드 비용 수집
 * 3. 계정에 저장된 항목의 이름·분류 정보를 최신 매핑으로 갱신
 * 4. 건물·유닛·영웅·장비 이미지 후보 주소를 만들고 대체 이미지 처리
 *
 * 참고: 이 파일은 data.js의 매핑 변수와 다른 화면 렌더링 함수들을 사용합니다.
 * 기능 동작은 변경하지 않고 설명 주석만 추가합니다.
 */

// 재귀적으로 매핑 원본을 순회해 ID별 표시 이름, 영문 이름, 건물 메타정보를 구성합니다.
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
// ClashKing 정적 데이터를 불러와 건물/함정 정보와 레벨별 업그레이드 비용을 저장합니다.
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
// 외부 매핑 JSON을 불러오고 계정 데이터의 이름을 갱신한 뒤 화면을 다시 그립니다.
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
// 숫자 ID에 해당하는 표시 이름을 반환하며, 없으면 미등록 ID 문구를 반환합니다.
function getName(id){return mapping[String(id)]||"미등록 ID: "+id}
// 영문 이름을 이미지 파일 경로에 사용할 수 있는 소문자 슬러그로 정규화합니다.
function slug(name){return String(name).toLowerCase().replace(/[.?!]/g,"").replace(/[’]/g,"").replace(/\\q/g,"").replace(/\s+/g,"_").replace(/&/g,"and")}
// 장비 ID에 연결된 영문명·한글명·사용 영웅 정보를 반환합니다.
function equipmentInfo(id){return EQUIPMENT_INFO[String(id)]||{en:"Unknown Equipment",ko:"미확인 장비",hero:"unknown",heroName:"미확인"}}
// 장비 ID를 화면에 표시할 번호로 변환하고 예외 번호를 보정합니다.
function equipmentNumber(id){let n=Number(String(id).replace("900000",""));if(!Number.isFinite(n))return"-";if(n===4)n=52;else if(n===52)n=4;return n+1}
// 건물 이름을 에셋 폴더명으로 바꾸고 ClashKing 폴더명 별칭을 적용합니다.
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
  "b_o_t_o_shack":"botos_shack",
  "bobs_hut":"bob's_hut",
  "builders_hut":"builder's_hut",
  "ottos_outpost":"otto's_outpost",
  "multi_archer_tower":"multi-archer_tower",
  "multi_gear_tower":"multi-gear_tower",
  "x_bow":"x-bow"
 };
 return aliases[key]||key;
}
// 저장소 내부 assets/pets 아이콘 경로에 사용하는 펫 ID별 파일명입니다.
// 영웅 ID별 ClashKing 에셋 폴더명. 본마을 6종과 장인기지 2종을 명시적으로 연결.
const HERO_ASSET_SLUGS={
 "28000000":"barbarian_king","28000001":"archer_queen","28000002":"grand_warden",
 "28000003":"battle_machine","28000004":"royal_champion","28000005":"battle_copter",
 "28000006":"minion_prince","28000007":"dragon_duke"
};
const PET_ASSET_SLUGS={
 "73000000":"lassi","73000001":"mighty_yak","73000002":"electro_owl","73000003":"unicorn",
 "73000004":"phoenix","73000007":"poison_lizard","73000008":"diggy","73000009":"frosty",
 "73000010":"spirit_fox","73000011":"angry_jelly","73000016":"sneezy","73000017":"greedy_raven"
};
// 항목 종류와 레벨에 맞는 이미지 경로 후보를 우선순위대로 생성합니다.
function imageCandidates(item){
const mapped=assetMapping[String(item.id||"")]||buildingMetaMapping[String(item.id||"")]?.name||"";
const raw=String(item.assetName||item.englishName||item.nameEn||mapped||item.name||"").trim();
if(!raw||String(item.name||"").startsWith("미등록 ID"))return[];
const level=Math.max(1,Number(item.level)||1);
const baseSlug=buildingAssetSlug(raw);
const names=[...new Set([baseSlug,slug(raw),slug(raw).replace(/_/g,"-"),slug(raw).replace(/-/g,"_")])].filter(Boolean);
const p=[],seen=new Set(),add=x=>{const url=ASSET+"/"+x;if(!seen.has(url)){seen.add(url);p.push(url);}},addLocal=x=>{const url="assets/"+x;if(!seen.has(url)){seen.add(url);p.push(url);}};
const category=String(item.category||"");
if(category==="heroes"||category==="heroes2"){
 const heroSlug=HERO_ASSET_SLUGS[String(item.id||"")]||slug(raw);
 return heroSlug?["assets/heroes/"+heroSlug+"/icon.webp",ASSET+"/heroes/"+heroSlug+"/icon.webp"]:[];
}
if(category==="pets"){
 const petSlug=PET_ASSET_SLUGS[String(item.id||"")];
 return petSlug?["assets/pets/"+petSlug+"/icon.webp"]:[];
}
if(category==="equipment"){
 const equipmentSlug=slug(raw);
 return equipmentSlug?["assets/equipment/"+equipmentSlug+"/icon.webp"]:[];
}
const village=(category==="buildings2"||category==="traps2"||category==="units2"||category==="heroes2")?"builder-base":"home-village";
names.forEach(name=>{
if(category==="buildings"||category==="buildings2"){
// 저장소 assets의 로컬 아이콘을 우선 사용하고, 없으면 ClashKing 원본을 대체 경로로 시도합니다.
addLocal("buildings/"+village+"/"+name+"/level_1.webp");
add("buildings/"+village+"/"+name+"/level_"+level+".webp");
if(level!==1)add("buildings/"+village+"/"+name+"/level_1.webp");
add("buildings/"+village+"/"+name+"/icon.webp");
}else if(category==="traps"||category==="traps2"){
// 함정도 저장소 assets의 로컬 아이콘을 먼저 사용합니다.
addLocal("traps/"+village+"/"+name+"/level_1.webp");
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
// 이미지 후보가 모두 실패하면 저장소의 karina.webp를 대체 이미지로 표시합니다.
function makeIcon(item){
const box=document.createElement("div");box.className="iconbox";
const fallback=document.createElement("span");fallback.className="icon-fallback";fallback.textContent=item.fallbackIcon||"⚔";
const img=document.createElement("img");
const direct=item.iconUrl||item.img||"";
const candidates=[...(direct?[direct]:[]),...imageCandidates(item)];
let index=0,usingKarina=false;
img.alt=item.alt||item.name||"Clash of Clans";img.loading="lazy";img.decoding="async";
fallback.style.display="none";
img.onerror=()=>{
 if(!usingKarina&&index+1<candidates.length){index++;img.src=candidates[index];return;}
 if(!usingKarina){usingKarina=true;img.alt="karina";img.src="assets/karina.webp";return;}
 img.remove();
 if(item.hideFallback){box.remove();item.onImageFail?.();}
 else fallback.style.display="block";
};
box.append(img,fallback);
if(candidates.length)img.src=candidates[0];
else{usingKarina=true;img.alt="karina";img.src="assets/karina.webp";}
return box;
}
