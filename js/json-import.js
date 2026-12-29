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
// JSON에 포함된 슈퍼 유닛 강화 상태를 계정별로 추출합니다.
function extractSuperTroopActiveIds(json){
 const active=new Set();
 const addId=value=>{if(value!==undefined&&value!==null&&String(value).trim())active.add(String(value));};
 const record=(entry,assumeActive=false)=>{
  if(entry===null||entry===undefined||entry===false)return;
  if(typeof entry==="string"||typeof entry==="number"){if(assumeActive)addId(entry);return;}
  if(Array.isArray(entry)){entry.forEach(x=>record(x,assumeActive));return;}
  if(typeof entry!=="object")return;
  const id=entry.data??entry.id??entry.troopId??entry.troop_id??entry.unitId??entry.unit_id??entry.original_id??entry.originalId;
  const flags=["active","isActive","is_active","enabled","boosted","isBoosted","is_boosted"];
  const hasFlag=flags.some(k=>Object.prototype.hasOwnProperty.call(entry,k));
  const status=flags.some(k=>entry[k]===true||entry[k]===1||entry[k]==="true"||entry[k]==="active");
  const statusText=String(entry.status??entry.state??"").toLowerCase();
  const timer=Number(entry.timer??entry.remainingTime??entry.remaining_time??entry.duration??0);
  if(id!==undefined&&(status||statusText==="active"||statusText==="boosted"||(!hasFlag&&!["inactive","disabled","expired"].includes(statusText)&&timer>=0)))addId(id);
  Object.entries(entry).forEach(([key,value])=>{if(/^\d+$/.test(key)&&value!==false&&value!==0&&value!==null)addId(key);});
 };
 const visit=node=>{
  if(!node||typeof node!=="object")return;
  Object.entries(node).forEach(([key,value])=>{
   const normalized=key.toLowerCase().replace(/[^a-z]/g,"");
   if(normalized.includes("supertroop")||normalized==="superunits"||normalized==="superunit")record(value,true);
   else if(value&&typeof value==="object")visit(value);
  });
 };
 visit(json);
 return [...active];
}
function resolveImportAccount(json){
 const tag=String(json.tag||"").trim().toUpperCase();
 const playerName=String(json.name??json.playerName??json.player?.name??json.player?.playerName??"").trim();
 if(!tag){
  if(playerName){
   const namedIndex=accounts.findIndex(a=>String(a.name||"").trim()===playerName);
   if(namedIndex>=0){selectedAccount=namedIndex;return accounts[namedIndex];}
  }
  return currentAccount();
 }
 let index=accounts.findIndex(a=>String(a.tag||"").trim().toUpperCase()===tag);
 const mappedName=String(playerNames[tag]||"").trim();
 if(index<0){
  if(mappedName){
   index=accounts.findIndex(a=>String(a.name||"").trim()===mappedName&&(!a.tag||String(a.tag).trim().toUpperCase()===tag));
   if(index<0)index=accounts.findIndex(a=>!a.tag&&/^\d+번 계정$/.test(String(a.name||"")));
   if(index>=0)accounts[index].name=mappedName;
  }else if(playerName){
   index=accounts.findIndex(a=>String(a.name||"").trim()===playerName&&!a.tag);
  }
 }
 if(index<0){
  const account=newAccount(accounts.length+1);
  account.name=mappedName||playerName||("새 계정 "+tag);
  accounts.push(account);
  index=accounts.length-1;
 }
 selectedAccount=index;
 accounts[index].tag=tag;
 return accounts[index];
}
function importJSON(){
 try{
  const raw=document.getElementById("jsonInput").value.trim();if(!raw)return alert("JSON을 입력하세요.");const json=parseImportedJSON(raw);if(!json||typeof json!=="object"||Array.isArray(json))return alert("계정 JSON 객체 형식이 아닙니다.");if(json.timestamp===undefined)return alert("JSON timestamp가 없습니다.");
  const timestamp=parseTimestamp(json.timestamp);const mainHall=(json.buildings||[]).find(x=>Number(x.data)===1000001);const builderHall=(json.buildings2||[]).find(x=>Number(x.data)===1000034);const result=[],heroLevels=[];
  Object.keys(categories).forEach(category=>{if(!Array.isArray(json[category]))return;json[category].forEach(item=>{if(!item||item.data===undefined)return;if(category==="heroes"||category==="heroes2"){const heroLevel=item.lvl??item.level;if(heroLevel!==undefined){const heroTimer=Number(item.timer)||0;heroLevels.push({id:String(item.data),name:getName(item.data),category,level:heroLevel,timer:heroTimer,endTime:heroTimer>0?timestamp+heroTimer*1000:0,village:villageOf[category]});}}if(item.timer===undefined)return;const seconds=Number(item.timer);if(!Number.isFinite(seconds)||seconds<0)return;result.push({id:String(item.data),name:getName(item.data),category,categoryName:categories[category],village:villageOf[category],level:item.lvl??"-",seconds,endTime:timestamp+seconds*1000});});});
  const equipmentLevels=extractEquipment(json);const petLevels=extractPets(json);const spellLevels=(Array.isArray(json.spells)?json.spells:[]).filter(x=>x&&x.data!==undefined).map(x=>({id:String(x.data),name:getName(x.data),level:Number(x.lvl??x.level??0),village:"main"})).filter(x=>Number.isFinite(x.level)&&x.level>0);const buildingItems=extractBuildingItems(json);const superTroopActiveIds=extractSuperTroopActiveIds(json);
  // 병력의 현재 레벨은 업그레이드 중인지와 무관하게 전체 보유 목록에서 저장합니다.
  const troopLevels=[];
  ["units","units2","siege_machines"].forEach(category=>{
   const arr=Array.isArray(json[category])?json[category]:[];
   arr.forEach(item=>{
    if(!item||item.data===undefined)return;
    const level=Number(item.lvl??item.level??0);
    if(!Number.isFinite(level)||level<=0)return;
    troopLevels.push({id:String(item.data),name:getName(item.data),category,level,village:villageOf[category]||"main"});
   });
  });
  const a=resolveImportAccount(json);a.upgrades=result;a.heroLevels=heroLevels;a.equipmentLevels=equipmentLevels;a.spellLevels=spellLevels;a.petLevels=petLevels;a.buildingItems=buildingItems;a.troopLevels=troopLevels;a.superTroopActiveIds=superTroopActiveIds;
  // Use the in-game player name when the account still has its generated default label.
  const playerName=String(json.name??json.playerName??json.player?.name??json.player?.playerName??"").trim();
  if(playerName && /^\d+번 계정$/.test(String(a.name||""))) a.name=playerName;
  if(mainHall&&mainHall.lvl!==undefined)a.mainHallLevel=Number(mainHall.lvl);if(builderHall&&builderHall.lvl!==undefined)a.builderHallLevel=Number(builderHall.lvl);a.timestamp=timestamp;a.updatedAt=Date.now();a.tag=json.tag||a.tag||"";
  document.getElementById("manualPasteArea")?.classList.add("hidden");document.getElementById("jsonInput").value="";document.getElementById("clipboardStatus").textContent="JSON 가져오기 완료";
  renderAccounts();render();saveData();renderHomeAccounts();renderUpgradePriority();renderHeroes(a);if(document.getElementById("view-heroes")?.classList.contains("active"))selectInfoTab(currentInfoTab);
  alert("입력 완료!\n본마을 업그레이드: "+result.filter(x=>x.village==="main").length+"개\n장인기지 업그레이드: "+result.filter(x=>x.village==="builder").length+"개\n영웅 레벨 정보: "+heroLevels.length+"명\n영웅 장비: "+equipmentLevels.length+"개\n보유 펫: "+petLevels.length+"마리\n건물·함정: "+buildingItems.length+"종류");
 }catch(e){alert("JSON 처리 오류: "+e.message)}
}
function toggleInput(){document.getElementById("inputArea")?.classList.toggle("hidden")}
function clearText(){document.getElementById("jsonInput").value="";document.getElementById("clipboardStatus").textContent="JSON을 복사한 다음 자동 가져오기를 눌러주세요."}
function clearCurrent(){const a=currentAccount();if(!confirm("["+a.name+"] 계정의 업그레이드 및 영웅 정보를 초기화할까요?"))return;const fresh=newAccount(selectedAccount+1);fresh.id=a.id;fresh.name=a.name;accounts[selectedAccount]=fresh;renderAccounts();render();saveData();if(document.getElementById("view-heroes")?.classList.contains("active"))selectInfoTab(currentInfoTab);alert("계정 데이터가 초기화되었습니다.")}
