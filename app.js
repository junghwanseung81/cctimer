"use strict";
const STORAGE_KEY="COC_MULTI_TIMER_V1";
const GIST_ID="a8449943df45100c5f1e1359cd9ec67a";
const ASSET="https://assets.clashk.ing";
const STATIC_DATA_URL="https://raw.githubusercontent.com/ClashKingInc/clashy.py/main/coc/static/static_data.json";
let accounts=[];
let selectedAccount=0;
let currentVillage="main";
let heroVillage="main";
let equipmentHeroFilter="all";
let buildingVillage="main";
let buildingFilter="all";
let mapping={};
let assetMapping={};
let buildingMetaMapping={};
let mappingReady=false;
let buildingStaticReady=false;

const categories={
 buildings:"본마을 건물",traps:"본마을 함정",units:"본마을 유닛",siege_machines:"시즈 머신",
 heroes:"본마을 영웅",spells:"마법",pets:"펫",equipment:"영웅 장비",buildings2:"장인기지 건물",
 traps2:"장인기지 함정",units2:"장인기지 유닛",heroes2:"장인기지 영웅"
};
const villageOf={buildings:"main",traps:"main",units:"main",siege_machines:"main",heroes:"main",spells:"main",pets:"main",equipment:"main",buildings2:"builder",traps2:"builder",units2:"builder",heroes2:"builder"};

