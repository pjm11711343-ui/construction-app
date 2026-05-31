// src/components/ShareLinkManager.tsx
import { useState, useEffect } from 'react'
import { Link2, Copy, Trash2, Plus, CheckCircle, Clock, XCircle } from 'lucide-react'
import { ShareLink, Role, ROLE_LABEL, ROLE_COLOR } from '../types'
import {
  createShareLink, getSiteShareLinks,
  deactivateShareLink, deleteShareLink, buildShareUrl,
} from '../lib/shareLinks'
import { useAuth } from '../lib/AuthContext'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

interface Props {
  siteId: string
  siteName: string
}

export default function ShareLinkManager({ siteId, siteName }: Props) {
  const { user, profile } = useAuth()
  const [links, setLinks]     = useState<ShareLink[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied]   = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  // 생성 폼
  const [form, setForm] = useState({
    role: 'viewer' as Role,
    label: '',
    expiresInDays: '30',
  })

  const canManage = profile?.role === 'admin' || profile?.role === 'manager'

  useEffect(() => { load() }, [siteId])

  const load = async () => {
    setLoading(true)
    const list = await getSiteShareLinks(siteId)
    setLinks(list.sort((a, b) => b.createdAt - a.createdAt))
    setLoading(false)
  }

  const handleCreate = async () => {
    if (!user) return
    setCreating(true)
    try {
      const link = await createShareLink({
        siteId,
        siteName,
        role: form.role,
        createdBy: user.uid,
        label: form.label || `${siteName} - ${ROLE_LABEL[form.role]}용`,
        expiresInDays: form.expiresInDays ? parseInt(form.expiresInDays) : null,
      })
      setLinks(prev => [link, ...prev])
      setForm({ role: 'viewer', label: '', expiresInDays: '30' })
    } finally { setCreating(false) }
  }

  const handleCopy = async (token: string) => {
    await navigator.clipboard.writeText(buildShareUrl(token))
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleDeactivate = async (id: string) => {
    await deactivateShareLink(id)
    setLinks(prev => prev.map(l => l.id === id ? { ...l, active: false } : l))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('링크를 완전히 삭제하시겠습니까?')) return
    await deleteShareLink(id)
    setLinks(prev => prev.filter(l => l.id !== id))
  }

  const isExpired = (link: ShareLink) =>
    link.expiresAt != null && link.expiresAt < Date.now()

  const linkStatus = (link: ShareLink) => {
    if (!link.active)  return { icon: XCircle, cls: 'text-gray-400', label: '비활성' }
    if (isExpired(link)) return { icon: Clock, cls: 'text-amber-500', label: '만료됨' }
    return { icon: CheckCircle, cls: 'text-green-600', label: '활성' }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Link2 size={16} className="text-blue-600" />
        <h3 className="text-sm font-semibold text-gray-800">공유 링크 관리</h3>
        <span className="text-xs text-gray-400 ml-1">— {siteName}</span>
      </div>

      {/* 링크 생성 폼 */}
      {canManage && (
        <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
          <div className="text-xs font-medium text-gray-600 mb-3">새 링크 생성</div>
          <div className="grid grid-cols-3 gap-2 mb-2">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">역할</label>
              <select value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value as Role }))}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 bg-white focus:outline-none focus:border-blue-400"
                style={{ fontFamily: 'inherit' }}>
                <option value="viewer">열람자</option>
                <option value="manager">현장소장</option>
                {profile?.role === 'admin' && <option value="admin">관리자</option>}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">만료일</label>
              <select value={form.expiresInDays}
                onChange={e => setForm(f => ({ ...f, expiresInDays: e.target.value }))}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 bg-white focus:outline-none focus:border-blue-400"
                style={{ fontFamily: 'inherit' }}>
                <option value="7">7일</option>
                <option value="30">30일</option>
                <option value="90">90일</option>
                <option value="">무기한</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">메모 (선택)</label>
              <input value={form.label}
                onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                placeholder={`${siteName} - ${ROLE_LABEL[form.role]}용`}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:border-blue-400"
                style={{ fontFamily: 'inherit' }} />
            </div>
          </div>
          <button onClick={handleCreate} disabled={creating}
            className="flex items-center gap-1.5 text-xs bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            <Plus size={13} />
            {creating ? '생성 중...' : '링크 생성'}
          </button>
        </div>
      )}

      {/* 링크 목록 */}
      {loading ? (
        <div className="text-xs text-gray-400 py-4 text-center">불러오는 중...</div>
      ) : links.length === 0 ? (
        <div className="text-xs text-gray-400 py-6 text-center">생성된 링크가 없습니다</div>
      ) : (
        <div className="space-y-2">
          {links.map(link => {
            const { icon: Icon, cls, label } = linkStatus(link)
            const isActive = link.active && !isExpired(link)
            return (
              <div key={link.id}
                className={`flex items-center gap-3 border rounded-xl px-4 py-3 transition-colors
                  ${isActive ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
                <Icon size={14} className={cls} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-gray-800 truncate">{link.label}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${ROLE_COLOR[link.role]}`}>
                      {ROLE_LABEL[link.role]}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium
                      ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {label}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-2 flex-wrap">
                    <span>생성: {format(link.createdAt, 'yy.MM.dd', { locale: ko })}</span>
                    {link.expiresAt && (
                      <span className={isExpired(link) ? 'text-red-500' : ''}>
                        만료: {format(link.expiresAt, 'yy.MM.dd', { locale: ko })}
                      </span>
                    )}
                    <span className="text-gray-300 font-mono truncate max-w-32">/{link.id.slice(0,8)}…</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {isActive && (
                    <button onClick={() => handleCopy(link.id)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                      title="링크 복사">
                      {copied === link.id
                        ? <CheckCircle size={14} className="text-green-600" />
                        : <Copy size={14} className="text-gray-400" />}
                    </button>
                  )}
                  {canManage && link.active && (
                    <button onClick={() => handleDeactivate(link.id)}
                      className="p-1.5 hover:bg-amber-50 rounded-lg transition-colors"
                      title="비활성화">
                      <XCircle size={14} className="text-amber-500" />
                    </button>
                  )}
                  {canManage && (
                    <button onClick={() => handleDelete(link.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                      title="삭제">
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
