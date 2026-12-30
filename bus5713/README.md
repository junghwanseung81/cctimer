# 서울 5713번 버스 추적 페이지

정적 웹 화면은 GitHub Pages에서 공개할 수 있습니다.

- 페이지 경로: https://junghwanseung81.github.io/cctimer/bus5713/
- 지도: Leaflet + OpenStreetMap
- 갱신 간격: 10초
- 화면: 실시간 지도, 노선 정류장 목록, 운행 차량 목록

## 현재 상태

화면과 지도 UI의 기본 골격만 준비되어 있습니다. **실시간 버스 데이터는 아직 연결되지 않았습니다.** 브라우저 코드에 인증키를 넣지 않도록 서버 측 프록시를 연결하는 구조로 설계했습니다.

## 실시간 연동에 필요한 작업

1. 서울시 버스정보 API의 유효한 인증키와 API 사용 가능 여부를 확보합니다.
2. 서버리스 프록시(예: Cloudflare Worker)에 인증키를 비밀 환경변수로 등록합니다.
3. 프록시에서 다음 JSON 응답을 제공합니다.
   - GET /api/route/5713: 노선 기점, 종점, 정류장 배열(stops: name, arsId, lat, lng)
   - GET /api/vehicles/5713: 차량 배열(id, label, lat, lng, nextStop)
4. app.js의 API_BASE_URL에 프록시 HTTPS 주소를 설정합니다.

## 인증키 발급 관련 주의

서울시 데이터 포털의 버스 노선 정보 페이지에는 2025년 9월 26일 국가정보자원관리원 화재 이후 신규 인증키 발급이 불가하며 기존 인증키만 사용할 수 있다고 안내되어 있습니다. 실제 연동 전 현재 발급/이용 가능 여부를 확인해야 합니다.

공식 안내:
- https://data.seoul.go.kr/dataList/OA-15336/L/1/datasetView.do
- https://data.seoul.go.kr/dataList/OA-1095/L/1/datasetView.do
- https://data.seoul.go.kr/together/mypage/actkeyMain.do
