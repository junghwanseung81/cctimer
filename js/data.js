/*
 * 앱 전체에서 사용하는 공통 데이터와 상태를 정의합니다.
 * - 저장소 키와 외부 데이터 주소
 * - 계정 및 화면 선택 상태
 * - 카테고리·마을 구분 정보
 * - 영웅 장비 이름, 영웅 연결 정보, 아이콘 주소와 필터 순서
 * 다른 기능 파일에서 이 값들을 참조하므로 데이터 정의만 담당합니다.
 */
"use strict";
const STORAGE_KEY="COC_MULTI_TIMER_V1";
const GIST_ID="a8449943df45100c5f1e1359cd9ec67a";
const ASSET="https://assets.clashk.ing";
const STATIC_DATA_URL="https://raw.githubusercontent.com/ClashKingInc/clashy.py/main/coc/static/static_data.json";
let accounts=[];
let selectedAccount=0;
let currentVillage="main";
let heroVillage="main";
let equipmentHeroFilter="all";
let buildingVillage="main";
let buildingFilter="all";
let mapping={};
let assetMapping={};
let buildingMetaMapping={};
let mappingReady=false;
let buildingStaticReady=false;

// 화면에 표시할 데이터 카테고리의 한국어 이름입니다.
const categories={
 buildings:"본마을 건물",traps:"본마을 함정",units:"본마을 유닛",siege_machines:"시즈 머신",
 heroes:"본마을 영웅",spells:"마법",pets:"펫",equipment:"영웅 장비",buildings2:"장인기지 건물",
 traps2:"장인기지 함정",units2:"장인기지 유닛",heroes2:"장인기지 영웅"
};
// 각 카테고리가 본마을 또는 장인기지 중 어디에 속하는지 구분합니다.
const villageOf={buildings:"main",traps:"main",units:"main",siege_machines:"main",heroes:"main",spells:"main",pets:"main",equipment:"main",buildings2:"builder",traps2:"builder",units2:"builder",heroes2:"builder"};