/* 장비 ID는 JSON의 data 값을 기준으로 매칭. 번호 표시는 ID 끝자리 + 1(1~64). */
const EQUIPMENT_INFO={
 "90000000":{en:"Barbarian Puppet",ko:"바바리안 인형",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000001":{en:"Rage Vial",ko:"분노 물약",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000002":{en:"Archer Puppet",ko:"아처 인형",hero:"archer_queen",heroName:"아처 퀸"},
 "90000003":{en:"Invisibility Vial",ko:"투명 마법",hero:"archer_queen",heroName:"아처 퀸"},
 "90000004":{en:"Fire Heart",ko:"불꽃 심장",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000005":{en:"Life Gem",ko:"생명 보석",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000006":{en:"Seeking Shield",ko:"추적 방패",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000007":{en:"Royal Gem",ko:"로얄 보석",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000008":{en:"Earthquake Boots",ko:"지진 부츠",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000009":{en:"Hog Rider Puppet",ko:"호그라이더 인형",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000010":{en:"Giant Gauntlet",ko:"자이언트 건틀릿",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000011":{en:"Vampstache",ko:"흡혈 수염",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000012":{en:"Haste Vial",ko:"신속 마법병",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000013":{en:"Rocket Spear",ko:"로켓 창",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000014":{en:"Spiky Ball",ko:"스파이키볼",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000015":{en:"Frozen Arrow",ko:"얼음 화살",hero:"archer_queen",heroName:"아처 퀸"},
 "90000016":{en:"Monolith Arrow",ko:"모놀리스 화살",hero:"archer_queen",heroName:"아처 퀸"},
 "90000017":{en:"Giant Arrow",ko:"자이언트 화살",hero:"archer_queen",heroName:"아처 퀸"},
 "90000019":{en:"Heroic Torch",ko:"투지 횃불",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000020":{en:"Healer Puppet",ko:"치유사 인형",hero:"archer_queen",heroName:"아처 퀸"},
 "90000022":{en:"Fireball",ko:"파이어볼",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000024":{en:"Rage Gem",ko:"분노 보석",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000032":{en:"Snake Bracelet",ko:"스네이크 팔찌",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000034":{en:"Healing Tome",ko:"치유의 책",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000035":{en:"Dark Crown",ko:"다크 크라운",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000039":{en:"Magic Mirror",ko:"마법 반사경",hero:"archer_queen",heroName:"아처 퀸"},
 "90000040":{en:"Electro Boots",ko:"일렉트로닉 부츠",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000041":{en:"Lavaloon Puppet",ko:"라벌 인형",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000042":{en:"Henchmen Puppet",ko:"보디가드 인형",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000043":{en:"Dark Orb",ko:"다크 오브",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000044":{en:"Metal Pants",ko:"메탈 바지",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000047":{en:"Noble Iron",ko:"노블 아이언",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000048":{en:"Action Figure",ko:"액션 피규어",hero:"archer_queen",heroName:"아처 퀸"},
 "90000049":{en:"Meteor Staff",ko:"유성추 지팡이",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000050":{en:"Frost Flake",ko:"서리조각",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000051":{en:"Stick Horse",ko:"말머리 막대",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000052":{en:"Eternal Tome",ko:"영원의 책",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000053":{en:"Rocket Backpack",ko:"로켓 배낭",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000056":{en:"Stun Blaster",ko:"스턴 블래스터",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000057":{en:"Flame Blower",ko:"화염 분사기",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000059":{en:"Electro Fangs",ko:"일렉트로닉 송곳니",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000060":{en:"Revenge Deck",ko:"복수덱",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000061":{en:"Portal Pendant",ko:"포털 펜던트",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000063":{en:"Blizzard Axe",ko:"블리자드 도끼",hero:"barbarian_king",heroName:"바바리안 킹"}
};
const EQUIPMENT_ICON_URLS={
 "90000000":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-barbarian-puppet-8.webp",
 "90000001":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-rage-vial-8.webp",
 "90000008":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-earthquake-boots-8.webp",
 "90000011":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-vampstache-8.webp",
 "90000010":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-giant-gauntlet-8.webp",
 "90000014":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-spiky-ball-8.webp",
 "90000032":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-snake-bracelet-8.webp",
 "90000051":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-stick-horse-8.webp",
 "90000063":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-blizzard-axe-9.webp",
 "90000002":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-archer-puppet-5.webp",
 "90000003":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-invisibility-vial-5.webp",
 "90000017":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-giant-arrow-5.webp",
 "90000020":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-healer-puppet-5.webp",
 "90000015":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-frozen-arrow-5.webp",
 "90000039":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-magic-mirror-5.webp",
 "90000048":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-action-figure-5.webp",
 "90000016":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-monolith-arrow-5.webp",
 "90000042":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-henchmen-puppet-3.webp",
 "90000043":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-dark-orb-3.webp",
 "90000044":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-metal-pants-3.webp",
 "90000047":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-noble-iron-3.webp",
 "90000035":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-dark-crown-3.webp",
 "90000049":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-meteor-staff-3.webp",
 "90000061":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-portal-pendant-icon-3.webp",
 "90000052":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-eternal-tome-2.webp",
 "90000005":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-life-gem-2.webp",
 "90000024":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-rage-gem-2.webp",
 "90000034":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-healing-tome-2.webp",
 "90000022":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-fireball-2.webp",
 "90000041":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-lavaloon-puppet-2.webp",
 "90000019":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-heroic-torch-2.webp",
 "90000007":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-royal-gem-1.webp",
 "90000006":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-seeking-shield-1.webp",
 "90000009":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-hog-rider-puppet-1.webp",
 "90000012":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-haste-vial-1.webp",
 "90000013":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-rocket-spear-1.webp",
 "90000040":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-electro-boots-1.webp",
 "90000050":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-frost-flake-1.webp",
 "90000004":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-fire-heart-2.webp",
 "90000057":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-flame-blower-2.webp",
 "90000056":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-stun-blaster-2.webp",
 "90000059":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-electro-fangs-2.webp",
 "90000053":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-rocket-backpack-2.webp",
 "90000060":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-revenge-card-2.webp"
};
const HERO_FILTERS=[
 {id:"all",label:"전체"},
 {id:"barbarian_king",label:"바바리안 킹"},
 {id:"archer_queen",label:"아처 퀸"},
 {id:"minion_prince",label:"미니언 프린스"},
 {id:"grand_warden",label:"그랜드 워든"},
 {id:"royal_champion",label:"로얄 챔피언"},
 {id:"dragon_duke",label:"드래곤 듀크"},
 {id:"unknown",label:"미확인"}
];
const HERO_ORDER=["barbarian_king","archer_queen","minion_prince","grand_warden","royal_champion","dragon_duke","unknown"];
const HERO_EMOJI={barbarian_king:"👑",archer_queen:"🏹",minion_prince:"🪽",grand_warden:"🧙",royal_champion:"🛡️",dragon_duke:"🐉",unknown:"❔"};


let currentInfoTab="heroes";
function selectInfoTab(tab){
 const allowed=["heroes","equipment","pets","buildings"];
 if(!allowed.includes(tab))return;
 currentInfoTab=tab;
 const ids={heroes:"info-heroes",equipment:"info-equipment",pets:"info-pets",buildings:"info-buildings"};
 Object.entries(ids).forEach(([key,id])=>{
  const panel=document.getElementById(id);
  if(panel)panel.classList.toggle("active",key===tab);
 });
 document.querySelectorAll(".info-tabs [data-info-tab]").forEach(button=>{
  const selected=button.dataset.infoTab===tab;
  button.classList.toggle("active",selected);
  button.setAttribute("aria-selected",selected?"true":"false");
  button.setAttribute("role","tab");
 });
 const account=currentAccount();
 if(account){
  if(tab==="heroes")renderHeroes(account);
  if(tab==="equipment")renderEquipment(account);
  if(tab==="pets")renderPets(account);
  if(tab==="buildings")renderBuildings(account);
 }
}

function selectUpgradeSubtab(tab){
 if(!["status","cost"].includes(tab))return;
 const status=document.getElementById("upgradeStatusPanel");
 const cost=document.getElementById("upgradeCostPanel");
 const statusButton=document.getElementById("upgradeStatusTab");
 const costButton=document.getElementById("upgradeCostTab");
 if(status)status.classList.toggle("active",tab==="status");
 if(cost)cost.classList.toggle("active",tab==="cost");
 if(statusButton)statusButton.classList.toggle("active",tab==="status");
 if(costButton)costButton.classList.toggle("active",tab==="cost");
 if(tab==="cost")renderUpgradePriority();
}

function switchMainView(view){
 if(!["home","completed","upgrades","heroes","settings"].includes(view))return;
 document.querySelectorAll(".main-view").forEach(s=>s.classList.toggle("active",s.id==="view-"+view));
 document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 
 if(view==="home"){
  const photo=document.querySelector(".home-stage-photo");
  if(photo){
   photo.loading="eager";
   photo.style.display="block";
   photo.style.visibility="visible";
   const showPhoto=()=>{photo.style.opacity="1";};
   if(photo.complete&&photo.naturalWidth>0){showPhoto();}
   else{
    photo.addEventListener("load",showPhoto,{once:true});
    photo.addEventListener("error",()=>{if(!photo.dataset.fallbackTried){photo.dataset.fallbackTried="1";photo.src="https://img.youtube.com/vi/0qGNqMTzayc/hqdefault.jpg";}},{once:true});
    if(!photo.getAttribute("src"))photo.src="https://img.youtube.com/vi/0qGNqMTzayc/maxresdefault.jpg";
   }
   requestAnimationFrame(()=>{if(photo.complete&&photo.naturalWidth>0)showPhoto();});
  }
 }
 if(view==="settings"){renderAccounts();}
 if(view==="completed")renderAllAccountSchedule();
 if(view==="upgrades"){render();renderUpgradePriority();}
 if(view==="heroes"){selectInfoTab(currentInfoTab);renderHeroes(currentAccount());renderEquipment(currentAccount());renderPets(currentAccount());renderBuildings(currentAccount());}
}
function newAccount(number){return {id:"account_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),name:number+"번 계정",tag:"",mainHallLevel:null,builderHallLevel:null,builderCount:null,mainBuilderCount:null,builderBaseBuilderCount:null,upgrades:[],heroLevels:[],equipmentLevels:[],petLevels:[],buildingItems:[],timestamp:null,updatedAt:null};}
function initialize(){
 try{const saved=localStorage.getItem(STORAGE_KEY);if(saved){const data=JSON.parse(saved);if(Array.isArray(data.accounts)&&data.accounts.length){accounts=data.accounts;selectedAccount=Math.min(Number(data.selectedAccount)||0,accounts.length-1);currentVillage=data.currentVillage==="builder"?"builder":"main";}}}catch(e){console.error(e)}
 if(!accounts.length){for(let i=1;i<=5;i++)accounts.push(newAccount(i));}
 accounts.forEach(a=>{if(!Array.isArray(a.upgrades))a.upgrades=[];if(!Array.isArray(a.heroLevels))a.heroLevels=[];if(!Array.isArray(a.equipmentLevels))a.equipmentLevels=[];if(!Array.isArray(a.petLevels))a.petLevels=[];if(!Array.isArray(a.buildingItems))a.buildingItems=[];if(a.mainBuilderCount==null&&a.builderCount!=null)a.mainBuilderCount=Number(a.builderCount);a.mainBuilderCount=[2,3,4,5,6].includes(Number(a.mainBuilderCount))?Number(a.mainBuilderCount):null;a.builderBaseBuilderCount=[1,2,3].includes(Number(a.builderBaseBuilderCount))?Number(a.builderBaseBuilderCount):null;});
 renderAccounts();render();renderUpgradePriority();
}
function saveData(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({accounts,selectedAccount,currentVillage}));document.getElementById("saveStatus").textContent="✓ 저장 완료 · "+new Date().toLocaleTimeString();}catch(e){document.getElementById("saveStatus").textContent="저장 실패: "+e.message;}}
function currentAccount(){return accounts[selectedAccount]}
function renderAccounts(){
 const box=document.getElementById("accountTabs");box.innerHTML="";
 accounts.forEach((a,i)=>{const b=document.createElement("button");b.type="button";b.className="account-tab"+(i===selectedAccount?" active":"");const title=document.createElement("span");title.textContent=a.name;const small=document.createElement("small");small.textContent=getBuilderSummaryText(a);b.append(title,small);b.addEventListener("click",()=>switchAccount(i));box.appendChild(b);});
 document.getElementById("accountName").textContent=currentAccount().name;document.getElementById("accountTag").textContent=currentAccount().tag?"플레이어 태그: "+currentAccount().tag:"플레이어 태그 미등록";updateBuilderManager();
}
function usesBuilder(category){return !["units","siege_machines","spells","pets","equipment","units2"].includes(category)}
function getWorkingBuilderCount(account,village="main"){const now=Date.now();return (account.upgrades||[]).filter(x=>x.village===village&&usesBuilder(x.category)&&Number(x.endTime)>now).length}
function getBuilderSummaryText(a){const m=Number(a.mainBuilderCount),b=Number(a.builderBaseBuilderCount);return ([2,3,4,5,6].includes(m)?"본 "+getWorkingBuilderCount(a,"main")+"/"+m:"본 미설정")+" · "+([1,2,3].includes(b)?"장인 "+getWorkingBuilderCount(a,"builder")+"/"+b:"장인 미설정")}
function updateBuilderManager(){
 const a=currentAccount();if(!a)return;const m=Number(a.mainBuilderCount),b=Number(a.builderBaseBuilderCount),mc=[2,3,4,5,6].includes(m),bc=[1,2,3].includes(b),mw=getWorkingBuilderCount(a,"main"),bw=getWorkingBuilderCount(a,"builder");
 document.querySelectorAll("#mainBuilderCountOptions button").forEach(x=>x.classList.toggle("active",mc&&Number(x.dataset.count)===m));document.querySelectorAll("#bbBuilderCountOptions button").forEach(x=>x.classList.toggle("active",bc&&Number(x.dataset.count)===b));
 document.getElementById("mainBuilderSettingLabel").textContent=mc?"총 "+m+"명 설정":"미설정";document.getElementById("bbBuilderSettingLabel").textContent=bc?"총 "+b+"명 설정":"미설정";document.getElementById("mainWorkingBuilderCount").textContent=mc?mw+"명":"-";document.getElementById("mainIdleBuilderCount").textContent=mc?Math.max(0,m-mw)+"명":"-";document.getElementById("bbWorkingBuilderCount").textContent=bc?bw+"명":"-";document.getElementById("bbIdleBuilderCount").textContent=bc?Math.max(0,b-bw)+"명":"-";
 document.getElementById("mainIdleBuilderCount").parentElement?.classList.toggle("over",mc&&mw>m);document.getElementById("bbIdleBuilderCount").parentElement?.classList.toggle("over",bc&&bw>b);document.getElementById("bbBuilderManagerFoot").textContent=!bc?"장인기지 장인 수를 선택하세요.":bw>b?"⚠ 장인기지 장인 수 초과":"장인기지 장인 현황";
}
function setBuilderCount(n){n=Number(n);if(![2,3,4,5,6].includes(n))return;currentAccount().mainBuilderCount=n;updateBuilderManager();renderAccounts();saveData();render()}
function setBuilderBaseCount(n){n=Number(n);if(![1,2,3].includes(n))return;currentAccount().builderBaseBuilderCount=n;updateBuilderManager();renderAccounts();saveData();render()}
function updateAccountTabStatuses(){Array.from(document.getElementById("accountTabs").children).forEach((b,i)=>{const s=b.querySelector("small");if(s&&accounts[i])s.textContent=getBuilderSummaryText(accounts[i]);})}
function switchAccount(i){selectedAccount=i;document.getElementById("jsonInput").value="";renderAccounts();render();saveData();renderUpgradePriority();if(document.getElementById("view-heroes")?.classList.contains("active"))selectInfoTab(currentInfoTab)}
function addAccount(){accounts.push(newAccount(accounts.length+1));selectedAccount=accounts.length-1;renderAccounts();render();saveData()}
function renameAccount(){const a=currentAccount(),name=prompt("계정 이름",a.name);if(name===null||!name.trim())return;a.name=name.trim();renderAccounts();saveData()}
function deleteAccount(){if(accounts.length<=1)return alert("계정은 최소 1개 이상 유지해야 합니다.");if(!confirm("선택한 계정을 삭제할까요?"))return;accounts.splice(selectedAccount,1);selectedAccount=Math.min(selectedAccount,accounts.length-1);renderAccounts();render();saveData()}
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
function parseTimestamp(value){const n=Number(value);if(!Number.isFinite(n))throw new Error("timestamp 오류");return n<100000000000?n*1000:n}
async function importClipboardJSON(){const status=document.getElementById("clipboardStatus"),area=document.getElementById("manualPasteArea"),input=document.getElementById("jsonInput");try{if(!navigator.clipboard||!navigator.clipboard.readText)throw new Error("미지원");status.textContent="클립보드 접근 중...";const raw=(await navigator.clipboard.readText()).trim();if(!raw)throw new Error("클립보드가 비어 있습니다.");input.value=raw;area.classList.remove("hidden");status.textContent="JSON을 읽었습니다. 아래 버튼으로 추가하세요.";}catch(e){area.classList.remove("hidden");status.textContent="자동 읽기 실패. 입력창에 직접 붙여넣으세요.";input.focus();}}
function extractEquipment(json){
 const sources=[json.equipment,json.equipments,json.heroEquipment,json.hero_equipment,json.heroEquipments];
 let source=sources.find(Array.isArray)||[];
 // 일부 export는 equipment 배열을 별도 하위 객체 안에 담기도 하므로 배열 항목만 처리한다.
 return source.filter(x=>x&&typeof x==="object"&&(x.data!==undefined||x.id!==undefined||x.dataId!==undefined)).map(x=>{
  const id=String(x.data??x.id??x.dataId);const info=equipmentInfo(id);const rawLevel=x.lvl??x.level??1;const level=Number(rawLevel);
  return {id,level:Number.isFinite(level)?level:1,name:info.ko,englishName:info.en,hero:info.hero,heroName:info.heroName,number:equipmentNumber(id),category:"equipment",assetName:info.en,fallbackIcon:info.hero==="unknown"?"❔":"⚔️"};
 });
}
const PET_CATALOG=[
 {id:73000000,ko:"라씨",en:"L.A.S.S.I",slug:"lassi"},{id:73000001,ko:"마이티 야크",en:"Mighty Yak",slug:"mighty_yak"},{id:73000002,ko:"일렉트로 아울",en:"Electro Owl",slug:"electro_owl"},{id:73000003,ko:"유니콘",en:"Unicorn",slug:"unicorn"},{id:73000004,ko:"피닉스",en:"Phoenix",slug:"phoenix"},{id:73000007,ko:"포이즌 리자드",en:"Poison Lizard",slug:"poison_lizard"},{id:73000008,ko:"디기",en:"Diggy",slug:"diggy"},{id:73000009,ko:"프로스티",en:"Frosty",slug:"frosty"},{id:73000010,ko:"스피릿 폭스",en:"Spirit Fox",slug:"spirit_fox"},{id:73000011,ko:"앵그리 젤리",en:"Angry Jelly",slug:"angry_jelly"},{id:73000016,ko:"스니지",en:"Sneezy",slug:"sneezy",img:"https://supercellstats.com/images/coc/pets/Icon_HV_Hero_Pets_Sneezy.webp",face:true},{id:73000017,ko:"그리디 레이븐",en:"Greedy Raven",slug:"greedy_raven",img:"https://supercellstats.com/images/coc/pets/pet_Greedy_Raven_3_grasspng.webp"}
];
let petFilter="all";
const PET_FALLBACK="data:image/svg+xml;charset=UTF-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#182333"/><circle cx="50" cy="42" r="24" fill="#526078"/><path d="M28 78q22-27 44 0" fill="#526078"/><text x="50" y="94" font-size="8" text-anchor="middle" fill="#c7d2e1">NO IMAGE</text></svg>');
function extractPets(json){const src=[json.pets,json.player?.pets,json.village?.pets].find(Array.isArray)||[];return src.map(x=>{const id=Number(x?.data?.id??x?.data??x?.id??x?.dataId??x?.data_id);const level=Number(x?.lvl??x?.level??x?.data?.lvl??x?.data?.level??1);return{id,level:Number.isFinite(level)?level:1}}).filter(x=>PET_CATALOG.some(p=>p.id===x.id));}
function setPetFilter(filter){petFilter=filter;document.querySelectorAll('[data-pet-filter]').forEach(b=>b.classList.toggle('active',b.dataset.petFilter===filter));renderPets(currentAccount());}
function renderPets(account){
 const grid=document.getElementById("petGrid");if(!grid||!account)return;const levels=Array.isArray(account.petLevels)?account.petLevels:[];const owned=new Map(levels.map(x=>[Number(x.id),Number(x.level)||1]));const q=(document.getElementById("petSearch")?.value||"").trim().toLowerCase();
 const list=PET_CATALOG.filter(p=>{const has=owned.has(p.id);return(petFilter==="all"||(petFilter==="owned"&&has)||(petFilter==="missing"&&!has))&&(!q||p.ko.toLowerCase().includes(q)||p.en.toLowerCase().includes(q)||String(p.id).includes(q));});grid.innerHTML="";
 list.forEach(p=>{const has=owned.has(p.id),card=document.createElement("div");card.className="pet-card";const portrait=document.createElement("div");portrait.className="pet-portrait";const img=document.createElement("img");img.alt=p.en;img.loading="lazy";if(p.face)img.className="face";img.onerror=()=>{img.onerror=null;img.src=PET_FALLBACK;img.className=""};img.src=p.img||("https://assets.clashk.ing/pets/"+p.slug+"/icon.webp");portrait.appendChild(img);const info=document.createElement("div");info.className="pet-info";const name=document.createElement("div");name.className="pet-name";name.textContent=p.ko;const en=document.createElement("div");en.className="pet-en";en.textContent=p.en;const state=document.createElement("span");state.className="pet-state"+(has?"":" missing");state.textContent=has?"보유":"미보유";info.append(name,en,state);if(has){const lv=document.createElement("div");lv.className="pet-level";lv.textContent="Lv. "+owned.get(p.id);info.appendChild(lv);}card.append(portrait,info);grid.appendChild(card);});
 if(!list.length)grid.innerHTML='<div class="pet-empty">검색 결과가 없습니다.</div>';const n=owned.size;document.getElementById("petTotal").textContent=PET_CATALOG.length;document.getElementById("petOwned").textContent=n;document.getElementById("petMissing").textContent=PET_CATALOG.length-n;document.getElementById("petLevelSum").textContent=levels.reduce((sum,x)=>sum+(Number(x.level)||0),0);document.getElementById("petAccountLabel").textContent=account.name+" · 펫 정보";
}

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
function renderBuildings(account){
 const list=document.getElementById("buildingList");if(!list||!account)return;
 const all=(account.buildingItems||[]).filter(x=>x.village===buildingVillage);const q=(document.getElementById("buildingSearch")?.value||"").trim().toLowerCase();
 document.getElementById("buildingMainTab")?.classList.toggle("active",buildingVillage==="main");document.getElementById("buildingBuilderTab")?.classList.toggle("active",buildingVillage==="builder");
 document.getElementById("buildingAccountLabel").textContent=account.name+" · "+(buildingVillage==="main"?"본마을":"장인기지")+" 건물 및 함정";
 const defenses=all.filter(x=>buildingKindFor(x)==="defense"),traps=all.filter(x=>buildingKindFor(x)==="trap");document.getElementById("buildingTotal").textContent=all.length;document.getElementById("buildingCount").textContent=all.reduce((n,x)=>n+(Number(x.count)||1),0);document.getElementById("buildingDefense").textContent=defenses.reduce((n,x)=>n+(Number(x.count)||1),0);document.getElementById("buildingTraps").textContent=traps.reduce((n,x)=>n+(Number(x.count)||1),0);
 const filtered=all.filter(x=>{const kind=buildingKindFor(x);const match=buildingFilter==="all"||(buildingFilter==="trap"&&kind==="trap")||(buildingFilter==="defense"&&kind==="defense")||(buildingFilter==="other"&&kind!=="trap"&&kind!=="defense");const text=[x.id,x.name,x.assetName,x.categoryName].join(" ").toLowerCase();return match&&(!q||text.includes(q));}).sort((a,b)=>Number(b.level)-Number(a.level)||a.name.localeCompare(b.name,"ko"));
 list.innerHTML="";if(!all.length){list.innerHTML='<div class="building-empty">이 계정의 건물 데이터가 없습니다.<br>계정 선택 탭에서 게임 JSON을 다시 가져와 주세요.</div>';return;}if(!filtered.length){list.innerHTML='<div class="building-empty">검색 결과가 없습니다.</div>';return;}
 const grid=document.createElement("div");grid.className="building-grid";filtered.forEach(item=>{const kind=buildingKindFor(item);const card=document.createElement("div");card.className="building-card"+(kind==="trap"?" trap":kind==="defense"?" defense":"");const iconItem={name:item.name,englishName:item.assetName,assetName:item.assetName,category:item.category,level:item.level,fallbackIcon:kind==="trap"?"💣":kind==="defense"?"🛡️":"🏰",alt:item.name};card.appendChild(makeIcon(iconItem));const main=document.createElement("div");main.className="building-card-main";const name=document.createElement("div");name.className="building-card-name";name.textContent=item.name;const en=document.createElement("div");en.className="building-card-en";en.textContent=(kind==="defense"?"방어 시설":kind==="trap"?"함정":kind==="unknown"?"분류 미확인":"일반 건물")+" · "+item.categoryName+(item.assetName?" · "+item.assetName:" · 이름 매핑 확인 필요");const meta=document.createElement("div");meta.className="building-card-meta";[["총 "+item.count+"개","level"],["ID "+item.id,""]].forEach(([v,c])=>{const chip=document.createElement("span");chip.className="building-chip "+c;chip.textContent=v;meta.appendChild(chip);});
 const levelDetails=document.createElement("div");levelDetails.className="building-card-meta building-level-breakdown";if(item.levels&&Object.keys(item.levels).length){Object.entries(item.levels).sort((a,b)=>Number(b[0])-Number(a[0])).forEach(([lv,cnt])=>{const chip=document.createElement("span");chip.className="building-chip";chip.textContent="Lv."+lv+" · "+cnt+"개";levelDetails.appendChild(chip);});}else{const chip=document.createElement("span");chip.className="building-chip";chip.textContent="레벨별 수량은 JSON 재가져오기 필요";levelDetails.appendChild(chip);}main.append(name,en,meta,levelDetails);card.appendChild(main);grid.appendChild(card);});list.appendChild(grid);
}

function parseImportedJSON(text){
 let raw=String(text||"").replace(/^\uFEFF/,"").trim();
 if(!raw)throw new Error("JSON을 입력하세요.");
 // 코드 블록 표시가 함께 복사된 경우 제거한다.
 raw=raw.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"").trim();
 try{return JSON.parse(raw);}catch(error){
  const match=String(error.message||"").match(/(?:position|at)\s+(\d+)/i);
  const pos=match?Number(match[1]):null;
  if(pos===null)throw error;
  const start=Math.max(0,pos-90),end=Math.min(raw.length,pos+90);
  const excerpt=raw.slice(start,end);
  const pointer=" ".repeat(Math.max(0,pos-start))+"↑ 오류 위치";
  throw new Error("JSON 문법 오류: "+error.message+"\n\n오류 주변 내용:\n"+excerpt+"\n"+pointer+"\n\n속성 이름은 큰따옴표로 감싸야 합니다. 예: {\"data\": 123, \"lvl\": 1}");
 }
}
function importJSON(){
 try{
  const raw=document.getElementById("jsonInput").value.trim();if(!raw)return alert("JSON을 입력하세요.");const json=parseImportedJSON(raw);if(!json||typeof json!=="object"||Array.isArray(json))return alert("계정 JSON 객체 형식이 아닙니다.");if(json.timestamp===undefined)return alert("JSON timestamp가 없습니다.");
  const timestamp=parseTimestamp(json.timestamp);const mainHall=(json.buildings||[]).find(x=>Number(x.data)===1000001);const builderHall=(json.buildings2||[]).find(x=>Number(x.data)===1000034);const result=[],heroLevels=[];
  Object.keys(categories).forEach(category=>{if(!Array.isArray(json[category]))return;json[category].forEach(item=>{if(!item||item.data===undefined)return;if(category==="heroes"||category==="heroes2"){if(item.lvl!==undefined){const heroTimer=Number(item.timer)||0;heroLevels.push({id:String(item.data),name:getName(item.data),category,level:item.lvl,timer:heroTimer,endTime:heroTimer>0?timestamp+heroTimer*1000:0,village:villageOf[category]});}}if(item.timer===undefined)return;const seconds=Number(item.timer);if(!Number.isFinite(seconds)||seconds<0)return;result.push({id:String(item.data),name:getName(item.data),category,categoryName:categories[category],village:villageOf[category],level:item.lvl??"-",seconds,endTime:timestamp+seconds*1000});});});
  const equipmentLevels=extractEquipment(json);const petLevels=extractPets(json);const buildingItems=extractBuildingItems(json);const a=currentAccount();a.upgrades=result;a.heroLevels=heroLevels;a.equipmentLevels=equipmentLevels;a.petLevels=petLevels;a.buildingItems=buildingItems;
  // Use the in-game player name when the account still has its generated default label.
  const playerName=String(json.name??json.playerName??json.player?.name??json.player?.playerName??"").trim();
  if(playerName && /^\d+번 계정$/.test(String(a.name||""))) a.name=playerName;
  if(mainHall&&mainHall.lvl!==undefined)a.mainHallLevel=Number(mainHall.lvl);if(builderHall&&builderHall.lvl!==undefined)a.builderHallLevel=Number(builderHall.lvl);a.timestamp=timestamp;a.updatedAt=Date.now();a.tag=json.tag||a.tag||"";
  document.getElementById("manualPasteArea")?.classList.add("hidden");document.getElementById("jsonInput").value="";document.getElementById("clipboardStatus").textContent="JSON 가져오기 완료";
  renderAccounts();render();saveData();renderUpgradePriority();if(document.getElementById("view-heroes")?.classList.contains("active"))selectInfoTab(currentInfoTab);
  alert("입력 완료!\n본마을 업그레이드: "+result.filter(x=>x.village==="main").length+"개\n장인기지 업그레이드: "+result.filter(x=>x.village==="builder").length+"개\n영웅 레벨 정보: "+heroLevels.length+"명\n영웅 장비: "+equipmentLevels.length+"개\n보유 펫: "+petLevels.length+"마리\n건물·함정: "+buildingItems.length+"종류");
 }catch(e){alert("JSON 처리 오류: "+e.message)}
}
function toggleInput(){document.getElementById("inputArea")?.classList.toggle("hidden")}
function clearText(){document.getElementById("jsonInput").value="";document.getElementById("clipboardStatus").textContent="JSON을 복사한 다음 자동 가져오기를 눌러주세요."}
function clearCurrent(){const a=currentAccount();if(!confirm("["+a.name+"] 계정의 업그레이드 및 영웅 정보를 초기화할까요?"))return;const fresh=newAccount(selectedAccount+1);fresh.id=a.id;fresh.name=a.name;accounts[selectedAccount]=fresh;renderAccounts();render();saveData();if(document.getElementById("view-heroes")?.classList.contains("active"))selectInfoTab(currentInfoTab);alert("계정 데이터가 초기화되었습니다.")}
function selectVillage(village){currentVillage=village;render();saveData();renderUpgradePriority()}
function selectHeroVillage(village){heroVillage=village;renderHeroes(currentAccount())}
function formatTime(ms){if(ms<=0)return"완료";const sec=Math.floor(ms/1000),d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.floor(sec%3600/60),s=sec%60;return(d?d+"일 ":"")+(h?h+"시간 ":"")+(m?m+"분 ":"")+s+"초"}
function updateVillageTabLevels(a){[[document.getElementById("mainTab"),"🏰 본마을",a.mainHallLevel,"TH"],[document.getElementById("builderTab"),"🔨 장인기지",a.builderHallLevel,"BH"]].forEach(([button,label,level,prefix])=>{button.innerHTML="";button.append(document.createTextNode(label+" "));const badge=document.createElement("span");badge.className="tab-level";badge.textContent=level!==null&&level!==undefined?prefix+" "+level:"레벨 -";button.appendChild(badge);});}
function renderHeroes(account){
 const list=document.getElementById("heroList"),count=document.getElementById("heroCount");if(!list||!count||!account)return;list.innerHTML="";document.getElementById("heroMainTab")?.classList.toggle("active",heroVillage==="main");document.getElementById("heroBuilderTab")?.classList.toggle("active",heroVillage==="builder");document.getElementById("heroVillageTitle").textContent=heroVillage==="main"?"🏰 본마을 영웅":"🔨 장인기지 영웅";
 const villageHeroes=(account.heroLevels||[]).filter(x=>x.village===heroVillage);count.textContent=villageHeroes.length+"명";if(!villageHeroes.length){list.innerHTML='<div class="hero-empty">등록된 영웅 레벨 정보가 없습니다.<br>JSON을 다시 가져와 주세요.</div>';return;}
 villageHeroes.forEach(hero=>{const card=document.createElement("div");card.className="hero-card";card.appendChild(makeIcon({name:hero.name,category:hero.category,level:hero.level}));const name=document.createElement("div");name.className="hero-card-name";name.textContent=hero.name;const level=document.createElement("div");level.className="hero-card-level";level.textContent="Lv. "+hero.level;const status=document.createElement("div");status.className="hero-card-category";const endTime=Number(hero.endTime)||0,legacyTimer=Number(hero.timer)||0,upgrading=endTime>0?endTime>Date.now():legacyTimer>0;if(upgrading){status.textContent="🔨 업글 중";status.style.color="#f0ad4e";}else{status.textContent="사용 가능";status.style.color="#6bcf8b";}const type=document.createElement("div");type.className="hero-card-category";type.textContent=hero.category==="heroes2"?"장인기지 영웅":"본마을 영웅";card.append(name,level,status,type);list.appendChild(card);});
}
function renderEquipmentFilters(){
 const box=document.getElementById("equipmentHeroFilters");if(!box)return;box.innerHTML="";HERO_FILTERS.forEach(h=>{const b=document.createElement("button");b.type="button";b.textContent=(HERO_EMOJI[h.id]||"")+" "+h.label;b.classList.toggle("active",equipmentHeroFilter===h.id);b.addEventListener("click",()=>{equipmentHeroFilter=h.id;renderEquipment(currentAccount())});box.appendChild(b);});
}
function renderEquipment(account){
 const list=document.getElementById("equipmentList");if(!list||!account)return;renderEquipmentFilters();document.getElementById("equipmentAccountLabel").textContent=(account.name||"현재 계정")+" · 영웅 장비";
 const data=Array.isArray(account.equipmentLevels)?account.equipmentLevels:[];const known=data.filter(x=>EQUIPMENT_INFO[String(x.id)]).length;document.getElementById("equipmentTotal").textContent=data.length;document.getElementById("equipmentKnown").textContent=known;document.getElementById("equipmentUnknown").textContent=data.length-known;
 const q=(document.getElementById("equipmentSearch")?.value||"").trim().toLowerCase();list.innerHTML="";
 if(!data.length){list.innerHTML='<div class="equipment-empty">이 계정에서 영웅 장비 데이터를 찾지 못했습니다.<br>JSON에 equipment 배열이 있는지 확인한 뒤 다시 가져와 주세요.</div>';return;}
 const filtered=data.filter(x=>{const info=equipmentInfo(x.id);const matchHero=equipmentHeroFilter==="all"||info.hero===equipmentHeroFilter||(equipmentHeroFilter==="unknown"&&!EQUIPMENT_INFO[String(x.id)]);const text=[x.id,info.en,info.ko,info.heroName].join(" ").toLowerCase();return matchHero&&(!q||text.includes(q));}).sort((a,b)=>Number(a.id)-Number(b.id));
 if(!filtered.length){list.innerHTML='<div class="equipment-empty">검색 결과가 없습니다.</div>';return;}
 const groups=new Map();filtered.forEach(item=>{const info=equipmentInfo(item.id);const key=EQUIPMENT_INFO[String(item.id)]?info.hero:"unknown";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);});
 HERO_ORDER.forEach(heroKey=>{const entries=groups.get(heroKey);if(!entries||!entries.length)return;const heroName=entries[0].heroName||"미확인 장비";const group=document.createElement("div");group.className="equipment-group";const heading=document.createElement("div");heading.className="equipment-group-title";const title=document.createElement("span");title.textContent=(HERO_EMOJI[heroKey]||"⚔️")+" "+heroName;const count=document.createElement("small");count.textContent=entries.length+"개";heading.append(title,count);group.appendChild(heading);const grid=document.createElement("div");grid.className="equipment-grid";
  entries.forEach(item=>{const info=equipmentInfo(item.id),isKnown=!!EQUIPMENT_INFO[String(item.id)];const card=document.createElement("div");card.className="equipment-card"+(isKnown?"":" unknown");const iconItem={name:info.en,englishName:info.en,assetName:info.en,category:"equipment",level:item.level,iconUrl:EQUIPMENT_ICON_URLS[String(item.id)],fallbackIcon:isKnown?"⚔️":"❔",alt:info.en};card.appendChild(makeIcon(iconItem));const main=document.createElement("div");main.className="equipment-card-main";const name=document.createElement("div");name.className="equipment-card-name";name.textContent=info.ko;const en=document.createElement("div");en.className="equipment-card-en";en.textContent=isKnown?info.en:"ID 미확인 장비";const meta=document.createElement("div");meta.className="equipment-card-meta";const no=document.createElement("span");no.className="equipment-chip";no.textContent="번호 "+equipmentNumber(item.id);const id=document.createElement("span");id.className="equipment-chip";id.textContent="ID "+item.id;const lv=document.createElement("span");lv.className="equipment-chip level";lv.textContent="Lv. "+item.level;meta.append(no,id,lv);main.append(name,en,meta);card.appendChild(main);grid.appendChild(card);});group.appendChild(grid);list.appendChild(group);
 });
}
function renderAllAccountSchedule(){
 const now=Date.now(),entries=[];accounts.forEach((a,i)=>(a.upgrades||[]).forEach(item=>{const end=Number(item.endTime);if(!Number.isFinite(end)||end<=now)return;entries.push({accountIndex:i,accountName:a.name||((i+1)+"번 계정"),item,end,village:item.village==="builder"?"장인기지":"본마을"});}));entries.sort((a,b)=>a.end-b.end);
 const todayEnd=new Date();todayEnd.setHours(23,59,59,999);document.getElementById("scheduleActive").textContent=entries.length;document.getElementById("scheduleToday").textContent=entries.filter(x=>x.end<=todayEnd.getTime()).length;document.getElementById("scheduleAccounts").textContent=new Set(entries.map(x=>x.accountIndex)).size;
 const next=document.getElementById("scheduleNext"),list=document.getElementById("scheduleList");next.innerHTML='<div class="schedule-next-label">⭐ 가장 먼저 완료되는 업그레이드</div>';list.innerHTML="";if(!entries.length){next.innerHTML+='<div class="schedule-empty">진행 중인 업그레이드가 없습니다.</div>';list.innerHTML='<div class="schedule-empty">업그레이드 데이터가 없습니다.</div>';return;}
 const first=entries[0],firstName=document.createElement("div");firstName.className="schedule-row-name";firstName.textContent=first.item.name;const meta=document.createElement("div");meta.className="schedule-row-meta";meta.textContent=first.accountName+" · "+first.village;const time=document.createElement("div");time.className="schedule-row-time";time.textContent=formatTime(first.end-now);next.append(firstName,meta,time);
 entries.slice(0,5).forEach((entry,i)=>{const row=document.createElement("div");row.className="schedule-row"+(i===0?" first":"");const rank=document.createElement("div");rank.className="schedule-rank";rank.textContent=i===0?"👑 1":i+1;const icon=document.createElement("div");icon.className="schedule-icon";icon.appendChild(makeIcon(entry.item));const main=document.createElement("div");main.className="schedule-row-main";const name=document.createElement("div");name.className="schedule-row-name";name.textContent=entry.item.name;const detail=document.createElement("div");detail.className="schedule-row-meta";detail.textContent=entry.accountName+" · "+entry.village;const progress=document.createElement("div");progress.className="schedule-progress";const fill=document.createElement("span");const total=Math.max(1,Number(entry.item.seconds||0)*1000);fill.style.width=Math.max(0,Math.min(100,(1-(entry.end-now)/total)*100))+"%";progress.appendChild(fill);main.append(name,detail,progress);const remain=document.createElement("div");remain.className="schedule-row-time";remain.textContent=formatTime(entry.end-now);row.append(rank,icon,main,remain);list.appendChild(row);});
}
function renderHomeAccounts(){
 const root=document.getElementById("homeAccountCards");if(!root)return;root.innerHTML="";
 const imported=accounts.map((account,index)=>({account,index})).filter(x=>x.account.timestamp&&Number(x.account.mainHallLevel)>0);
 if(!imported.length){root.innerHTML='<div class="home-account-empty">설정에서 계정을 추가하고 JSON을 가져오면<br>마을회관 아이콘이 여기에 표시됩니다.</div>';return;}
 imported.forEach(({account,index})=>{
  const card=document.createElement("div");card.className="home-account-card";
  const imageWrap=document.createElement("div");imageWrap.className="home-account-icon";
  const img=document.createElement("img");img.alt="마을회관 "+account.mainHallLevel+"레벨";img.loading="lazy";
  img.src=ASSET+"/buildings/home-village/town_hall/level_"+Number(account.mainHallLevel)+".webp";
  const fallback=document.createElement("span");fallback.className="home-account-fallback";fallback.textContent="🏰";
  img.onerror=()=>{img.remove();imageWrap.appendChild(fallback);};imageWrap.appendChild(img);
  const info=document.createElement("div");info.className="home-account-info";
  const name=document.createElement("strong");name.textContent=account.name||((index+1)+"번 계정");
  const level=document.createElement("span");level.textContent="마을회관 "+account.mainHallLevel+"레벨";
  const meta=document.createElement("small");meta.textContent="계정 "+(index+1);
  info.append(name,level,meta);card.append(imageWrap,info);
  card.addEventListener("click",()=>{selectedAccount=index;switchMainView("settings");renderAccounts();render();saveData();});
  root.appendChild(card);
 });
}
function render(){
 if(!accounts.length)return;renderHomeAccounts();renderAllAccountSchedule();const a=currentAccount(),upgrades=a.upgrades||[],now=Date.now(),main=upgrades.filter(x=>x.village==="main"),builder=upgrades.filter(x=>x.village==="builder");updateBuilderManager();updateVillageTabLevels(a);document.getElementById("mainTab")?.classList.toggle("active",currentVillage==="main");document.getElementById("builderTab")?.classList.toggle("active",currentVillage==="builder");
 const selected=currentVillage==="main"?main:builder,activeItems=selected.filter(x=>Number(x.endTime)>now),researchCategories=currentVillage==="main"?["units","siege_machines","spells"]:["units2"],research=activeItems.filter(x=>researchCategories.includes(x.category)).length,pets=activeItems.filter(x=>x.category==="pets").length,count=currentVillage==="main"?Number(a.mainBuilderCount):Number(a.builderBaseBuilderCount),configured=currentVillage==="main"?[2,3,4,5,6].includes(count):[1,2,3].includes(count),working=getWorkingBuilderCount(a,currentVillage);
 document.getElementById("summary").textContent=a.name+" / 🔨 일하는 장인 "+working+"명"+(configured?" · 노는 장인 "+Math.max(0,count-working)+"명":" · 장인 수 미설정")+" · 🔬 연구소 "+research+"개"+(currentVillage==="main"?" · 🐾 펫 "+pets+"개":"");updateAccountTabStatuses();
 const list=document.getElementById("upgradeList");list.innerHTML="";if(!selected.length){list.innerHTML='<div class="empty">현재 업그레이드 중인 항목이 없습니다.</div>';return;}
 const researchItems=selected.filter(x=>researchCategories.includes(x.category)),petItems=selected.filter(x=>x.category==="pets");const groups=currentVillage==="main"?[{title:"🛠 본마을 업그레이드",sub:"건물 · 함정 · 영웅",items:selected.filter(x=>usesBuilder(x.category))},{title:"🔬 연구소 업그레이드",sub:"유닛 · 마법 · 시즈 머신",items:researchItems},{title:"🐾 펫 업그레이드",sub:"펫 하우스",items:petItems}]:[{title:"🛠 장인기지 업그레이드",sub:"건물 · 함정 · 영웅",items:selected.filter(x=>["buildings2","traps2","heroes2"].includes(x.category))},{title:"⚔ 장인기지 유닛 업그레이드",sub:"유닛 연구",items:researchItems}];
 groups.forEach(group=>{if(!group.items.length)return;const heading=document.createElement("div");heading.className="group-title";heading.textContent=group.title;const sub=document.createElement("span");sub.className="group-sub";sub.textContent=group.sub;heading.appendChild(sub);list.appendChild(heading);[...group.items].sort((x,y)=>x.endTime-y.endTime).forEach(item=>{const remaining=item.endTime-now,isDone=remaining<=0,div=document.createElement("div");div.className="item"+(isDone?" done":"");div.dataset.upgradeIndex=a.upgrades.indexOf(item);const content=document.createElement("div");content.className="item-content";const category=document.createElement("div");category.className="category";category.textContent=categories[item.category]||item.categoryName;const name=document.createElement("div");name.className="name";name.textContent=item.name;const timer=document.createElement("div");timer.className="timer";timer.textContent=isDone?"✓ 완료":formatTime(remaining);const detail=document.createElement("div");detail.className="detail";detail.textContent="레벨: "+item.level+" / ID: "+item.id;content.append(category,name,timer,detail);div.append(makeIcon(item),content);list.appendChild(div);});});
}


// CCTimer 업글 현황 통합: 기존 account.buildingItems를 직접 사용한다.
const CCT_PRIORITY_DB_KEY="cctimer_upgrade_cost_dataset_v1";
let cctPriorityCosts=[];
let cctPriorityActiveState="";
let cctPrioritySource="ClashKing static_data.json";
const cctPriorityExample={schemaVersion:1,records:[
 {id:"실제ID로교체",village:"main",level:11,resource:"gold",cost:0,timeSeconds:0},
 {id:"실제ID로교체",village:"main",level:12,resource:"elixir",cost:0,timeSeconds:0},
 {id:"장인기지실제ID로교체",village:"builder",level:5,resource:"gold",cost:0,timeSeconds:0}
]};
function cctPriorityFormat(n){return Number(n||0).toLocaleString("ko-KR");}
function cctPriorityTime(seconds){let s=Math.max(0,Number(seconds)||0);const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return (d?d+"일 ":"")+(h?h+"시간 ":"")+(m?m+"분":"")||"1분 미만";}
function cctNormalizeCosts(raw){const records=Array.isArray(raw)?raw:(raw&& (raw.records||raw.items||raw.data));if(!Array.isArray(records)||!records.length)throw new Error("records 배열이 없거나 비어 있습니다.");const out=[];records.forEach((r,i)=>{if(!r||typeof r!=="object")return;const rawResource=String(r.resource??r.currency??"").toLowerCase().replace(/[ _-]/g,"");const resource=rawResource.includes("dark")?"darkElixir":rawResource.includes("elixir")?"elixir":rawResource.includes("gold")?"gold":rawResource;const village=String(r.village||"main").toLowerCase();const id=String(r.id??r.data??"");const level=Number(r.level??r.toLevel);const cost=Number(r.cost??r.upgradeCost);const timeSeconds=Number(r.timeSeconds??r.durationSeconds??r.upgradeTimeSeconds??r.time);if(!id||!(["main","builder"].includes(village))||!Number.isInteger(level)||level<1||!(["gold","elixir","darkElixir"].includes(resource))||!Number.isFinite(cost)||cost<0||!Number.isFinite(timeSeconds)||timeSeconds<0)return;out.push({id,village,level,resource,cost,timeSeconds,name:String(r.name||""),source:String(r.source||"사용자 등록 JSON")});});if(!out.length)throw new Error("유효한 비용 레코드가 0개입니다. id/village/level/resource/cost/timeSeconds 값을 확인하세요.");const unique=new Map();out.forEach(r=>unique.set([r.id,r.village,r.level].join("|"),r));return [...unique.values()];}
function cctGetPriorityTargets(){const a=currentAccount();if(!a||!Array.isArray(a.buildingItems))return[];const active=new Map();(a.upgrades||[]).forEach(u=>{if(!["buildings","traps","buildings2","traps2"].includes(u.category)||Number(u.endTime)<=Date.now())return;const key=[u.category,String(u.id),String(u.level)].join("|");active.set(key,(active.get(key)||0)+1);});const out=[];a.buildingItems.forEach(item=>{const category=String(item.category||"");if(!["buildings","traps","buildings2","traps2"].includes(category))return;const village=(category==="buildings2"||category==="traps2")?"builder":"main";const trap=category==="traps"||category==="traps2";const id=String(item.id??"");const meta=buildingMetaMapping[id]||{};const staticLevels=Array.isArray(meta.levels)?meta.levels:[];if(!trap&&staticLevels.length<=1)return;const hallLevel=Number(village==="main"?a.mainHallLevel:a.builderHallLevel)||0;const requirementKeys=village==="main"?["required_townhall","requiredTownhall","required_hall"]:["required_builderhall","required_builder_hall","requiredBuilderHall","required_builder_hall_level","required_townhall","requiredTownhall"];const getMaxAtHall=targetHall=>{if(!targetHall)return 0;const allowed=staticLevels.filter(def=>{const reqKey=requirementKeys.find(k=>def?.[k]!==undefined&&def?.[k]!==null);return !reqKey||Number(def[reqKey])<=targetHall;}).map(def=>Number(def.level)).filter(n=>Number.isFinite(n)&&n>0);return allowed.length?Math.max(...allowed):0;};const maxAtNextHall=hallLevel?getMaxAtHall(hallLevel+1):0;const levels=item.levels&&typeof item.levels==="object"?item.levels:{[String(item.level||0)]:Number(item.count)||1};Object.entries(levels).forEach(([lvRaw,countRaw])=>{const level=Number(lvRaw),count=Math.max(0,Number(countRaw)||0);if(!id||!Number.isInteger(level)||level<1||count<1)return;if(maxAtNextHall&&level>=maxAtNextHall)return;const key=[category,id,String(level)].join("|");const inProgress=active.get(key)||0;const remaining=Math.max(0,count-inProgress);if(remaining)out.push({id,village,category,level,count:remaining,trap,name:item.name||("건물 ID "+id),assetName:item.assetName||""});});});return out;}
function cctFindCost(item){return cctPriorityCosts.find(r=>r.id===item.id&&r.village===item.village&&r.level===item.level+1)||null;}
function cctGetActiveSignature(){const a=currentAccount();const now=Date.now();return (a?.upgrades||[]).filter(u=>["buildings","traps","buildings2","traps2"].includes(u.category)&&Number(u.endTime)>now).map(u=>[u.category,u.id,u.level,u.endTime].join(":" )).sort().join("|");}
function renderUpgradePriority(){const root=document.getElementById("cctPriorityResults");if(!root)return;cctPriorityActiveState=cctGetActiveSignature();const a=currentAccount();const targets=cctGetPriorityTargets();const village=currentVillage==="builder"?"builder":"main";const sort=document.getElementById("cctSort")?.value||"gold";const discount=(Number(document.getElementById("cctGoldPass")?.value)||0)/100;const type=document.getElementById("cctType")?.value||"all";const filtered=targets.filter(x=>x.village===village&&(type==="all"||(type==="trap")===x.trap));const rows=filtered.map(x=>({...x,record:cctFindCost(x)}));const visible=sort==="time"?rows:rows.filter(x=>!x.record||x.record.resource===sort);visible.sort((a,b)=>{if(!a.record&&!b.record)return a.id.localeCompare(b.id);if(!a.record)return 1;if(!b.record)return -1;const av=sort==="time"?a.record.timeSeconds:a.record.cost*a.count;const bv=sort==="time"?b.record.timeSeconds:b.record.cost*b.count;return av-bv||a.id.localeCompare(b.id);});const matched=visible.filter(x=>x.record);document.getElementById("cctKinds").textContent=visible.length;document.getElementById("cctCount").textContent=cctPriorityFormat(visible.reduce((n,x)=>n+x.count,0));document.getElementById("cctMatched").textContent=matched.length;document.getElementById("cctMissing").textContent=visible.length-matched.length;document.getElementById("cctPriorityState").textContent=a.name+" · "+(village==="main"?"본마을":"장인기지")+" · 건물 데이터 "+targets.filter(x=>x.village===village).length+"종";if(!a.buildingItems?.length){root.innerHTML='<div class="cct-priority-empty">이 계정에 건물 정보가 없습니다.<br>계정 선택 탭에서 게임 JSON을 먼저 가져와 주세요.</div>';return;}if(!visible.length){root.innerHTML='<div class="cct-priority-empty">선택한 조건에 해당하는 건물·함정이 없습니다.</div>';return;}root.innerHTML="";visible.forEach((x,i)=>{const row=document.createElement("div");row.className="cct-priority-row";const rank=document.createElement("div");rank.className="cct-priority-rank";rank.textContent=x.record?String(i+1):"–";const main=document.createElement("div");main.className="cct-priority-main";const name=document.createElement("div");name.className="cct-priority-name";name.textContent=x.record?.name||x.name||x.assetName||("건물 ID "+x.id);const meta=document.createElement("div");meta.className="cct-priority-meta";meta.textContent="Lv."+x.level+" → "+(x.level+1)+" · "+x.count+"개 · ID "+x.id;main.append(name,meta);const icon=makeIcon({...x,alt:x.name||"건물 아이콘",hideFallback:true,onImageFail:()=>row.classList.add("cct-priority-no-icon")});icon.classList.add("cct-priority-icon");if(icon.querySelector("img"))row.append(rank,icon,main);else{row.classList.add("cct-priority-no-icon");row.append(rank,main);}const numbers=document.createElement("div");numbers.className="cct-priority-numbers";if(x.record){const cost=document.createElement("div");cost.className="cct-priority-cost";const currency=x.record.resource==="gold"?(village==="builder"?"장인 골드":"골드"):x.record.resource==="elixir"?(village==="builder"?"장인 엘릭서":"엘릭서"):"다크 엘릭서";const discountedCost=Math.round(x.record.cost*x.count*(1-discount));cost.textContent=cctPriorityFormat(discountedCost)+" "+currency+(discount>0?" · -"+Math.round(discount*100)+"%":"");const time=document.createElement("div");time.className="cct-priority-time";const discountedTime=Math.round(x.record.timeSeconds*(1-discount));time.textContent="⏱ "+cctPriorityTime(discountedTime)+(discount>0?" · -"+Math.round(discount*100)+"%":"");numbers.append(cost,time);}else{const missing=document.createElement("div");missing.className="cct-priority-cost cct-priority-missing";missing.textContent="자료 없음";const note=document.createElement("div");note.className="cct-priority-time";note.textContent="ID / 레벨 확인 필요";numbers.append(missing,note);}row.append(numbers);root.appendChild(row);});}
function cctSetCostStatus(message){const el=document.getElementById("cctCostState");if(el)el.textContent=message;}
function cctApplyCostJson(){try{const raw=document.getElementById("cctCostJson").value.trim();if(!raw)throw new Error("비용표 JSON을 붙여넣으세요.");const parsed=JSON.parse(raw.replace(/^\uFEFF/,""));const normalized=cctNormalizeCosts(parsed);localStorage.setItem(CCT_PRIORITY_DB_KEY,JSON.stringify(parsed));cctPriorityCosts=normalized;cctSetCostStatus("저장 완료 · "+normalized.length.toLocaleString("ko-KR")+"개 레코드");renderUpgradePriority();}catch(e){cctSetCostStatus("적용 실패 · "+e.message);}}
function cctLoadCosts(){try{const raw=localStorage.getItem(CCT_PRIORITY_DB_KEY);if(!raw){cctSetCostStatus("비용표 자동 연결 대기 · ClashKing static_data에서 가져옵니다.");return;}const parsed=JSON.parse(raw);cctPriorityCosts=cctNormalizeCosts(parsed);cctPrioritySource=String(parsed.source||cctPriorityCosts[0]?.source||"저장된 비용표");cctSetCostStatus("저장된 비용표 · "+cctPriorityCosts.length.toLocaleString("ko-KR")+"개 레코드 · "+cctPrioritySource);}catch(e){cctPriorityCosts=[];cctSetCostStatus("비용표 자동 연결 대기 · ClashKing static_data에서 가져옵니다.");}}
document.getElementById("cctApplyCosts").addEventListener("click",cctApplyCostJson);
document.getElementById("cctCostExample").addEventListener("click",()=>{const text=JSON.stringify(cctPriorityExample,null,2);document.getElementById("cctCostJson").value=text;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>cctSetCostStatus("예시 JSON을 입력창에 넣고 클립보드에도 복사했습니다.")).catch(()=>cctSetCostStatus("예시 JSON을 입력창에 넣었습니다."));else cctSetCostStatus("예시 JSON을 입력창에 넣었습니다.");});
document.getElementById("cctClearCosts").addEventListener("click",()=>{localStorage.removeItem(CCT_PRIORITY_DB_KEY);cctPriorityCosts=[];cctSetCostStatus("저장된 비용표를 삭제했습니다.");renderUpgradePriority();});
document.getElementById("cctGoldPass").addEventListener("change",renderUpgradePriority);document.getElementById("cctSort").addEventListener("change",renderUpgradePriority);document.getElementById("cctType").addEventListener("change",renderUpgradePriority);document.getElementById("cctRefreshPriority").addEventListener("click",renderUpgradePriority);
cctLoadCosts();

document.getElementById("deleteAccountBtn").addEventListener("click",deleteAccount);document.getElementById("resetCurrentAccountBtn").addEventListener("click",clearCurrent);
initialize();loadMapping();
setInterval(()=>{try{const now=Date.now();document.querySelectorAll("#upgradeList .item").forEach(item=>{const timer=item.querySelector(".timer");if(!timer)return;const index=Number(item.dataset.upgradeIndex),upgrade=currentAccount().upgrades[index];if(!upgrade)return;const remaining=Number(upgrade.endTime)-now,done=remaining<=0;timer.textContent=done?"✓ 완료":formatTime(remaining);item.classList.toggle("done",done);});if(document.getElementById("view-completed")?.classList.contains("active"))renderAllAccountSchedule();if(document.getElementById("view-upgrades")?.classList.contains("active")&&cctGetActiveSignature()!==cctPriorityActiveState)renderUpgradePriority();if(document.getElementById("view-heroes")?.classList.contains("active")){const cards=document.querySelectorAll("#heroList .hero-card"),heroes=(currentAccount().heroLevels||[]).filter(x=>x.village===heroVillage);heroes.forEach((hero,i)=>{const status=cards[i]?.querySelectorAll(".hero-card-category")[0];if(!status)return;const endTime=Number(hero.endTime)||0,legacyTimer=Number(hero.timer)||0,upgrading=endTime>0?endTime>now:legacyTimer>0;status.textContent=upgrading?"🔨 업글 중":"사용 가능";status.style.color=upgrading?"#f0ad4e":"#6bcf8b";});}}catch(e){console.error(e)}},1000);
