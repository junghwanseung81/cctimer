function renderHomeAccounts(){
 const root=document.getElementById("homeAccountCards");
 if(!root)return;
 root.innerHTML="";
 const imported=accounts.map((account,index)=>({account,index})).filter(x=>x.account.timestamp&&Number(x.account.mainHallLevel)>0);
 if(!imported.length){
  root.innerHTML='<div class="home-account-empty">계정 JSON을 가져오면 각 계정의 마을회관 사진과 레벨이 여기에 표시됩니다.</div>';
  return;
 }
 imported.forEach(({account,index})=>{
  const level=Math.max(1,Number(account.mainHallLevel)||1);
  const card=document.createElement("div");
  card.className="home-account-card";
  card.setAttribute("role","button");
  card.tabIndex=0;
  card.setAttribute("aria-label",(account.name||((index+1)+"번 계정"))+", 마을회관 "+level+"레벨");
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
  name.textContent=account.name||((index+1)+"번 계정");
  const levelText=document.createElement("span");
  levelText.textContent="마을회관 "+level+"레벨";
  const meta=document.createElement("small");
  meta.textContent=account.tag||("계정 "+(index+1));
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
