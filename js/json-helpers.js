function parseTimestamp(value){const n=Number(value);if(!Number.isFinite(n))throw new Error("timestamp 오류");return n<100000000000?n*1000:n}
async function importClipboardJSON(){
 const status=document.getElementById("clipboardStatus"),area=document.getElementById("manualPasteArea"),input=document.getElementById("jsonInput");
 try{
  status.textContent="저장소의 coc.json 불러오는 중...";
  const response=await fetch("./coc.json?ts="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("coc.json 파일을 불러오지 못했습니다. (HTTP "+response.status+")");
  const raw=await response.text();
  const parsed=parseImportedJSON(raw);
  if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)||parsed.timestamp===undefined)throw new Error("저장소 coc.json의 계정 JSON 형식이 올바르지 않습니다.");
  input.value=raw;
  area.classList.remove("hidden");
  status.textContent="저장소 coc.json을 입력창에 불러왔습니다. 아래 '붙여넣은 JSON 추가'를 눌러 계정에 적용하세요.";
 }catch(e){
  area.classList.remove("hidden");
  status.textContent="저장소 JSON 자동 불러오기 실패: "+e.message+" 클립보드 JSON을 직접 붙여넣을 수 있습니다.";
  input.focus();
 }
}
function extractEquipment(json){
 const sources=[json.equipment,json.equipments,json.heroEquipment,json.hero_equipment,json.heroEquipments];
 let source=sources.find(Array.isArray)||[];
 // 일부 export는 equipment 배열을 별도 하위 객체 안에 담기도 하므로 배열 항목만 처리한다.
 return source.filter(x=>x&&typeof x==="object"&&(x.data!==undefined||x.id!==undefined||x.dataId!==undefined)).map(x=>{
  const id=String(x.data??x.id??x.dataId);const info=equipmentInfo(id);const rawLevel=x.lvl??x.level??1;const level=Number(rawLevel);
  return {id,level:Number.isFinite(level)?level:1,name:info.ko,englishName:info.en,hero:info.hero,heroName:info.heroName,number:equipmentNumber(id),category:"equipment",assetName:info.en,fallbackIcon:info.hero==="unknown"?"❔":"⚔️"};
 });
}
