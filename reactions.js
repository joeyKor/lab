// Reaction Engine for all 118 × 118 element combinations

const RADIOACTIVE_HIGH = new Set([
  "Tc", "Pm", "Po", "At", "Rn", "Fr", "Ra", "Ac", "Th", "Pa", "U", "Np", "Pu", "Am", "Cm",
  "Bk", "Cf", "Es", "Fm", "Md", "No", "Lr",
  "Rf", "Db", "Sg", "Bh", "Hs", "Mt", "Ds", "Rg", "Cn", "Nh", "Fl", "Mc", "Lv", "Ts", "Og",
]);

const SUPERHEAVY = new Set([
  "Rf", "Db", "Sg", "Bh", "Hs", "Mt", "Ds", "Rg", "Cn", "Nh", "Fl", "Mc", "Lv", "Ts", "Og",
]);

const METAL_CATS = new Set([
  "alkali", "alkaline", "transition", "post-transition", "lanthanide", "actinide",
]);

const DANGER_META = {
  safe: { label: "안전", cls: "safe" },
  caution: { label: "주의", cls: "caution" },
  danger: { label: "위험", cls: "danger" },
  extreme: { label: "극위험", cls: "extreme" },
};

function pairKey(a, b) {
  return [a, b].sort().join("+");
}

