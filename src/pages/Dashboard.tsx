// src/pages/Dashboard.tsx
import { useState } from 'react'
import { useAuth } from '../lib/AuthContext'
import ShareLinkManager from '../components/ShareLinkManager'
import { ROLE_LABEL, ROLE_COLOR } from '../types'
import { LogOut, Link2, ChevronRight, Building2 } from 'lucide-react'
import { WORKS, WORK_APPLIES, ZONE_TYPES, B_ZONES, AUX_ZONES, floorGroups } from '../lib/constants'

// ── Demo 데이터 (실제론 Firestore에서 fetch) ──────────
const SITES = [
  { id:'site0', name:'왕숙1지구 A블록', loc:'경기 남양주', plan:72 },
  { id:'site1', name:'왕숙1지구 B블록', loc:'경기 남양주', plan:68 },
  { id:'site2', name:'왕숙2지구 A블록', loc:'경기 남양주', plan:60 },
  { id:'site3', name:'하남 교산 1공구',  loc:'경기 하남시', plan:60 },
  { id:'site4', name:'하남 교산 2공구',  loc:'경기 하남시', plan:55 },
  { id:'site5', name:'인천 계양 A',      loc:'인천 계양구', plan:80 },
  { id:'site6', name:'인천 계양 B',      loc:'인천 계양구', plan:75 },
  { id:'site7', name:'고양 창릉 1공구',  loc:'경기 고양시', plan:45 },
  { id:'site8', name:'고양 창릉 2공구',  loc:'경기 고양시', plan:42 },
  { id:'site9', name:'부천 대장 A블록',  loc:'경기 부천시', plan:30 },
]
const BLDG_COUNTS = [12,11,13,10,11,12,10,13,11,12]

const rng = (a:number,b:number,c:number,d=0)=>(((a*73+b*37+c*19+d*11)*9301+49297)%233280)/233280
const seedPct = (si:number,bi:number,zk:string,wi:number)=>{
  const base=Math.max(5,90-si*8-bi*1.5)
  const wf=[1.0,0.9,1.1,0.95,1.05,0.85,0.8,0.75,0.9,0.95,0.7,0.85,0.6,0.8,0.65,0.7,0.6,0.55,0.75,1.0,1.0,0.9]
  const zki=zk.startsWith('F')?parseInt(zk.replace('F','').split('-')[0]):0
  const zf=zk.startsWith('F')?Math.max(0.3,1-zki*0.015):zk.startsWith('B')?0.95:0.85
  return Math.max(0,Math.min(100,Math.round(base*wf[wi]*zf+(rng(si,bi,wi,zki)*20-10))))
}
const barColor=(v:number)=>v>=80?'#3B6D11':v>=50?'#185FA5':v>0?'#BA7517':'#C5C3BB'
const avg=(arr:number[])=>arr.length?Math.round(arr.reduce((a,b)=>a+b,0)/arr.length):0

function MiniBar({value,width=80}:{value:number;width?:number}){
  return(
    <div className="flex items-center gap-1.5">
      <div className="bg-gray-100 rounded h-1.5 overflow-hidden flex-shrink-0" style={{width}}>
        <div className="h-1.5 rounded" style={{width:value+'%',background:barColor(value)}}/>
      </div>
      <span className="text-xs font-medium" style={{color:barColor(value),minWidth:28}}>{value}%</span>
    </div>
  )
}

type View = 'sites' | 'site' | 'building' | 'share'

