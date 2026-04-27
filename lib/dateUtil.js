export function parseKST(dateStr) {
  if (!dateStr) return 0;

  let str = String(dateStr).trim();
  // Google Sheets 등에 "YYYY-MM-DD HH:mm" 로 저장된 경우 "T"로 치환
  if (str.includes(' ') && !str.includes('T')) {
    str = str.replace(' ', 'T');
  }

  // 이제 "2026-04-27 11:07"은 "2026-04-27T11:07" 이 됨

  // Z, +가 포함된 경우(이미 UTC 이거나 타임존 명시된 경우)
  if (str.endsWith('Z') || str.includes('+')) {
    return new Date(str).getTime();
  }

  // 브라우저나 서버가 로컬 타임존(예: KST)을 쓴다고 가정하고, 순수 Date객체로 KST 시간 그대로 해석하게 함.
  // 만약 new Date("2026-04-27T11:07")을 생성하면 ISO 스펙상, 일부 브라우저는 UTC로 인식해버릴 수 있고
  // 일부는 로컬 시간으로 인식해 시간차가 나는 문제가 생깁니다.

  // 이를 방지하기 위해 'T' 대신 '/' 나 공백으로 바꾸어 new Date()에 넘겨주면,
  // 자바스크립트는 이 문자열 형식을 항상 로컬(현재 컴퓨터) 시간대로 강제 인식합니다.

  str = str.replace('T', ' ').replace('-', '/').replace('-', '/');
  // "2026-04-27T11:07" -> "2026/04/27 11:07"

  return new Date(str).getTime();
}