/* 장비 ID는 JSON의 data 값을 기준으로 매칭. 번호 표시는 ID 끝자리 + 1(1~64). */
const EQUIPMENT_INFO={
 "90000000":{en:"Barbarian Puppet",ko:"바바리안 인형",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000001":{en:"Rage Vial",ko:"분노 물약",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000002":{en:"Archer Puppet",ko:"아처 인형",hero:"archer_queen",heroName:"아처 퀸"},
 "90000003":{en:"Invisibility Vial",ko:"투명 마법",hero:"archer_queen",heroName:"아처 퀸"},
 "90000004":{en:"Fire Heart",ko:"불꽃 심장",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000005":{en:"Life Gem",ko:"생명 보석",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000006":{en:"Seeking Shield",ko:"추적 방패",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000007":{en:"Royal Gem",ko:"로얄 보석",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000008":{en:"Earthquake Boots",ko:"지진 부츠",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000009":{en:"Hog Rider Puppet",ko:"호그라이더 인형",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000010":{en:"Giant Gauntlet",ko:"자이언트 건틀릿",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000011":{en:"Vampstache",ko:"흡혈 수염",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000012":{en:"Haste Vial",ko:"신속 마법병",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000013":{en:"Rocket Spear",ko:"로켓 창",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000014":{en:"Spiky Ball",ko:"스파이키볼",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000015":{en:"Frozen Arrow",ko:"얼음 화살",hero:"archer_queen",heroName:"아처 퀸"},
 "90000016":{en:"Monolith Arrow",ko:"모놀리스 화살",hero:"archer_queen",heroName:"아처 퀸"},
 "90000017":{en:"Giant Arrow",ko:"자이언트 화살",hero:"archer_queen",heroName:"아처 퀸"},
 "90000019":{en:"Heroic Torch",ko:"투지 횃불",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000020":{en:"Healer Puppet",ko:"치유사 인형",hero:"archer_queen",heroName:"아처 퀸"},
 "90000022":{en:"Fireball",ko:"파이어볼",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000024":{en:"Rage Gem",ko:"분노 보석",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000032":{en:"Snake Bracelet",ko:"스네이크 팔찌",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000034":{en:"Healing Tome",ko:"치유의 책",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000035":{en:"Dark Crown",ko:"다크 크라운",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000039":{en:"Magic Mirror",ko:"마법 반사경",hero:"archer_queen",heroName:"아처 퀸"},
 "90000040":{en:"Electro Boots",ko:"일렉트로닉 부츠",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000041":{en:"Lavaloon Puppet",ko:"라벌 인형",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000042":{en:"Henchmen Puppet",ko:"보디가드 인형",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000043":{en:"Dark Orb",ko:"다크 오브",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000044":{en:"Metal Pants",ko:"메탈 바지",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000047":{en:"Noble Iron",ko:"노블 아이언",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000048":{en:"Action Figure",ko:"액션 피규어",hero:"archer_queen",heroName:"아처 퀸"},
 "90000049":{en:"Meteor Staff",ko:"유성추 지팡이",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000050":{en:"Frost Flake",ko:"서리조각",hero:"royal_champion",heroName:"로얄 챔피언"},
 "90000051":{en:"Stick Horse",ko:"말머리 막대",hero:"barbarian_king",heroName:"바바리안 킹"},
 "90000052":{en:"Eternal Tome",ko:"영원의 책",hero:"grand_warden",heroName:"그랜드 워든"},
 "90000053":{en:"Rocket Backpack",ko:"로켓 배낭",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000056":{en:"Stun Blaster",ko:"스턴 블래스터",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000057":{en:"Flame Blower",ko:"화염 분사기",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000059":{en:"Electro Fangs",ko:"일렉트로닉 송곳니",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000060":{en:"Revenge Deck",ko:"복수덱",hero:"dragon_duke",heroName:"드래곤 듀크"},
 "90000061":{en:"Portal Pendant",ko:"포털 펜던트",hero:"minion_prince",heroName:"미니언 프린스"},
 "90000063":{en:"Blizzard Axe",ko:"블리자드 도끼",hero:"barbarian_king",heroName:"바바리안 킹"}
};
// 장비 ID별 아이콘 이미지 주소입니다. 등록되지 않은 장비는 기본 이미지 처리 로직을 사용합니다.
const EQUIPMENT_ICON_URLS={
 "90000000":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-barbarian-puppet-8.webp",
 "90000001":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-rage-vial-8.webp",
 "90000008":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-earthquake-boots-8.webp",
 "90000011":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-vampstache-8.webp",
 "90000010":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-giant-gauntlet-8.webp",
 "90000014":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-spiky-ball-8.webp",
 "90000032":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-snake-bracelet-8.webp",
 "90000051":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-stick-horse-8.webp",
 "90000063":"https://cocwarbase.com/wp-content/uploads/2026/12/barbarian-king-blizzard-axe-9.webp",
 "90000002":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-archer-puppet-5.webp",
 "90000003":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-invisibility-vial-5.webp",
 "90000017":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-giant-arrow-5.webp",
 "90000020":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-healer-puppet-5.webp",
 "90000015":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-frozen-arrow-5.webp",
 "90000039":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-magic-mirror-5.webp",
 "90000048":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-action-figure-5.webp",
 "90000016":"https://cocwarbase.com/wp-content/uploads/2026/12/archer-queen-monolith-arrow-5.webp",
 "90000042":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-henchmen-puppet-3.webp",
 "90000043":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-dark-orb-3.webp",
 "90000044":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-metal-pants-3.webp",
 "90000047":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-noble-iron-3.webp",
 "90000035":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-dark-crown-3.webp",
 "90000049":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-meteor-staff-3.webp",
 "90000061":"https://cocwarbase.com/wp-content/uploads/2026/12/minion-prince-portal-pendant-icon-3.webp",
 "90000052":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-eternal-tome-2.webp",
 "90000005":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-life-gem-2.webp",
 "90000024":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-rage-gem-2.webp",
 "90000034":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-healing-tome-2.webp",
 "90000022":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-fireball-2.webp",
 "90000041":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-lavaloon-puppet-2.webp",
 "90000019":"https://cocwarbase.com/wp-content/uploads/2026/12/grand-warden-heroic-torch-2.webp",
 "90000007":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-royal-gem-1.webp",
 "90000006":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-seeking-shield-1.webp",
 "90000009":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-hog-rider-puppet-1.webp",
 "90000012":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-haste-vial-1.webp",
 "90000013":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-rocket-spear-1.webp",
 "90000040":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-electro-boots-1.webp",
 "90000050":"https://cocwarbase.com/wp-content/uploads/2026/12/royal-champion-frost-flake-1.webp",
 "90000004":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-fire-heart-2.webp",
 "90000057":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-flame-blower-2.webp",
 "90000056":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-stun-blaster-2.webp",
 "90000059":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-electro-fangs-2.webp",
 "90000053":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-rocket-backpack-2.webp",
 "90000060":"https://cocwarbase.com/wp-content/uploads/2026/12/dragon-duke-revenge-card-2.webp"
};
// 장비 목록 등에서 사용할 영웅별 필터 선택 항목입니다.
const HERO_FILTERS=[
 {id:"all",label:"전체"},
 {id:"barbarian_king",label:"바바리안 킹"},
 {id:"archer_queen",label:"아처 퀸"},
 {id:"minion_prince",label:"미니언 프린스"},
 {id:"grand_warden",label:"그랜드 워든"},
 {id:"royal_champion",label:"로얄 챔피언"},
 {id:"dragon_duke",label:"드래곤 듀크"},
 {id:"unknown",label:"미확인"}
];
// 영웅을 화면에 표시할 때 사용하는 고정 순서입니다.
const HERO_ORDER=["barbarian_king","archer_queen","minion_prince","grand_warden","royal_champion","dragon_duke","unknown"];
// 영웅별 기본 표시 아이콘(이모지)입니다.
const HERO_EMOJI={barbarian_king:"👑",archer_queen:"🏹",minion_prince:"🪽",grand_warden:"🧙",royal_champion:"🛡️",dragon_duke:"🐉",unknown:"❔"};