// Curated iconic reactions (key sorted alphabetically)
const CURATED_REACTIONS = {
  "H+O": {
    formula: "H₂O",
    name: "물 (Water)",
    type: "공유 결합 · 연소",
    equation: "2H₂ + O₂ → 2H₂O + 열",
    state: "액체",
    danger: "caution",
    effect: "explode",
    desc: "수소와 산소에 불꽃을 가하면 강한 폭발음과 함께 열을 방출하며 물이 생성됩니다. 생명의 근원인 용매입니다.",
    tags: ["발열 반응", "폭명기", "생명 필수"],
  },
  "Cl+Na": {
    formula: "NaCl",
    name: "염화나트륨 (소금)",
    type: "이온 결합",
    equation: "2Na + Cl₂ → 2NaCl",
    state: "고체",
    danger: "danger",
    effect: "explode",
    desc: "반응성이 큰 나트륨 금속과 유독한 염소 기체가 격렬한 노란 불꽃을 내며 만나 우리가 먹는 하얀 소금 결정이 됩니다!",
    tags: ["이온 결정", "강한 발열", "식용 소금"],
  },
  "C+O": {
    formula: "CO₂ / CO",
    name: "이산화탄소 (조건에 따라 일산화탄소)",
    type: "산화 · 연소",
    equation: "C + O₂ → CO₂ (불완전 연소 시 2CO)",
    state: "기체",
    danger: "caution",
    effect: "heat",
    desc: "산소가 충분하면 숯이나 탄소가 타며 이산화탄소가 되고, 산소가 부족하면 독성이 강한 일산화탄소가 생깁니다.",
    tags: ["연소 반응", "온실 기체", "불완전연소 주의"],
  },
  "H+N": {
    formula: "NH₃",
    name: "암모니아 (Ammonia)",
    type: "공유 결합",
    equation: "N₂ + 3H₂ ⇌ 2NH₃ (고온·고압·촉매)",
    state: "기체",
    danger: "caution",
    effect: "bubble",
    desc: "하버-보슈법으로 합성되는 자극성 기체로, 비료와 다양한 화학 물질의 핵심 원료입니다.",
    tags: ["하버-보슈법", "자극성 냄새", "비료 원료"],
  },
  "Cl+H": {
    formula: "HCl",
    name: "염화수소 (물에 녹이면 염산)",
    type: "공유 결합 · 강산",
    equation: "H₂ + Cl₂ → 2HCl",
    state: "기체",
    danger: "danger",
    effect: "toxic",
    desc: "빛이나 열을 받으면 폭발적으로 반응해 자극성 기체인 염화수소가 생성되며, 물에 녹이면 강력한 산(염산)이 됩니다.",
    tags: ["부식성", "강산", "빛 반응 폭발"],
  },
  "F+H": {
    formula: "HF",
    name: "플루오린화수소 (불산)",
    type: "공유 결합 · 맹독성",
    equation: "H₂ + F₂ → 2HF",
    state: "기체/액체",
    danger: "extreme",
    effect: "explode",
    desc: "어두운 저온에서도 격렬하게 폭발하며 반응합니다. 생성된 HF는 유리까지 녹일 정도로 위험하고 맹독성입니다.",
    tags: ["유리 부식", "극심한 발열", "맹독성"],
  },
  "C+H": {
    formula: "CH₄",
    name: "메테인 (천연가스 주성분)",
    type: "공유 결합",
    equation: "C + 2H₂ → CH₄",
    state: "기체",
    danger: "caution",
    effect: "bubble",
    desc: "가장 단순한 탄화수소로, 가정용 도시가스(LNG)의 주성분이며 연료로 널리 쓰입니다.",
    tags: ["탄화수소", "연료", "가연성"],
  },
  "Fe+O": {
    formula: "Fe₂O₃",
    name: "산화철 (녹 / 적철석)",
    type: "산화-환원",
    equation: "4Fe + 3O₂ → 2Fe₂O₃",
    state: "고체",
    danger: "safe",
    effect: "heat",
    desc: "철이 산소(특히 수분이 있을 때)와 만나 붉은 갈색의 산화철(녹)로 변합니다. 손난로의 발열 원리이기도 합니다.",
    tags: ["부식", "손난로 원리", "붉은 갈색"],
  },
  "C+Fe": {
    formula: "Fe-C",
    name: "강철 (Steel)",
    type: "합금 · 침입형 고용체",
    equation: "Fe + C(소량) → 강철 합금",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "철에 소량의 탄소를 섞으면 단단하고 질긴 강철이 됩니다. 건축물, 자동차, 선박 등 현대 문명의 뼈대입니다.",
    tags: ["핵심 합금", "고강도", "건축·기계"],
  },
  "Cu+Sn": {
    formula: "Cu-Sn",
    name: "청동 (Bronze)",
    type: "합금",
    equation: "Cu + Sn → 청동",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "구리에 주석을 섞어 만든 인류 최초의 대표 합금입니다. 순수 구리보다 훨씬 단단해 청동기 시대를 열었습니다.",
    tags: ["청동기 시대", "조각상", "내식성"],
  },
  "Cu+Zn": {
    formula: "Cu-Zn",
    name: "황동 (Brass)",
    type: "합금",
    equation: "Cu + Zn → 황동",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "금빛을 띠는 구리-아연 합금으로, 소리가 맑아 관악기나 장식품, 문손잡이 등에 많이 쓰입니다.",
    tags: ["금빛 합금", "관악기", "가공성 우수"],
  },
  "Mg+O": {
    formula: "MgO",
    name: "산화마그네슘",
    type: "연소 · 이온 결합",
    equation: "2Mg + O₂ → 2MgO",
    state: "고체",
    danger: "danger",
    effect: "explode",
    desc: "눈이 부실 정도로 강렬한 백색 섬광을 내뿜으며 타오른 뒤 하얀 가루(산화마그네슘)가 남습니다.",
    tags: ["강렬한 백색광", "불꽃놀이", "섬광탄"],
  },
  "Na+O": {
    formula: "Na₂O / Na₂O₂",
    name: "산화나트륨 / 과산화나트륨",
    type: "산화 · 이온 결합",
    equation: "4Na + O₂ → 2Na₂O",
    state: "고체",
    danger: "danger",
    effect: "heat",
    desc: "나트륨 금속의 자른 단면이 공기 중 산소와 즉시 반응해 광택을 잃고, 가열하면 밝은 노란 불꽃으로 탑니다.",
    tags: ["빠른 산화", "노란 불꽃", "기름 보관"],
  },
  "F+K": {
    formula: "KF",
    name: "플루오린화칼륨",
    type: "격렬한 이온 결합",
    equation: "2K + F₂ → 2KF",
    state: "고체",
    danger: "extreme",
    effect: "explode",
    desc: "주기율표에서 가장 반응성이 큰 비금속(F)과 매우 반응성이 큰 금속(K)의 만남! 접촉 즉시 폭발적인 빛과 열을 냅니다.",
    tags: ["초격렬 반응", "폭발 주의", "이온 결정"],
  },
  "Cs+F": {
    formula: "CsF",
    name: "플루오린화세슘",
    type: "최고 수준의 이온 결합",
    equation: "2Cs + F₂ → 2CsF",
    state: "고체",
    danger: "extreme",
    effect: "explode",
    desc: "전기음성도 차이가 가장 큰 대표 조합으로, 엄청난 에너지 방출과 함께 순식간에 이온 결정이 만들어집니다.",
    tags: ["극한 발열", "전기음성도 최대", "위험"],
  },
  "O+Si": {
    formula: "SiO₂",
    name: "이산화규소 (석영 / 유리 원료)",
    type: "공유 결정",
    equation: "Si + O₂ → SiO₂",
    state: "고체",
    danger: "safe",
    effect: "crystal",
    desc: "모래, 수정, 석영의 주성분이며 투명한 유리와 반도체 절연막의 핵심 물질입니다.",
    tags: ["석영·수정", "유리 원료", "지각 주성분"],
  },
  "O+S": {
    formula: "SO₂",
    name: "이산화황",
    type: "산화 · 공유 결합",
    equation: "S + O₂ → SO₂",
    state: "기체",
    danger: "caution",
    effect: "toxic",
    desc: "황을 태우면 푸른 불꽃과 함께 매캐한 냄새의 이산화황이 발생합니다. 산성비의 주요 원인 중 하나입니다.",
    tags: ["푸른 불꽃", "산성비 원인", "자극성 기체"],
  },
  "H+S": {
    formula: "H₂S",
    name: "황화수소",
    type: "공유 결합 · 유독 기체",
    equation: "H₂ + S → H₂S",
    state: "기체",
    danger: "danger",
    effect: "toxic",
    desc: "달걀 썩는 냄새가 나는 유독성·가연성 기체입니다. 화산 가스나 온천 지대에서 발생합니다.",
    tags: ["유독 기체", "달걀 썩은 냄새", "화산 가스"],
  },
  "N+O": {
    formula: "NO / NO₂",
    name: "일산화질소 / 이산화질소",
    type: "공유 결합",
    equation: "N₂ + O₂ → 2NO (공기 중 2NO₂)",
    state: "기체",
    danger: "caution",
    effect: "toxic",
    desc: "번개나 고온 엔진 내부에서 질소와 산소가 결합해 생성됩니다. NO₂는 붉은 갈색의 유독 기체입니다.",
    tags: ["고온 필요", "적갈색 기체", "대기 오염"],
  },
  "Ag+S": {
    formula: "Ag₂S",
    name: "황화은 (은이 검게 변하는 원인)",
    type: "산화-환원",
    equation: "2Ag + S → Ag₂S",
    state: "고체",
    danger: "safe",
    effect: "crystal",
    desc: "은반지나 은수저가 시간이 지나며 검게 변색되는 이유는 공기 중의 황 성분과 반응해 황화은 막을 만들기 때문입니다.",
    tags: ["변색 원리", "검은 피막", "은 장신구"],
  },
  "Au+Hg": {
    formula: "Au-Hg",
    name: "금 아말감 (Gold Amalgam)",
    type: "합금 · 용해",
    equation: "Au + Hg → 금 아말감",
    state: "반고체/액체",
    danger: "danger",
    effect: "metal",
    desc: "액체 금속인 수은은 금을 마치 설탕처럼 녹여 은빛 합금(아말감)을 만듭니다. 수은 증기는 유독합니다.",
    tags: ["아말감", "수은 중독 주의", "금 정련"],
  },
  "Al+O": {
    formula: "Al₂O₃",
    name: "산화알루미늄 (사파이어/루비의 기본)",
    type: "산화 · 이온 결합",
    equation: "4Al + 3O₂ → 2Al₂O₃",
    state: "고체",
    danger: "safe",
    effect: "crystal",
    desc: "알루미늄 표면에 얇은 보호 피막을 만들어 녹슬지 않게 합니다. 단결정 형태는 커런덤(루비·사파이어)입니다.",
    tags: ["보호 피막", "보석 결정", "강옥"],
  },
  "Al+Ti": {
    formula: "Ti-Al",
    name: "타이타늄-알루미늄 합금",
    type: "항공용 합금",
    equation: "Ti + Al → 고강도 경량 합금",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "가볍고 녹슬지 않으며 열과 충격에 매우 강해 항공기 엔진, 우주선, 고급 스포츠 장비에 쓰입니다.",
    tags: ["항공·우주", "초경량 고강도", "내열 합금"],
  },
  "Cr+Fe": {
    formula: "Fe-Cr",
    name: "스테인리스강 계열 합금",
    type: "합금 · 부동태 피막",
    equation: "Fe + Cr(10.5%↑) → 내식성 합금",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "철에 크로뮴을 첨가하면 표면에 보이지 않는 보호막이 생겨 녹에 매우 강한 스테인리스강의 기본이 됩니다.",
    tags: ["녹 방지", "주방·의료", "내식 합금"],
  },
  "B+N": {
    formula: "BN",
    name: "질화붕소",
    type: "공유 결정",
    equation: "2B + N₂ → 2BN",
    state: "고체",
    danger: "safe",
    effect: "crystal",
    desc: "육방정계는 흑연처럼 부드러운 고체 윤활제로, 입방정계(c-BN)는 다이아몬드에 버금가는 초경질 물질입니다.",
    tags: ["초경질 소재", "고온 안정", "신소재"],
  },
  "C+Si": {
    formula: "SiC",
    name: "탄화규소 (실리콘 카바이드)",
    type: "공유 결정",
    equation: "Si + C → SiC",
    state: "고체",
    danger: "safe",
    effect: "crystal",
    desc: "매우 단단하고 고온에 강해 사포 연마재, 방탄판, 차세대 전력 반도체(SiC)의 핵심 소재로 사용됩니다.",
    tags: ["전력 반도체", "초고경도", "내열 세라믹"],
  },
  "N+Ti": {
    formula: "TiN",
    name: "질화타이타늄",
    type: "세라믹 코팅",
    equation: "2Ti + N₂ → 2TiN",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "황금색을 띠는 초경질 세라믹으로 드릴 비트나 공구 표면에 코팅해 수명을 크게 늘립니다.",
    tags: ["황금빛 코팅", "공구 강화", "고경도"],
  },
  "C+Ca": {
    formula: "CaC₂",
    name: "탄화칼슘 (카바이드)",
    type: "이온성 탄화물",
    equation: "Ca + 2C → CaC₂",
    state: "고체",
    danger: "caution",
    effect: "heat",
    desc: "물을 만나면 가연성 아세틸렌(C₂H₂) 기체를 발생시킵니다. 옛날 광부 램프나 용접 가스 원료로 쓰였습니다.",
    tags: ["아세틸렌 생성", "용접 가스", "수분 주의"],
  },
  "Co+Li": {
    formula: "LiCoO₂ 전구체",
    name: "리튬-코발트 배터리 계통 소재",
    type: "이차전지 소재",
    equation: "Li + Co (+ O₂) → LiCoO₂ 양극재",
    state: "고체",
    danger: "caution",
    effect: "crystal",
    desc: "스마트폰·노트북에 쓰이는 리튬이온 배터리의 대표적 양극재(LCO)를 구성하는 핵심 금속 조합입니다.",
    tags: ["리튬이온 배터리", "에너지 저장", "산소 결합 필요"],
  },
  "F+Xe": {
    formula: "XeF₂ / XeF₄",
    name: "플루오린화제논",
    type: "비활성 기체의 예외적 결합",
    equation: "Xe + F₂ → XeF₂",
    state: "고체",
    danger: "danger",
    effect: "crystal",
    desc: "반응하지 않을 것 같던 비활성 기체 제논(Xe)이 최강의 산화제 플루오린(F)을 만나 실제로 만든 화합물입니다!",
    tags: ["화학 교과서 반전", "고체 결정", "강한 산화제"],
  },
  "Ca+O": {
    formula: "CaO",
    name: "산화칼슘 (생석회)",
    type: "산화 · 이온 결합",
    equation: "2Ca + O₂ → 2CaO",
    state: "고체",
    danger: "caution",
    effect: "heat",
    desc: "물을 부으면 끓어오를 정도의 높은 열을 내며 수산화칼슘(소석회)이 됩니다. 시멘트·발열 도시락에도 쓰입니다.",
    tags: ["발열 팩", "시멘트 원료", "강염기성"],
  },
  "O+P": {
    formula: "P₄O₁₀",
    name: "오산화인 (십산화사인)",
    type: "연소 · 공유 결합",
    equation: "4P + 5O₂ → P₄O₁₀",
    state: "고체",
    danger: "danger",
    effect: "heat",
    desc: "인이 공기 중에서 하얀 연기를 뿜으며 강렬하게 타서 생깁니다. 수분을 매우 강하게 흡수해 건조제로 쓰입니다.",
    tags: ["강한 발열", "백색 연기", "강력한 건조제"],
  },
  "Au+Cl": {
    formula: "AuCl₃",
    name: "염화금(III)",
    type: "산화 · 할로겐화",
    equation: "2Au + 3Cl₂ → 2AuCl₃",
    state: "고체",
    danger: "caution",
    effect: "crystal",
    desc: "잘 변하지 않는 금도 고온의 염소 기체와는 반응해 붉은 갈색의 염화금 결정을 형성합니다.",
    tags: ["금의 반응", "적갈색 결정", "금 도금 원료"],
  },
  "I+K": {
    formula: "KI",
    name: "아이오딘화칼륨",
    type: "이온 결합",
    equation: "2K + I₂ → 2KI",
    state: "고체",
    danger: "caution",
    effect: "heat",
    desc: "보라색 아이오딘 증기와 칼륨이 만나 흰색 소금 같은 KI 결정이 됩니다. 방사선 방호 약품으로도 유명합니다.",
    tags: ["갑상선 보호", "이온 결정", "화학 실험"],
  },
  "B+Fe": {
    formula: "Fe-B",
    name: "철-붕소 합금 (강력 자석 기반)",
    type: "금속간 화합물",
    equation: "Fe + B (+ Nd) → 네오디뮴 자석",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "네오디뮴(Nd)까지 더하면 현존 최강의 영구자석(Nd₂Fe₁₄B)이 되는 핵심 조합입니다.",
    tags: ["영구자석", "전기차 모터", "첨단 소재"],
  },
  "Fe+Nd": {
    formula: "Nd-Fe",
    name: "네오디뮴-철 자석 기반",
    type: "희토류 합금",
    equation: "Nd + Fe (+ B) → Nd₂Fe₁₄B",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "이어폰, 하드디스크, 전기차 구동 모터에 들어가는 초강력 네오디뮴 자석의 주성분 조합입니다.",
    tags: ["희토류", "초강력 자석", "모터 핵심"],
  },
  "C+W": {
    formula: "WC",
    name: "탄화텅스텐 (텅스텐 카바이드)",
    type: "초경합금 원료",
    equation: "W + C → WC",
    state: "고체",
    danger: "safe",
    effect: "metal",
    desc: "엄청나게 무겁고 다이아몬드에 가까운 경도를 가져 금속 절삭 공구, 반지, 탄두 등에 사용됩니다.",
    tags: ["초경합금", "극고경도", "고밀도"],
  },
  "Li+N": {
    formula: "Li₃N",
    name: "질화리튬",
    type: "이온 결합",
    equation: "6Li + N₂ → 2Li₃N",
    state: "고체",
    danger: "caution",
    effect: "crystal",
    desc: "상온에서도 질소 기체와 직접 반응할 만큼 리튬이 활발합니다. 적갈색 고체 결정을 이룹니다.",
    tags: ["상온 질화", "리튬 특성", "적갈색"],
  },
};

