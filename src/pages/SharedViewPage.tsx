// src/pages/SharedViewPage.tsx
// 공유 링크(/share/:token) 접근 시 — 로그인 불필요
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getShareLink } from '../lib/shareLinks'
import { ShareLink } from '../types'
import { ROLE_LABEL, ROLE_COLOR } from '../types'
import { Building2, Clock, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

// ── 공정 데이터 (읽기 전용 뷰) ──────────────────────────
import { WORKS, WORK_APPLIES, ZONE_TYPES, B_ZONES, AUX_ZONES, floorGroups } from '../lib/constants'

const rng = (a: number, b: number, c: number, d = 0) =>
  (((a*73+b*37+c*19+d*11)*9301+49297)%233280)/233280
const seedPct = (si: number, bi: number, zk: string, wi: number) => {
  const base = Math.max(5, 90-si*8-bi*1.5)
  const wf = [1.0,0.9,1.1,0.95,1.05,0.85,0.8,0.75,0.9,0.95,0.7,0.85,0.6,0.8,0.65,0.7,0.6,0.55,0.75,1.0,1.0,0.9]
  const zki = zk.startsWith('F') ? parseInt(zk.replace('F','').split('-')[0]) : 0
  const zf  = zk.startsWith('F') ? Math.max(0.3,1-zki*0.015) : zk.startsWith('B') ? 0.95 : 0.85
  return Math.max(0,Math.min(100,Math.round(base*wf[wi]*zf+(rng(si,bi,wi,zki)*20-10))))
}
const barColor = (v: number) => v>=80?'#3B6D11':v>=50?'#185FA5':v>0?'#BA7517':'#C5C3BB'

function MiniBar({ value, width=80 }: { value:number; width?:number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="bg-gray-100 rounded h-1.5 overflow-hidden flex-shrink-0" style={{width}}>
        <div className="h-1.5 rounded" style={{width:value+'%',background:barColor(value)}}/>
      </div>
      <span className="text-xs font-medium" style={{color:barColor(value),minWidth:28}}>{value}%</span>
    </div>
  )
}

const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) : 0

// Demo site index — 실제 구현시 Firestore 데이터 사용
const DEMO_SITES = [
  '왕숙1지구 A블록','왕숙1지구 B블록','왕숙2지구 A블록','하남 교산 1공구',
  '하남 교산 2공구','인천 계양 A','인천 계양 B','고양 창릉 1공구',
  '고양 창릉 2공구','부천 대장 A블록',
]
const BLDG_COUNTS = [12,11,13,10,11,12,10,13,11,12]

