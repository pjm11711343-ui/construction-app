// src/lib/constants.ts

export const WORKS = [
  '건축골조', 'HOIST', '기초매립배관', '알폼세팅', '스리브',
  '이중관배관', '세대오배수입상', '단위세대오배수', '동지하 오배수', '동지하 위생/난방횡주관',
  '세대 수전구', '전실 위생/난방입상', '소화입상', '전실 위생/난방통합거치대', '세대 SP배관',
  '세대 난방분배기', '세대 난방코일', '세대 환기&직배기', '기계실배관', '가설급수',
  '가설소변기', '가설소화',
] as const

export const WORK_CAT: number[] = [0,0,1,0,1,1,1,1,1,1,2,2,3,2,3,2,2,3,1,0,0,3]

export const CAT_LABELS = ['골조/가설', '배관', '위생/난방', '소화/기타']

export const WORK_APPLIES: Record<string, number[]> = {
  '지상층':    [0,1,2,3,4,5,6,7,10,11,12,13,14,15,16,17,18,19,20,21],
  '지하주차장': [0,2,4,5,8,9,12,18,19,20,21],
  '부대시설':  [0,2,4,5,10,11,12,13,14,18,19],
}

export const ZONE_TYPES = ['지상층', '지하주차장', '부대시설'] as const

export const B_ZONES = [
  { key: 'B1', label: '지하 1층 (B1)' },
  { key: 'B2', label: '지하 2층 (B2)' },
]

export const AUX_ZONES = [
  { key: 'AUX_LOBBY', label: '로비·현관' },
  { key: 'AUX_GYM',   label: '커뮤니티센터' },
  { key: 'AUX_MECH',  label: '기계실' },
  { key: 'AUX_ELEC',  label: '전기실' },
  { key: 'AUX_PUMP',  label: '펌프실' },
]

export const floorGroups = (totalFloors: number) => {
  const g: { key: string; label: string }[] = []
  for (let f = 1; f <= totalFloors; f += 5) {
    const end = Math.min(f + 4, totalFloors)
    g.push({ key: `F${f}-${end}`, label: `${f}~${end}F` })
  }
  return g
}