// Same-element combinations
function getSameElementReaction(el) {
  if (SUPERHEAVY.has(el.sym)) {
    return {
      formula: `${el.sym} + ${el.sym}`,
      name: `${el.ko} 초중원소 붕괴`,
      type: "방사성 붕괴 · 불안정",
      equation: `${el.sym} → α 붕괴 / 자발 핵분열`,
      state: "극미량/미상",
      danger: "extreme",
      effect: "radioactive",
      desc: `${el.ko}(${el.sym})은 수명이 밀리초~초 단위로 극히 짧은 초중원소입니다. 두 원자를 모으기 전에 방사선을 방출하며 다른 원소로 빠르게 붕괴합니다.`,
      tags: ["초중원소", "극단적 불안정", "실험실 합성"],
    };
  }
  if (el.sym === "U" || el.sym === "Pu") {
    return {
      formula: `${el.sym} (임계 질량 주의)`,
      name: `${el.ko} 핵분열 연쇄 반응 위험`,
      type: "핵반응 · 방사성",
      equation: `${el.sym} + n → 핵분열 생성물 + 막대한 에너지`,
      state: "고체",
      danger: "extreme",
      effect: "radioactive",
      desc: `${el.ko}을 충분한 양(임계 질량) 이상 한곳에 모으면 중성자 연쇄 반응으로 막대한 열과 방사선이 방출됩니다! 절대 실험실에서 함부로 모으면 안 됩니다.`,
      tags: ["임계 질량", "핵분열", "방사선 위험"],
    };
  }
  if (RADIOACTIVE_HIGH.has(el.sym)) {
    return {
      formula: `${el.sym} 집합체`,
      name: `${el.ko} 방사성 자가 발열`,
      type: "방사성 물질",
      equation: `${el.sym} → 방사선 + 열`,
      state: el.state,
      danger: "danger",
      effect: "radioactive",
      desc: `${el.ko} 원자들이 모이면 화학적 결합보다는 지속적인 방사성 붕괴와 열, 방사선 방출이 더 두드러집니다.`,
      tags: ["방사성", "차폐 필수", "발열"],
    };
  }

  const diatomic = {
    H: ["H₂", "수소 분자", "가장 가볍고 잘 타는 이원자 기체 분자입니다. 로켓 연료와 청정 에너지원으로 주목받습니다.", "bubble", "caution"],
    N: ["N₂", "질소 분자", "지구 대기의 약 78%를 차지하는 매우 안정한 삼중결합 기체입니다.", "inert", "safe"],
    O: ["O₂ / O₃", "산소 분자 (조건에 따라 오존)", "호흡과 연소에 필수적인 이원자 기체 O₂가 되며, 강한 전기 방전을 가하면 오존(O₃)이 됩니다.", "bubble", "safe"],
    F: ["F₂", "플루오린 분자", "옅은 노란색의 최강 산화성·맹독성 기체입니다. 거의 모든 원소와 격렬히 반응합니다.", "toxic", "extreme"],
    Cl: ["Cl₂", "염소 분자", "황록색의 자극성 독성 기체로 살균제와 화학 원료에 쓰입니다.", "toxic", "danger"],
    Br: ["Br₂", "브로민 분자", "상온에서 붉은 갈색 액체로 존재하는 유일한 비금속 원소입니다.", "toxic", "danger"],
    I: ["I₂", "아이오딘 분자", "어두운 보라색 고체 결정으로, 가열하면 액체를 거치지 않고 보라색 기체로 승화합니다.", "crystal", "caution"],
  };

  if (diatomic[el.sym]) {
    const [formula, name, desc, effect, danger] = diatomic[el.sym];
    return {
      formula,
      name,
      type: "이원자 분자 (공유 결합)",
      equation: `${el.sym} + ${el.sym} → ${formula}`,
      state: el.state,
      danger,
      effect,
      desc,
      tags: ["동종 결합", "자연 존재 형태"],
    };
  }

  if (el.sym === "C") {
    return {
      formula: "Cₙ (흑연 / 다이아몬드)",
      name: "탄소 동소체",
      type: "공유 결정",
      equation: "C + C + ... → 흑연 / 다이아몬드 / 그래핀",
      state: "고체",
      danger: "safe",
      effect: "crystal",
      desc: "탄소끼리 어떤 구조로 결합하느냐에 따라 연필심(흑연), 가장 단단한 보석(다이아몬드), 꿈의 소재(그래핀)가 됩니다!",
      tags: ["동소체", "결합 구조", "신소재"],
    };
  }

  if (el.cat === "noble") {
    return {
      formula: `${el.sym} (단원자 기체)`,
      name: `${el.ko} 비활성 기체`,
      type: "무반응 · 단원자",
      equation: `${el.sym} + ${el.sym} → 반응 없음`,
      state: el.state,
      danger: "safe",
      effect: "inert",
      desc: `${el.ko}은 전자 껍질이 가득 차 있어 자기들끼리도 결합하지 않고 홀로 떠다닙니다. 네온사인이나 보호 가스로 쓰입니다.`,
      tags: ["최외각 전자 완성", "화학적 안정"],
    };
  }

  if (METAL_CATS.has(el.cat)) {
    return {
      formula: `${el.sym} 금속 결정`,
      name: `순수 ${el.ko} 금속 결합`,
      type: "금속 결합",
      equation: `n${el.sym} → ${el.sym}(금속 격자)`,
      state: el.state,
      danger: "safe",
      effect: "metal",
      desc: `${el.ko} 원자들은 자유 전자를 공유하며 단단한 금속 결정을 이룹니다. 전기와 열을 잘 통하고 특유의 광택을 가집니다.`,
      tags: ["자유 전자", "금속 광택", "전도성"],
    };
  }

  return {
    formula: `${el.sym}ₙ`,
    name: `${el.ko} 동종 결합체`,
    type: "공유 결합 / 동소체",
    equation: `${el.sym} + ${el.sym} → ${el.sym}ₙ`,
    state: el.state,
    danger: "safe",
    effect: "crystal",
    desc: `${el.ko} 원자들이 서로 전자를 공유하며 안정한 고체나 분자 구조를 형성합니다.`,
    tags: ["동종 원소", "공유 결합"],
  };
}

