'use client'

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  addInteraction,
  deleteInteraction,
  getCurrentProfile,
  getInteractions,
  getOwnerIds,
  sendOtp,
  setProfileName,
  signOut,
  verifyInviteCode,
  verifyOtp,
} from '@/lib/interactions'
import type { Interaction, InteractionTargetType, Profile } from '@/lib/supabase'

const REACTIONS = ['👍', '❤️', '😊', '🥹', '🌟', '🫶']
const INVITE_KEY = 'dreamland_invite_passed'

type Phase = 'loading' | 'passcode' | 'login' | 'ready'

type Row = Interaction

const easeClass = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

const fieldClass =
  'w-full rounded-xl border border-line bg-paper/50 px-4 py-3 text-[15px] text-ink placeholder:text-ink-2/65 outline-none transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:border-dream-400/70 focus:bg-paper/80 focus:ring-2 focus:ring-dream-500/35 focus:shadow-[0_0_28px_-8px_#1b4dff]'

const primaryClass =
  'inline-flex items-center justify-center rounded-xl bg-dream-500 px-5 py-3 text-[15px] font-medium text-white transition-[background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-dream-400 hover:shadow-[0_16px_38px_-18px_#1b4dff] focus-visible:ring-2 focus-visible:ring-dream-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:translate-y-px disabled:cursor-not-allowed disabled:bg-dream-500/45 disabled:text-white/80 disabled:hover:bg-dream-500/45 disabled:hover:shadow-none'

const quietClass =
  'rounded-md text-[13px] text-ink-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-ink focus-visible:ring-2 focus-visible:ring-dream-500/40 focus-visible:outline-none'

const reduceCss = `
@media (prefers-reduced-motion: reduce) {
  .dl-reduce *,
  .dl-reduce *::before,
  .dl-reduce *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`

