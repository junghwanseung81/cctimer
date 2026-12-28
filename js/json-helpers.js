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