// Main lookup function
function synthesizeElements(symA, symB) {
  const a = ELEMENT_BY_SYM[symA];
  const b = ELEMENT_BY_SYM[symB];
  if (!a || !b) return null;

  // 1. Same element
  if (a.sym === b.sym) {
    return getSameElementReaction(a);
  }

  // 2. Curated exact match
  const key = pairKey(a.sym, b.sym);
  if (CURATED_REACTIONS[key]) {
    return CURATED_REACTIONS[key];
  }

  // 3. Superheavy / radioactive dominance
  if (SUPERHEAVY.has(a.sym) || SUPERHEAVY.has(b.sym)) {
    const sh = SUPERHEAVY.has(a.sym) ? a : b;
    const other = sh === a ? b : a;
    return {
      formula: `${sh.sym} + ${other.sym} → ?`,
      name: "초중원소 붕괴로 합성 관찰 불가",
      type: "방사성 붕괴 · 이론적 영역",
      equation: `${sh.sym} → (순간 붕괴) + 방사선`,
      state: "극미량/미상",
      danger: "extreme",
      effect: "radioactive",
      desc: `${sh.ko}(${sh.sym})은 수명이 너무 짧아 ${other.ko}(${other.sym})와 의미 있는 화학 화합물을 만들어 관찰하기 전에 방사성 붕괴를 일으킵니다.`,
      tags: ["초중원소", "극단적 불안정", "가상 실험"],
    };
  }

  // 4. Noble gases
  if (a.cat === "noble" || b.cat === "noble") {
    const noble = a.cat === "noble" ? a : b;
    const other = noble === a ? b : a;
    if ((noble.sym === "Kr" || noble.sym === "Xe") && (other.sym === "F" || other.sym === "O")) {
      return {
        formula: `${noble.sym}-${other.sym} 화합물`,
        name: `${noble.ko}-${other.ko} 특수 화합물`,
        type: "예외적 공유 결합",
        equation: `${noble.sym} + n${other.sym} → ${noble.sym}${other.sym}ₙ (특수 조건)`,
        state: "고체/액체",
        danger: "danger",
        effect: "crystal",
        desc: `비활성 기체 ${noble.ko}이지만 전기음성도가 매우 큰 ${other.ko}를 특수 조건에서 만나면 예외적으로 화합물을 만들 수 있습니다.`,
        tags: ["특수 반응", "고압/자외선"],
      };
    }
    return {
      formula: `${noble.sym} · ${other.sym} (미반응)`,
      name: `${noble.ko}은 반응하지 않습니다`,
      type: "비활성 · 무반응",
      equation: `${noble.sym} + ${other.sym} → 반응 없음`,
      state: "혼합 상태",
      danger: "safe",
      effect: "inert",
      desc: `${noble.ko}(${noble.sym})은 전자 배치가 이미 완벽히 안정되어 있어 ${other.ko}(${other.sym})와 화학 결합을 하지 않고 단순 혼합 상태로 남습니다.`,
      tags: ["비활성 기체", "화학 결합 없음"],
    };
  }

  // 5. General Chemistry Rule Engine
  const order = (catCheck) => {
    if (catCheck(a, b)) return [a, b];
    if (catCheck(b, a)) return [b, a];
    return null;
  };

  // Alkali / Alkaline + Halogen -> Ionic Salt
  const saltPair = order(
    (x, y) => (x.cat === "alkali" || x.cat === "alkaline") && y.cat === "halogen"
  );
  if (saltPair) {
    const [m, h] = saltPair;
    const formula = m.cat === "alkali" ? `${m.sym}${h.sym}` : `${m.sym}${h.sym}₂`;
    const isIntense = m.z >= 19 || h.sym === "F";
    return {
      formula,
      name: `${h.ko}화${m.ko}`,
      type: "이온 결합 (할로겐화 염)",
      equation: `${m.sym} + ${h.sym} → ${formula} + 강한 열`,
      state: "고체",
      danger: isIntense ? "danger" : "caution",
      effect: isIntense ? "explode" : "heat",
      desc: `반응성이 큰 금속 ${m.ko}이(가) 전자를 잃고, 할로겐 ${h.ko}이(가) 전자를 받아 강한 빛과 열을 내며 안정한 하얀 이온 결정(염)을 만듭니다.`,
      tags: ["발열 반응", "이온 결정", "예측 반응"],
    };
  }

  // Metal + Oxygen -> Metal Oxide
  const oxPair = order((x, y) => METAL_CATS.has(x.cat) && y.sym === "O");
  if (oxPair) {
    const [m] = oxPair;
    const isNobleMetal = ["Au", "Pt", "Ir", "Rh", "Pd"].includes(m.sym);
    if (isNobleMetal) {
      return {
        formula: `${m.sym} + O₂ (산화 저항)`,
        name: `${m.ko}은 상온에서 거의 산화되지 않음`,
        type: "귀금속 · 내식성",
        equation: `${m.sym} + O₂ → 반응 극히 미약`,
        state: "고체",
        danger: "safe",
        effect: "inert",
        desc: `${m.ko}(${m.sym})은 대표적인 귀금속이라 산소와 쉽게 결합하지 않고 오랜 시간 고유한 광택을 유지합니다.`,
        tags: ["귀금속", "녹슬지 않음"],
      };
    }
    return {
      formula: `${m.sym}ₓOᵧ`,
      name: `산화${m.ko}`,
      type: "산화-환원 · 이온 결합",
      equation: `${m.sym} + O₂ → 산화${m.ko}`,
      state: "고체",
      danger: m.cat === "alkali" || m.cat === "alkaline" ? "caution" : "safe",
      effect: m.cat === "alkali" || m.cat === "alkaline" ? "heat" : "crystal",
      desc: `${m.ko} 금속이 산소와 결합해 표면에 산화 피막을 형성하거나, 높은 온도에서 빛과 열을 내며 산화${m.ko}(세라믹/광물 형태)로 변합니다.`,
      tags: ["산화 반응", "금속 산화물"],
    };
  }

  // Metal + Halogen -> Metal Halide
  const halPair = order((x, y) => METAL_CATS.has(x.cat) && y.cat === "halogen");
  if (halPair) {
    const [m, h] = halPair;
    return {
      formula: `${m.sym}${h.sym}ₙ`,
      name: `${h.ko}화${m.ko}`,
      type: "할로겐화 · 이온 결합",
      equation: `${m.sym} + ${h.sym}₂ → ${m.sym}${h.sym}ₙ`,
      state: "고체",
      danger: h.sym === "F" || h.sym === "Cl" ? "caution" : "safe",
      effect: h.sym === "F" ? "heat" : "crystal",
      desc: `${m.ko} 금속이 반응성 강한 ${h.ko}과(와) 결합해 금속 할로겐화물 염 결정을 형성합니다.`,
      tags: ["금속 할로겐화물", "예측 반응"],
    };
  }

  // Metal + Sulfur -> Metal Sulfide
  const sPair = order((x, y) => METAL_CATS.has(x.cat) && y.sym === "S");
  if (sPair) {
    const [m] = sPair;
    return {
      formula: `${m.sym}ₓSᵧ`,
      name: `황화${m.ko}`,
      type: "산화-환원 · 황화물",
      equation: `${m.sym} + S → 황화${m.ko}`,
      state: "고체",
      danger: "safe",
      effect: "crystal",
      desc: `${m.ko}과(와) 황이 가열되며 결합해 광물이나 안료에서 자주 보이는 황화${m.ko} 화합물을 만듭니다.`,
      tags: ["황화물", "광물 형성"],
    };
  }

  // Metal + Hydrogen -> Hydride
  const hPair = order((x, y) => METAL_CATS.has(x.cat) && y.sym === "H");
  if (hPair) {
    const [m] = hPair;
    return {
      formula: `${m.sym}Hₙ`,
      name: `수소화${m.ko}`,
      type: "금속 수소화물",
      equation: `${m.sym} + H₂ → ${m.sym}Hₙ`,
      state: "고체",
      danger: m.cat === "alkali" ? "danger" : "caution",
      effect: "bubble",
      desc: `${m.ko} 금속 격자 속에 수소가 결합하거나 저장되어 수소화물을 형성합니다. 일부 금속은 수소 저장 합금으로 활용됩니다.`,
      tags: ["수소 저장", "물과 반응 주의"],
    };
  }

  // Radioactive involvement (non-superheavy)
  if (RADIOACTIVE_HIGH.has(a.sym) || RADIOACTIVE_HIGH.has(b.sym)) {
    const r = RADIOACTIVE_HIGH.has(a.sym) ? a : b;
    const o = r === a ? b : a;
    return {
      formula: `${r.sym}-${o.sym}`,
      name: `${r.ko}-${o.ko} 방사성 화합물/합금`,
      type: "방사성 반응 주의",
      equation: `${r.sym} + ${o.sym} → 방사성 복합체`,
      state: "고체",
      danger: "danger",
      effect: "radioactive",
      desc: `${r.ko}(${r.sym})은 강한 방사성을 띠므로 ${o.ko}(${o.sym})와 결합하거나 섞을 때 납 차폐 시설과 엄격한 안전 장비가 필요합니다.`,
      tags: ["방사선 주의", "특수 취급"],
    };
  }

  // Metal + Metal -> Alloy
  if (METAL_CATS.has(a.cat) && METAL_CATS.has(b.cat)) {
    return {
      formula: `${a.sym}-${b.sym}`,
      name: `${a.ko}-${b.ko} 합금`,
      type: "합금 · 금속 결합",
      equation: `${a.sym} + ${b.sym} (용융 혼합) → ${a.sym}-${b.sym} 합금`,
      state: "고체",
      danger: "safe",
      effect: "metal",
      desc: `두 금속을 녹여 섞으면 각각의 단일 금속과는 다른 강도, 녹는점, 전기 전도도, 색상을 지닌 새로운 합금(${a.ko}-${b.ko})이 됩니다.`,
      tags: ["합금", "물성 변화", "용융 필요"],
    };
  }

  // Metal + Metalloid/Nonmetal -> Ceramic / Intermetallic / Semiconductor
  const mixPair = order((x, y) => METAL_CATS.has(x.cat) && !METAL_CATS.has(y.cat));
  if (mixPair) {
    const [m, n] = mixPair;
    return {
      formula: `${m.sym}ₓ${n.sym}ᵧ`,
      name: `${n.ko}화${m.ko} (복합 소재)`,
      type: "세라믹 · 금속간 화합물",
      equation: `${m.sym} + ${n.sym} → ${m.sym}ₓ${n.sym}ᵧ`,
      state: "고체",
      danger: "safe",
      effect: "crystal",
      desc: `금속 ${m.ko}과(와) ${n.ko} 원소가 결합해 반도체, 자성체, 혹은 내열성이 뛰어난 세라믹 복합 물질을 형성할 수 있습니다.`,
      tags: ["복합 소재", "예측 반응"],
    };
  }

  // Nonmetal / Metalloid + Nonmetal / Metalloid -> Covalent Compound
  return {
    formula: `${a.sym}ₓ${b.sym}ᵧ`,
    name: `${a.ko}-${b.ko} 공유 결합 화합물`,
    type: "공유 결합",
    equation: `${a.sym} + ${b.sym} → ${a.sym}ₓ${b.sym}ᵧ`,
    state: a.state === "기체" && b.state === "기체" ? "기체/액체" : "고체/기체",
    danger: a.cat === "halogen" || b.cat === "halogen" ? "caution" : "safe",
    effect: "bubble",
    desc: `비금속/준금속 원소인 ${a.ko}(${a.sym})와 ${b.ko}(${b.sym})은 최외각 전자를 서로 공유하며 안정한 분자나 공유 결정을 이루는 경향이 있습니다.`,
    tags: ["공유 결합", "전자쌍 공유", "예측 반응"],
  };
}