export default function SharedViewPage() {
  const { token } = useParams<{ token: string }>()
  const [link, setLink]   = useState<ShareLink | null>(null)
  const [status, setStatus] = useState<'loading'|'ok'|'invalid'|'expired'>('loading')
  const [selBi, setSelBi] = useState<number | null>(null)
  const [zoneType, setZoneType] = useState('지상층')
  const [selZone, setSelZone]   = useState<string | null>(null)

  useEffect(() => {
    if (!token) { setStatus('invalid'); return }
    getShareLink(token).then(l => {
      if (!l) { setStatus('invalid'); return }
      if (l.expiresAt && l.expiresAt < Date.now()) { setStatus('expired'); return }
      setLink(l)
      setStatus('ok')
    })
  }, [token])

  if (status === 'loading') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-sm text-gray-400">링크 확인 중...</div>
    </div>
  )

  if (status === 'invalid') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-sm">
        <XCircle size={40} className="text-red-400 mx-auto mb-3" />
        <div className="text-sm font-semibold text-gray-800 mb-1">유효하지 않은 링크</div>
        <div className="text-xs text-gray-400">링크가 비활성화되었거나 존재하지 않습니다.</div>
      </div>
    </div>
  )

  if (status === 'expired') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-sm">
        <Clock size={40} className="text-amber-400 mx-auto mb-3" />
        <div className="text-sm font-semibold text-gray-800 mb-1">만료된 링크</div>
        <div className="text-xs text-gray-400">이 링크는 만료되었습니다. 담당자에게 새 링크를 요청하세요.</div>
      </div>
    </div>
  )

  if (!link) return null

  const si = DEMO_SITES.indexOf(link.siteName)
  const bldgCount = si >= 0 ? BLDG_COUNTS[si] : 10
  const buildings = Array.from({ length: bldgCount }, (_, i) => ({
    id: i, name: `${101+i}동`, floors: 29+(i%3),
  }))

  const bldgAvgs = buildings.map(b => {
    const allZones = [...floorGroups(b.floors), ...B_ZONES, ...AUX_ZONES]
    const all = allZones.flatMap(z => {
      const zt = z.key.startsWith('B') ? '지하주차장' : z.key.startsWith('AUX') ? '부대시설' : '지상층'
      return WORK_APPLIES[zt].map(wi => seedPct(Math.max(0,si), b.id, z.key, wi))
    })
    return avg(all)
  })

  const zoneList = zoneType==='지상층'
    ? (selBi!==null ? floorGroups(buildings[selBi].floors) : floorGroups(30))
    : zoneType==='지하주차장' ? B_ZONES : AUX_ZONES

  const canEdit = link.role === 'admin' || link.role === 'manager'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white text-base">🏗</div>
          <div>
            <div className="text-sm font-semibold text-gray-800">{link.siteName}</div>
            <div className="text-xs text-gray-400">현장 공정 현황</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-lg font-medium ${ROLE_COLOR[link.role]}`}>
            {ROLE_LABEL[link.role]}
          </span>
          {link.expiresAt && (
            <span className="text-xs text-gray-400">
              ~{format(link.expiresAt, 'yy.MM.dd', { locale: ko })} 까지
            </span>
          )}
          {!canEdit && (
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-lg">열람 전용</span>
          )}
        </div>
      </div>

      <div className="p-4 max-w-5xl mx-auto">
        {/* 동 카드 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4">
          <div className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Building2 size={15} className="text-blue-600" />
            동별 현황 <span className="text-xs font-normal text-gray-400">— 동을 클릭하면 상세 보기</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {buildings.map((b, bi) => {
              const a = bldgAvgs[bi]
              const isSel = selBi === bi
              return (
                <button key={bi} onClick={() => { setSelBi(isSel?null:bi); setSelZone(null) }}
                  className={`rounded-xl border p-2.5 text-left transition-all
                    ${isSel ? 'border-blue-500 border-2 bg-blue-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                  <div className="text-xs font-medium text-gray-800 mb-0.5">{b.name}</div>
                  <div className="text-xs text-gray-400 mb-1">지상{b.floors}F/B2</div>
                  <div className="text-sm font-semibold mb-1" style={{color:barColor(a)}}>{a}%</div>
                  <div className="bg-gray-100 rounded h-1 overflow-hidden">
                    <div className="h-1 rounded" style={{width:a+'%',background:barColor(a)}}/>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 동 상세 */}
        {selBi !== null && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="text-sm font-semibold text-gray-800 mb-3">{buildings[selBi].name} 상세</div>
            <div className="flex gap-1.5 mb-3">
              {ZONE_TYPES.map(t => (
                <button key={t} onClick={() => { setZoneType(t); setSelZone(null) }}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-colors
                    ${zoneType===t?'bg-blue-600 text-white border-blue-600':'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className={`grid gap-2 mb-4 ${zoneType==='지상층'?'grid-cols-4 sm:grid-cols-6':'grid-cols-2 sm:grid-cols-3'}`}>
              {zoneList.map(z => {
                const ws = WORK_APPLIES[zoneType]
                const a  = avg(ws.map(wi => seedPct(Math.max(0,si), selBi, z.key, wi)))
                const isSel = selZone === z.key
                return (
                  <button key={z.key} onClick={() => setSelZone(isSel?null:z.key)}
                    className={`rounded-xl border p-2.5 text-left transition-all
                      ${isSel?'border-blue-500 border-2 bg-blue-50':'border-gray-200 bg-white hover:border-gray-300'}`}>
                    <div className="text-xs font-medium text-gray-700 mb-1 leading-tight">{z.label}</div>
                    <div className="text-sm font-semibold mb-1" style={{color:barColor(a)}}>{a}%</div>
                    <div className="bg-gray-100 rounded h-1 overflow-hidden">
                      <div className="h-1 rounded" style={{width:a+'%',background:barColor(a)}}/>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* 공정 상세 테이블 */}
            {selZone && (
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-700">
                    {zoneList.find(z=>z.key===selZone)?.label} — 공정 상세
                  </span>
                  <MiniBar value={avg(WORK_APPLIES[zoneType].map(wi=>seedPct(Math.max(0,si),selBi,selZone,wi)))} width={70}/>
                </div>
                <table className="w-full text-left" style={{borderCollapse:'collapse'}}>
                  <thead>
                    <tr className="bg-gray-50/50">
                      {['#','공정명','진행률',canEdit?'수정':''].filter(Boolean).map(h=>(
                        <th key={h} className="text-xs text-gray-400 font-normal px-3 py-2 border-b border-gray-100">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {WORK_APPLIES[zoneType].map(wi => {
                      const v = seedPct(Math.max(0,si), selBi, selZone, wi)
                      const bc = v>=80?'bg-green-100 text-green-800':v>=50?'bg-blue-100 text-blue-800':v>0?'bg-amber-100 text-amber-800':'bg-gray-100 text-gray-500'
                      const bl = v>=80?'양호':v>=50?'진행':v>0?'저조':'미착수'
                      return (
                        <tr key={wi} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                          <td className="text-xs text-gray-400 px-3 py-2 w-6">{wi+1}</td>
                          <td className="text-xs text-gray-800 px-3 py-2 whitespace-nowrap">{WORKS[wi]}</td>
                          <td className="px-3 py-2"><MiniBar value={v} width={90}/></td>
                          {canEdit && (
                            <td className="px-3 py-2">
                              <span className="text-xs text-blue-600 cursor-pointer hover:underline">수정</span>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
