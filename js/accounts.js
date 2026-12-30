/* 태그에 등록된 플레이어 이름을 우선 표시하고, 미등록 태그는 기존 계정명을 사용합니다. */
function getAccountDisplayName(account){
 if(!account)return "";
 const tag=String(account.tag||"").trim().toUpperCase();
 return (tag&&playerNames[tag])?String(playerNames[tag]):(account.name||"계정");
}
async function loadPlayerNames(){
 try{
  const response=await fetch("json/player_names.json?v=20261229-jsonfolder1",{cache:"no-store"});
  if(!response.ok)throw new Error("json/player_names.json을 불러오지 못했습니다.");
  const data=await response.json();
  if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("json/player_names.json 형식이 올바르지 않습니다.");
  playerNames=Object.fromEntries(Object.entries(data).map(([tag,name])=>[String(tag).trim().toUpperCase(),String(name).trim()]).filter(([tag,name])=>tag&&name));
  renderAccounts();
  renderHomeAccounts();
  render();
  renderUpgradePriority();
 }catch(error){
  console.warn("플레이어 이름표를 불러오지 못했습니다.",error);
 }
}
function newAccount(number){return {id:"account_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),name:number+"번 계정",tag:"",mainHallLevel:null,builderHallLevel:null,builderCount:null,mainBuilderCount:null,builderBaseBuilderCount:null,upgrades:[],heroLevels:[],equipmentLevels:[],petLevels:[],buildingItems:[],timestamp:null,updatedAt:null};}
function initialize(){
 try{const saved=localStorage.getItem(STORAGE_KEY);if(saved){const data=JSON.parse(saved);if(Array.isArray(data.accounts)&&data.accounts.length){accounts=data.accounts;selectedAccount=Math.min(Number(data.selectedAccount)||0,accounts.length-1);currentVillage=data.currentVillage==="builder"?"builder":"main";}}}catch(e){console.error(e)}
 if(!accounts.length){for(let i=1;i<=5;i++)accounts.push(newAccount(i));}
 accounts.forEach(a=>{if(!Array.isArray(a.upgrades))a.upgrades=[];if(!Array.isArray(a.heroLevels))a.heroLevels=[];if(!Array.isArray(a.equipmentLevels))a.equipmentLevels=[];if(!Array.isArray(a.petLevels))a.petLevels=[];if(!Array.isArray(a.buildingItems))a.buildingItems=[];if(a.mainBuilderCount==null&&a.builderCount!=null)a.mainBuilderCount=Number(a.builderCount);a.mainBuilderCount=[2,3,4,5,6].includes(Number(a.mainBuilderCount))?Number(a.mainBuilderCount):null;a.builderBaseBuilderCount=[1,2,3].includes(Number(a.builderBaseBuilderCount))?Number(a.builderBaseBuilderCount):null;});
 renderAccounts();render();renderHomeAccounts();renderUpgradePriority();
}
function saveData(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({accounts,selectedAccount,currentVillage}));document.getElementById("saveStatus").textContent="✓ 저장 완료 · "+new Date().toLocaleTimeString();}catch(e){document.getElementById("saveStatus").textContent="저장 실패: "+e.message;}}
function currentAccount(){return accounts[selectedAccount]}
function renderAccounts(){
 const box=document.getElementById("accountTabs");box.innerHTML="";
 accounts.forEach((a,i)=>{const b=document.createElement("button");b.type="button";b.className="account-tab"+(i===selectedAccount?" active":"");const title=document.createElement("span");title.textContent=getAccountDisplayName(a);const small=document.createElement("small");small.textContent=getBuilderSummaryText(a);b.append(title,small);b.addEventListener("click",()=>switchAccount(i));box.appendChild(b);});
 document.getElementById("accountName").textContent=getAccountDisplayName(currentAccount());document.getElementById("accountTag").textContent=currentAccount().tag?"플레이어 태그: "+currentAccount().tag:"플레이어 태그 미등록";updateBuilderManager();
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
function addAccount(){accounts.push(newAccount(accounts.length+1));selectedAccount=accounts.length-1;renderAccounts();render();saveData();renderHomeAccounts()}
function renameAccount(){const a=currentAccount(),name=prompt("계정 이름",a.name);if(name===null||!name.trim())return;a.name=name.trim();renderAccounts();saveData();renderHomeAccounts()}
function deleteAccount(){if(accounts.length<=1)return alert("계정은 최소 1개 이상 유지해야 합니다.");if(!confirm("선택한 계정을 삭제할까요?"))return;accounts.splice(selectedAccount,1);selectedAccount=Math.min(selectedAccount,accounts.length-1);renderAccounts();render();saveData();renderHomeAccounts()}
