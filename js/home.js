function renderHomeAccounts(){
 const root=document.getElementById("homeAccountCards");
 if(!root)return;
 root.innerHTML="";
 const homeAccounts=accounts.map((account,index)=>({account,index}));
 if(!homeAccounts.length){
  root.innerHTML='<div class="home-account-empty">계정을 추가하면 여기에 표시됩니다.</div>';
  return;
 }
 homeAccounts.forEach(({account,index})=>{
  const hasHall=Number(account.mainHallLevel)>0;
  const level=hasHall?Math.max(1,Number(account.mainHallLevel)):1;
  const card=document.createElement("div");
  card.className="home-account-card";
  card.setAttribute("role","button");
  card.tabIndex=0;
  card.setAttribute("aria-label",(getAccountDisplayName(account)||((index+1)+"번 계정"))+", 마을회관 "+level+"레벨");
  const imageWrap=document.createElement("div");
  imageWrap.className="home-account-icon";
  const img=document.createElement("img");
  img.alt="마을회관 "+level+"레벨";
  img.loading="lazy";
  img.decoding="async";
  // 해당 레벨 이미지가 있으면 사용하고, 없으면 저장소의 기본 마을회관 이미지로 대체합니다.
  let triedBase=false,triedKarina=false;
  img.onerror=()=>{
   if(!triedBase){
    triedBase=true;
    img.src="assets/buildings/home-village/town_hall/level_1.webp";
    return;
   }
   if(!triedKarina){
    triedKarina=true;
    img.alt="기본 이미지";
    img.src="assets/karina.webp";
    return;
   }
   img.remove();
   const fallback=document.createElement("span");
   fallback.className="home-account-fallback";
   fallback.textContent="🏰";
   imageWrap.appendChild(fallback);
  };
  img.src="assets/buildings/home-village/town_hall/level_"+level+".webp";
  imageWrap.appendChild(img);
  const info=document.createElement("div");
  info.className="home-account-info";
  const name=document.createElement("strong");
  name.textContent=getAccountDisplayName(account)||((index+1)+"번 계정");
  const levelText=document.createElement("span");
  levelText.textContent=hasHall?"마을회관 "+level+"레벨":"마을회관 정보 없음";
  const meta=document.createElement("small");
  meta.textContent=account.tag||"플레이어 태그 미등록";
  info.append(name,levelText,meta);
  card.append(imageWrap,info);
  const openAccount=()=>{
   selectedAccount=index;
   switchMainView("settings");
   renderAccounts();
   render();
   saveData();
  };
  card.addEventListener("click",openAccount);
  card.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openAccount();}});
  root.appendChild(card);
 });
}
