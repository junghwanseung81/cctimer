/* Live data remains disabled until a secure server proxy is configured. */
(() => {
  const API_BASE_URL = ""; // Set to the HTTPS URL of the server-side proxy.
  const REFRESH_MS = 10000;
  const $ = id => document.getElementById(id);
  const map = L.map("map").setView([37.5665,126.9780],11);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  const vehicleLayer = L.layerGroup().addTo(map);
  let selectedVehicle = null;
  function setStatus(message,connected=false){$("connection-label").textContent=message;document.querySelector(".status-dot").style.background=connected?"#078253":"#e3a33c";}
  function unavailable(){setStatus("실시간 API 연결 전");$("map-message").textContent="서울시 버스 API 인증 및 서버 연결이 필요합니다.";$("data-source").textContent="실시간 데이터 미연결";}
  function renderVehicles(vehicles){
    vehicleLayer.clearLayers();$("vehicle-count").textContent=vehicles.length+"대";$("vehicle-total").textContent=vehicles.length+"대";$("vehicle-list").replaceChildren();
    vehicles.forEach((bus,index)=>{
      if(Number.isFinite(Number(bus.lat))&&Number.isFinite(Number(bus.lng))){const marker=L.marker([Number(bus.lat),Number(bus.lng)]).addTo(vehicleLayer);marker.bindPopup(bus.label||"5713번 운행 차량");marker.on("click",()=>selectVehicle(bus.id));}
      const card=document.createElement("button");card.className="vehicle-card"+(selectedVehicle===bus.id?" selected":"");card.type="button";
      const title=document.createElement("strong");title.textContent=bus.label||("운행 차량 "+(index+1));
      const detail=document.createElement("span");detail.textContent=bus.nextStop?"다음 정류장 · "+bus.nextStop:"위치 정보 확인";card.append(title,detail);card.addEventListener("click",()=>selectVehicle(bus.id));$("vehicle-list").append(card);
    });
    if(!vehicles.length)$("vehicle-list").innerHTML='<div class="empty-state">현재 운행 차량 정보가 없습니다.</div>';
  }
  function selectVehicle(id){selectedVehicle=id;const bus=window.__buses?.find(item=>item.id===id);if(bus&&Number.isFinite(Number(bus.lat))&&Number.isFinite(Number(bus.lng)))map.setView([Number(bus.lat),Number(bus.lng)],15);renderVehicles(window.__buses||[]);}
  function renderRoute(route){
    $("stop-count").textContent=(route.stops||[]).length+"곳";$("route-summary").textContent=[route.start,route.end].filter(Boolean).join(" → ")||"5713번 전체 노선";$("stop-list").replaceChildren();
    (route.stops||[]).forEach((stop,index)=>{const li=document.createElement("li");li.textContent=stop.name||("정류장 "+(index+1));if(stop.arsId){const meta=document.createElement("span");meta.className="stop-meta";meta.textContent="정류장 번호 "+stop.arsId;li.append(meta);}$("stop-list").append(li);});
  }
  async function refresh(){
    if(!API_BASE_URL){unavailable();return;}
    try{
      const [routeRes,vehicleRes]=await Promise.all([fetch(API_BASE_URL+"/api/route/5713",{cache:"no-store"}),fetch(API_BASE_URL+"/api/vehicles/5713",{cache:"no-store"})]);
      if(!routeRes.ok||!vehicleRes.ok)throw new Error("API 응답 오류");
      const route=await routeRes.json(),vehicles=await vehicleRes.json();renderRoute(route);window.__buses=vehicles;renderVehicles(vehicles);
      $("updated-at").textContent=new Date().toLocaleTimeString("ko-KR");$("map-message").textContent=vehicles.length?"지도에서 버스를 선택해 위치를 확인하세요.":"현재 표시할 운행 차량이 없습니다.";setStatus("실시간 연결됨",true);$("data-source").textContent="서울시 버스정보";
    }catch(error){setStatus("데이터 조회 실패");$("map-message").textContent="버스 정보를 가져오지 못했습니다. 서버/API 설정을 확인해 주세요.";console.error(error);}
  }
  $("refresh-button").addEventListener("click",refresh);unavailable();
  if(API_BASE_URL){$("refresh-button").disabled=false;refresh();window.setInterval(refresh,REFRESH_MS);}
})();