export default function Dashboard() {
  const { profile, logout } = useAuth()
  const [view, setView]     = useState<View>('sites')
  const [selSite, setSelSite]   = useState<typeof SITES[0] | null>(null)
  const [selBi, setSelBi]       = useState<number | null>(null)
  const [zoneType, setZoneType] = useState('지상층')
  const [selZone, setSelZone]   = useState<string|null>(null)

  // 접근 가능한 현장 필터
  const visibleSites = profile?.role === 'admin'
    ? SITES
    : SITES.filter(s => profile?.siteIds?.includes(s.id))

  const gotoSite = (s: typeof SITES[0]) => {
    setSelSite(s); setSelBi(null); setSelZone(null); setZoneType('지상층'); setView('site')
  }

  const si       = selSite ? parseInt(selSite.id.replace('site','')) : 0
  const buildings = selSite
    ? Array.from({length:BLDG_COUNTS[si]},((_,i)=>({id:i,name:`${101+i}동`,floors:29+(i%3)})))
    : []

  const bldgAvg = (bi:number) => {
    const allZ = [...floorGroups(buildings[bi]?.floors??30),...B_ZONES,...AUX_ZONES]
    return avg(allZ.flatMap(z=>{
      const zt=z.key.startsWith('B')?'지하주차장':z.key.startsWith('AUX')?'부대시설':'지상층'
      return WORK_APPLIES[zt].map(wi=>seedPct(si,bi,z.key,wi))
    }))
  }

  const zoneList = selBi!==null
    ? (zoneType==='지상층' ? floorGroups(buildings[selBi].floors) : zoneType==='지하주차장' ? B_ZONES : AUX_ZONES)
    : []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3 flex-wrap sticky top-0 z-10">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm">🏗</div>
          <div>
            <div className="text-sm font-medium text-gray-800">현장 공정 관리 시스템</div>
            <div className="text-xs text-gray-400">{profile?.displayName}</div>
          </div>
        </div>
        {/* 브레드크럼 */}
        <div className="flex items-center gap-1 text-xs flex-wrap">
          <button onClick={()=>setView('sites')} className={`px-2.5 py-1.5 rounded-lg transition-colors ${view==='sites'?'bg-blue-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>전체 현황</button>
          {selSite && view!=='sites' && (<>
            <ChevronRight size={12} className="text-gray-300"/>
            <button onClick={()=>{setView('site');setSelBi(null)}} className={`px-2.5 py-1.5 rounded-lg transition-colors ${view==='site'?'bg-blue-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{selSite.name}</button>
          </>)}
          {selBi!==null && view==='building' && (<>
            <ChevronRight size={12} className="text-gray-300"/>
            <span className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-medium">{buildings[selBi]?.name}</span>
          </>)}
        </div>
        {/* 우측 */}
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-lg font-medium ${ROLE_COLOR[profile?.role??'viewer']}`}>
            {ROLE_LABEL[profile?.role??'viewer']}
          </span>
          {selSite && (profile?.role==='admin'||profile?.role==='manager') && (
            <button onClick={()=>setView('share')} className="flex items-center gap-1 text-xs border border-gray-200 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 text-gray-600">
              <Link2 size={12}/> 공유 링크
            </button>
          )}
          <button onClick={logout} className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 px-2 py-1.5">
            <LogOut size={13}/> 로그아웃
          </button>
        </div>
      </div>

      <div className="p-4 max-w-5xl mx-auto">

        {/* 전체 현황 */}
        {view==='sites' && (
          <div className="grid grid-cols-2 gap-3">
            {visibleSites.map(s => {
              const si2 = parseInt(s.id.replace('site',''))
              const bldgs = Array.from({length:BLDG_COUNTS[si2]},(_,i)=>({id:i,floors:29+(i%3)}))
              const sAvg = avg(bldgs.map(b=>{
                return avg(floorGroups(b.floors).flatMap(z=>WORK_APPLIES['지상층'].map(wi=>seedPct(si2,b.id,z.key,wi))))
              }))
              const c = sAvg>=70?'#3B6D11':sAvg>=50?'#185FA5':sAvg>0?'#BA7517':'#C5C3BB'
              return (
                <div key={s.id} className="bg-white border border-gray-200 rounded-2xl p-4 cursor-pointer hover:border-blue-300 transition-colors" onClick={()=>gotoSite(s)}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">{s.name}</div>
                      <div className="text-xs text-gray-400">{s.loc} · {BLDG_COUNTS[si2]}개 동</div>
                    </div>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg font-medium">상세 보기 →</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-gray-100 rounded h-2 flex-1 overflow-hidden">
                      <div className="h-2 rounded" style={{width:sAvg+'%',background:c}}/>
                    </div>
                    <span className="text-sm font-semibold" style={{color:c,minWidth:32}}>{sAvg}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 현장 상세 — 동 카드 */}
        {(view==='site'||view==='building') && selSite && (
          <div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
              {buildings.map((b,bi)=>{
                const a=bldgAvg(bi)
                const isSel=selBi===bi
                return(
                  <button key={bi} onClick={()=>{setSelBi(isSel?null:bi);setSelZone(null);setView(isSel?'site':'building')}}
                    className={`rounded-xl border p-3 text-left transition-all ${isSel?'border-blue-500 border-2 bg-blue-50':'border-gray-200 bg-white hover:border-gray-300'}`}>
                    <div className="text-xs font-semibold text-gray-800 mb-0.5">{b.name}</div>
                    <div className="text-xs text-gray-400 mb-1.5">지상{b.floors}F / B2</div>
                    <div className="text-base font-bold mb-1" style={{color:barColor(a)}}>{a}%</div>
                    <div className="bg-gray-100 rounded h-1.5 overflow-hidden">
                      <div className="h-1.5 rounded" style={{width:a+'%',background:barColor(a)}}/>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* 동 상세 */}
            {selBi!==null && view==='building' && (
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className="text-sm font-semibold text-gray-800 mb-3">{buildings[selBi].name} — 지상 {buildings[selBi].floors}층 / 지하 2층</div>
                <div className="flex gap-1.5 mb-3">
                  {ZONE_TYPES.map(t=>(
                    <button key={t} onClick={()=>{setZoneType(t);setSelZone(null)}}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${zoneType===t?'bg-blue-600 text-white border-blue-600':'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className={`grid gap-2 mb-4 ${zoneType==='지상층'?'grid-cols-4 sm:grid-cols-6':'grid-cols-2 sm:grid-cols-3'}`}>
                  {zoneList.map(z=>{
                    const ws=WORK_APPLIES[zoneType]
                    const a=avg(ws.map(wi=>seedPct(si,selBi,z.key,wi)))
                    const isSel=selZone===z.key
                    return(
                      <button key={z.key} onClick={()=>setSelZone(isSel?null:z.key)}
                        className={`rounded-xl border p-2.5 text-left transition-all ${isSel?'border-blue-500 border-2 bg-blue-50':'border-gray-200 bg-white hover:border-gray-300'}`}>
                        <div className="text-xs font-medium text-gray-700 mb-1 leading-tight">{z.label}</div>
                        <div className="text-sm font-semibold mb-1" style={{color:barColor(a)}}>{a}%</div>
                        <div className="bg-gray-100 rounded h-1 overflow-hidden">
                          <div className="h-1 rounded" style={{width:a+'%',background:barColor(a)}}/>
                        </div>
                      </button>
                    )
                  })}
                </div>
                {selZone && (
                  <div className="border border-gray-100 rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                      <span className="text-xs font-medium text-gray-700">{zoneList.find(z=>z.key===selZone)?.label}</span>
                      <MiniBar value={avg(WORK_APPLIES[zoneType].map(wi=>seedPct(si,selBi,selZone,wi)))} width={70}/>
                    </div>
                    <table className="w-full text-left" style={{borderCollapse:'collapse'}}>
                      <thead><tr className="bg-gray-50/50">
                        {['#','공정명','진행률','상태'].map(h=>(
                          <th key={h} className="text-xs text-gray-400 font-normal px-3 py-2 border-b border-gray-100">{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {WORK_APPLIES[zoneType].map(wi=>{
                          const v=seedPct(si,selBi,selZone,wi)
                          const bc=v>=80?'bg-green-100 text-green-800':v>=50?'bg-blue-100 text-blue-800':v>0?'bg-amber-100 text-amber-800':'bg-gray-100 text-gray-500'
                          const bl=v>=80?'양호':v>=50?'진행':v>0?'저조':'미착수'
                          return(
                            <tr key={wi} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                              <td className="text-xs text-gray-400 px-3 py-2 w-6">{wi+1}</td>
                              <td className="text-xs text-gray-800 px-3 py-2 whitespace-nowrap">{WORKS[wi]}</td>
                              <td className="px-3 py-2"><MiniBar value={v} width={90}/></td>
                              <td className="px-3 py-2"><span className={`text-xs px-1.5 py-0.5 rounded font-medium ${bc}`}>{bl}</span></td>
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
        )}

        {/* 공유 링크 관리 */}
        {view==='share' && selSite && (
          <ShareLinkManager siteId={selSite.id} siteName={selSite.name}/>
        )}
      </div>
    </div>
  )
}
