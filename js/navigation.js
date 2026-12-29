/* 정보 화면의 영웅·장비·펫·건물 탭을 전환하고 선택한 내용을 다시 그립니다. */
function selectInfoTab(tab){
 const allowed=["heroes","equipment","pets","buildings","maxlevels"];
 if(!allowed.includes(tab))return;
 currentInfoTab=tab;
 const ids={heroes:"info-heroes",equipment:"info-equipment",pets:"info-pets",buildings:"info-buildings",maxlevels:"info-maxlevels"};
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
  if(tab==="maxlevels")renderMaxLevels(account);
 }
}

/* 업글 현황 화면의 진행 상태와 비용 탭을 전환합니다. 비용 탭을 선택하면 우선순위 목록을 갱신합니다. */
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

/* 하단 메뉴에서 선택한 메인 화면을 표시하고, 화면별 진입 시 필요한 데이터를 갱신합니다. */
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
 if(view==="heroes"){selectInfoTab(currentInfoTab);renderHeroes(currentAccount());renderEquipment(currentAccount());renderPets(currentAccount());renderBuildings(currentAccount());if(currentInfoTab==="maxlevels")renderMaxLevels(currentAccount());}
}