function formatStamp(value: string) {
  return new Date(value).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function parentOf(row: Row): number | null {
  return typeof row.reply_to === 'number' ? row.reply_to : null
}

function emojiOf(row: Row): string {
  const value = row.reaction ?? row.content
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeOwnerIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const ids: string[] = []
  for (const entry of raw) {
    if (typeof entry === 'string') {
      ids.push(entry)
    } else if (entry && typeof entry === 'object' && 'id' in entry) {
      const id = (entry as { id?: unknown }).id
      if (typeof id === 'string') ids.push(id)
    }
  }
  return ids
}

function PostboxMark() {
  return (
    <svg viewBox="0 0 56 56" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
      <rect
        x="7"
        y="24"
        width="34"
        height="22"
        rx="5"
        className="stroke-dream-400"
        strokeWidth="1.6"
      />
      <path
        d="M8.4 27.6 24 39.2l15.6-11.6"
        className="stroke-dream-400"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(28 3)">
        <path
          d="M17.293 13.293A8 8 0 0 1 6.707 2.707a8.001 8.001 0 1 0 10.586 10.586Z"
          className="fill-absurd"
        />
      </g>
    </svg>
  )
}

function DreamStrip({
  title,
  hint,
  children,
}: {
  title: string
  hint: string
  children: ReactNode
}) {
  return (
    <div className="border-line bg-surface/55 rounded-[16px] border p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <PostboxMark />
        <div className="min-w-0">
          <h2 className="text-ink font-serif text-[1.05rem] leading-[1.45]">{title}</h2>
          <p className="text-ink-2 mt-1 text-[13px] leading-[1.75]">{hint}</p>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

export default function Interactions({
  targetType,
  targetId,
  className,
}: {
  targetType: InteractionTargetType
  targetId: string
  className?: string
}) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [needName, setNeedName] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [code, setCode] = useState('')
  const [email, setEmail] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [nickname, setNickname] = useState('')

  const [items, setItems] = useState<Row[]>([])
  const [ownerIds, setOwnerIds] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [replyDraft, setReplyDraft] = useState('')

  const isOwner = profile?.is_owner === true

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const p = await getCurrentProfile()
        if (cancelled) return
        if (p) {
          setProfile(p)
          setNeedName(!p.name)
          setPhase('ready')
        } else if (window.sessionStorage.getItem(INVITE_KEY) === '1') {
          setPhase('login')
        } else {
          setPhase('passcode')
        }
      } catch {
        if (!cancelled) setPhase('passcode')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const raw = await getOwnerIds()
        if (!cancelled) setOwnerIds(normalizeOwnerIds(raw))
      } catch {
        if (!cancelled) setOwnerIds([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const load = useCallback(async () => {
    try {
      const list = await getInteractions(targetType, targetId)
      setItems(((list ?? []) as Row[]).slice())
    } catch {
      setItems((cur) => cur)
    }
  }, [targetType, targetId])

  useEffect(() => {
    if (phase !== 'ready' || needName) return
    load()
  }, [phase, needName, load])

  const reactionRows = useMemo(() => items.filter((it) => it.kind === 'reaction'), [items])

  const commentRows = useMemo(
    () => items.filter((it) => it.kind !== 'reaction' && !parentOf(it)),
    [items]
  )

  const reactionCounts = useMemo(() => {
    const map = new Map<string, { count: number; mineId: number | null }>()
    REACTIONS.forEach((emoji) => map.set(emoji, { count: 0, mineId: null }))
    for (const row of reactionRows) {
      const entry = map.get(emojiOf(row))
      if (!entry) continue
      entry.count += 1
      if (profile && row.owner_id === profile.id) entry.mineId = row.id
    }
    return map
  }, [reactionRows, profile])

  async function submitCode(e: FormEvent) {
    e.preventDefault()
    const value = code.trim()
    if (!value || busy) return
    setBusy(true)
    setError('')
    try {
      const ok = await verifyInviteCode(value)
      if (ok) {
        window.sessionStorage.setItem(INVITE_KEY, '1')
        setPhase('login')
      } else {
        setError('口令不对，再想想')
        setCode('')
      }
    } catch {
      setError('校验失败，请稍后再试')
    } finally {
      setBusy(false)
    }
  }

  async function submitEmail(e: FormEvent) {
    e.preventDefault()
    const value = email.trim()
    if (!value || busy) return
    setBusy(true)
    setError('')
    try {
      const { error: err } = await sendOtp(value)
      if (err) throw err
      setOtpSent(true)
    } catch {
      setError('发送失败，检查邮箱地址后重试')
    } finally {
      setBusy(false)
    }
  }

  async function submitOtp(e: FormEvent) {
    e.preventDefault()
    const value = otp.trim()
    if (!value || busy) return
    setBusy(true)
    setError('')
    try {
      const { error: err } = await verifyOtp(email.trim(), value)
      if (err) throw err
      const p = await getCurrentProfile()
      if (!p) throw new Error('登录状态异常')
      setProfile(p)
      setNeedName(!p.name)
      setPhase('ready')
    } catch {
      setError('验证码不对或已过期')
    } finally {
      setBusy(false)
    }
  }

  async function submitName(e: FormEvent) {
    e.preventDefault()
    const value = nickname.trim()
    if (!value || busy) return
    setBusy(true)
    setError('')
    try {
      await setProfileName(value)
      const p = await getCurrentProfile()
      if (p) setProfile(p)
      setNeedName(false)
      setPhase('ready')
      await load()
    } catch {
      setError('保存失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function react(emoji: string) {
    if (!profile || busy) return
    setBusy(true)
    setError('')
    try {
      const mine = reactionRows.find((it) => emojiOf(it) === emoji && it.owner_id === profile.id)
      if (mine) {
        await deleteInteraction(mine.id)
      } else {
        await addInteraction({
          target_type: targetType,
          target_id: targetId,
          kind: 'reaction',
          reaction: emoji,
          owner_name: profile.name ?? null,
        })
      }
      await load()
    } catch {
      setError('这个反应没能送达，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function submitComment(e: FormEvent) {
    e.preventDefault()
    const value = draft.trim()
    if (!value || !profile || busy) return
    setBusy(true)
    setError('')
    try {
      await addInteraction({
        target_type: targetType,
        target_id: targetId,
        kind: 'comment',
        content: value,
        owner_name: profile.name ?? null,
      })
      setDraft('')
      await load()
    } catch {
      setError('留言没有寄出去，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function submitReply(e: FormEvent) {
    e.preventDefault()
    const value = replyDraft.trim()
    if (!value || !profile || !replyTo || busy) return
    setBusy(true)
    setError('')
    try {
      await addInteraction({
        target_type: targetType,
        target_id: targetId,
        kind: 'comment',
        content: value,
        owner_name: profile.name ?? null,
        reply_to: replyTo,
      })
      setReplyDraft('')
      setReplyTo(null)
      await load()
    } catch {
      setError('回复没有寄出去，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: number) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await deleteInteraction(id)
      await load()
    } catch {
      setError('删除没有成功，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function doLogout() {
    await signOut()
    window.sessionStorage.removeItem(INVITE_KEY)
    setProfile(null)
    setNeedName(false)
    setItems([])
    setDraft('')
    setReplyTo(null)
    setReplyDraft('')
    setPhase('passcode')
  }

  if (phase === 'loading') {
    return (
      <div className={`dl-reduce ${className ?? ''}`} aria-busy="true">
        <style>{reduceCss}</style>
        <div className="min-h-[80px]" />
      </div>
    )
  }

  return (
    <div className={`dl-reduce ${className ?? ''}`}>
      <style>{reduceCss}</style>

      {phase === 'passcode' ? (
        <DreamStrip
          title="留言之前，先对一次暗号"
          hint="这里的反应与留言只对拿到邀请口令的人开放。"
        >
          <form onSubmit={submitCode} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="password"
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                setError('')
              }}
              placeholder="邀请口令"
              aria-label="邀请口令"
              autoComplete="off"
              className={`${fieldClass} tracking-[0.18em] sm:min-w-0 sm:flex-1`}
            />
            <button
              type="submit"
              disabled={busy || !code.trim()}
              className={`${primaryClass} shrink-0`}
            >
              {busy ? '正在核对…' : '推门进来'}
            </button>
          </form>
          {error ? (
            <p role="alert" className="text-blush mt-2 text-[13px] leading-relaxed">
              {error}
            </p>
          ) : null}
        </DreamStrip>
      ) : null}

      {phase === 'login' ? (
        <DreamStrip
          title={otpSent ? '验证码已经寄出' : '留个邮箱，方便认出你'}
          hint={
            otpSent
              ? `验证码已发到 ${email}，填进来即可留言。`
              : '输入邮箱，我们会寄一枚一次性验证码给你。'
          }
        >
          {!otpSent ? (
            <>
              <form
                onSubmit={submitEmail}
                className="flex flex-col gap-2 sm:flex-row sm:items-center"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError('')
                  }}
                  placeholder="你的邮箱"
                  aria-label="邮箱"
                  autoComplete="email"
                  className={`${fieldClass} sm:min-w-0 sm:flex-1`}
                />
                <button
                  type="submit"
                  disabled={busy || !email.trim()}
                  className={`${primaryClass} shrink-0`}
                >
                  {busy ? '发送中…' : '寄出验证码'}
                </button>
              </form>
              {error ? (
                <p role="alert" className="text-blush mt-2 text-[13px] leading-relaxed">
                  {error}
                </p>
              ) : null}
            </>
          ) : (
            <>
              <form
                onSubmit={submitOtp}
                className="flex flex-col gap-2 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value)
                    setError('')
                  }}
                  placeholder="验证码"
                  aria-label="验证码"
                  autoComplete="one-time-code"
                  className={`${fieldClass} tracking-[0.3em] sm:min-w-0 sm:flex-1`}
                />
                <button
                  type="submit"
                  disabled={busy || !otp.trim()}
                  className={`${primaryClass} shrink-0`}
                >
                  {busy ? '验证中…' : '推门进来'}
                </button>
              </form>
              {error ? (
                <p role="alert" className="text-blush mt-2 text-[13px] leading-relaxed">
                  {error}
                </p>
              ) : null}
            </>
          )}
        </DreamStrip>
      ) : null}

      {phase === 'ready' && profile && needName ? (
        <DreamStrip title="先留一个名字吧" hint="你的留言与反应旁边都会显示这个名字。">
          <form onSubmit={submitName} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value)
                setError('')
              }}
              placeholder="你的名字"
              aria-label="昵称"
              maxLength={20}
              className={`${fieldClass} sm:min-w-0 sm:flex-1`}
            />
            <button
              type="submit"
              disabled={busy || !nickname.trim()}
              className={`${primaryClass} shrink-0`}
            >
              {busy ? '保存中…' : '就用这个名字'}
            </button>
          </form>
          {error ? (
            <p role="alert" className="text-blush mt-2 text-[13px] leading-relaxed">
              {error}
            </p>
          ) : null}
        </DreamStrip>
      ) : null}

      {phase === 'ready' && profile && !needName ? (
        <div className="border-line bg-surface/45 rounded-[16px] border p-5 backdrop-blur-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink-3 text-[13px] leading-relaxed">
              以 <span className="text-ink-2">{profile.name || '未命名'}</span> 的身份在场
            </p>
            <button type="button" onClick={doLogout} className={quietClass}>
              退出
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {REACTIONS.map((emoji) => {
              const entry = reactionCounts.get(emoji) ?? { count: 0, mineId: null }
              const active = Boolean(entry.mineId)
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => react(emoji)}
                  disabled={busy}
                  aria-pressed={active}
                  aria-label={`${emoji} 反应，目前 ${entry.count} 个`}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[14px] tabular-nums transition-[background-color,border-color,color,box-shadow] duration-300 ${easeClass} disabled:cursor-not-allowed disabled:opacity-60 ${
                    active
                      ? 'border-dream-400/60 bg-dream-500/20 text-ink shadow-[0_0_22px_-8px_#1b4dff]'
                      : 'border-line bg-surface/70 text-ink-2 hover:border-dream-400/45 hover:bg-dream-500/10 hover:text-ink'
                  }`}
                >
                  <span className="text-[15px] leading-none">{emoji}</span>
                  <span>{entry.count}</span>
                </button>
              )
            })}
          </div>

          <div className="border-line mt-6 border-t" />

          {commentRows.length ? (
            <ul className="flex flex-col">
              {commentRows.map((c) => {
                const replies = items.filter((it) => parentOf(it) === c.id)
                const byOwner = Boolean(c.owner_id && ownerIds.includes(c.owner_id))
                const canDelete = isOwner || c.owner_id === profile.id
                const replying = replyTo === c.id

                return (
                  <li key={c.id} className="border-line border-t py-5 first:border-t-0 first:pt-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-ink-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] tabular-nums">
                          <span className="text-ink-2">{c.owner_name || '某位访客'}</span>
                          {byOwner ? (
                            <span className="border-absurd/35 bg-absurd/10 text-absurd rounded-full border px-2 py-0.5 text-[13px] leading-none">
                              站主
                            </span>
                          ) : null}
                          <time dateTime={c.created_at}>{formatStamp(c.created_at)}</time>
                        </div>
                        <p className="text-ink mt-2 text-[15px] leading-[1.85] whitespace-pre-wrap">
                          {c.content}
                        </p>
                      </div>
                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() => remove(c.id)}
                          className="text-ink-3 hover:text-blush focus-visible:ring-dream-500/40 shrink-0 rounded-md text-[13px] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:outline-none"
                        >
                          删除
                        </button>
                      ) : null}
                    </div>

                    {replies.length ? (
                      <ul className="border-dream-500/30 mt-4 flex flex-col gap-4 border-l pl-4">
                        {replies.map((r) => {
                          const rOwner = Boolean(r.owner_id && ownerIds.includes(r.owner_id))
                          const rCanDelete = isOwner || r.owner_id === profile.id
                          return (
                            <li key={r.id}>
                              <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                  <div className="text-ink-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] tabular-nums">
                                    <span className="text-ink-2">{r.owner_name || '某位访客'}</span>
                                    {rOwner ? (
                                      <span className="border-absurd/35 bg-absurd/10 text-absurd rounded-full border px-2 py-0.5 text-[13px] leading-none">
                                        站主
                                      </span>
                                    ) : null}
                                    <time dateTime={r.created_at}>{formatStamp(r.created_at)}</time>
                                  </div>
                                  <p className="text-ink mt-1.5 text-[15px] leading-[1.85] whitespace-pre-wrap">
                                    {r.content}
                                  </p>
                                </div>
                                {rCanDelete ? (
                                  <button
                                    type="button"
                                    onClick={() => remove(r.id)}
                                    className="text-ink-3 hover:text-blush focus-visible:ring-dream-500/40 shrink-0 rounded-md text-[13px] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:outline-none"
                                  >
                                    删除
                                  </button>
                                ) : null}
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    ) : null}

                    {isOwner ? (
                      replying ? (
                        <form onSubmit={submitReply} className="mt-4 flex flex-col gap-2">
                          <input
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="回复这条留言…"
                            aria-label="回复内容"
                            className={fieldClass}
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="submit"
                              disabled={busy || !replyDraft.trim()}
                              className={`${primaryClass} px-4`}
                            >
                              {busy ? '寄出中…' : '寄出回复'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTo(null)
                                setReplyDraft('')
                              }}
                              className={quietClass}
                            >
                              取消
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTo(c.id)
                            setReplyDraft('')
                          }}
                          className="text-dream-300 hover:text-ink focus-visible:ring-dream-500/40 mt-3 rounded-md text-[13px] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:outline-none"
                        >
                          回复
                        </button>
                      )
                    ) : null}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-ink-3 py-8 text-center text-[13px] leading-[1.9]">
              还没有人留言，写下第一句吧。
            </p>
          )}

          <form
            onSubmit={submitComment}
            className="border-line mt-6 flex flex-col gap-3 border-t pt-6"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="写下一点痕迹…"
              aria-label="留言内容"
              className={fieldClass}
            />
            {error ? (
              <p role="alert" className="text-blush text-[13px] leading-relaxed">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-ink-3 text-[13px] leading-relaxed">留言会一直留在这里。</p>
              <button
                type="submit"
                disabled={busy || !draft.trim()}
                className={`${primaryClass} px-5`}
              >
                {busy ? '寄出中…' : '留下这句话'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}
