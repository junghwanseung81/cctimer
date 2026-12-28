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
