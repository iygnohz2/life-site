'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  addInteraction,
  getCurrentProfile,
  getInteractions,
  listInboxPartners,
  sendOtp,
  setProfileName,
  signOut,
  verifyInviteCode,
  verifyOtp,
} from '@/lib/interactions'
import type { Interaction, Profile } from '@/lib/supabase'

const INVITE_KEY = 'dreamland_invite_passed'

type Phase = 'loading' | 'passcode' | 'login' | 'naming' | 'ready'

const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

const fieldClass =
  'w-full rounded-xl border border-line bg-paper/50 px-4 py-3 text-[15px] text-ink placeholder:text-ink-2/70 outline-none transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:border-dream-400/70 focus:bg-paper/80 focus:ring-2 focus:ring-dream-500/35 focus:shadow-[0_0_28px_-8px_#1b4dff]'

const primaryClass =
  'inline-flex items-center justify-center rounded-xl bg-dream-500 px-5 py-3 text-[15px] font-medium text-white transition-[background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-dream-400 hover:shadow-[0_16px_38px_-18px_#1b4dff] focus-visible:ring-2 focus-visible:ring-dream-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:translate-y-px disabled:cursor-not-allowed disabled:bg-dream-500/50 disabled:text-white/85 disabled:hover:bg-dream-500 disabled:hover:shadow-none'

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

function PostboxMark() {
  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 56 56" className="h-12 w-12" fill="none" aria-hidden="true">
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
    </div>
  )
}

function Chamber({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[62vh] items-center justify-center px-4 py-12">
      <div className="border-line bg-surface/65 w-full max-w-[440px] rounded-[20px] border p-8 backdrop-blur-md sm:p-10">
        {children}
      </div>
    </div>
  )
}

export default function Messages() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [code, setCode] = useState('')
  const [email, setEmail] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [nickname, setNickname] = useState('')

  const [partners, setPartners] = useState<{ id: string; name: string | null }[]>([])
  const [activePartner, setActivePartner] = useState<string | null>(null)
  const [messages, setMessages] = useState<Interaction[]>([])
  const [draft, setDraft] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const isOwner = profile?.is_owner === true

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const p = await getCurrentProfile()
        if (cancelled) return
        if (p) {
          setProfile(p)
          setPhase(p.name ? 'ready' : 'naming')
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

  const loadMessages = useCallback(async (partnerId: string) => {
    const list = await getInteractions('inbox', partnerId)
    setMessages(list)
  }, [])

  const loadConversations = useCallback(async () => {
    if (!profile) return
    if (profile.is_owner) {
      const ps = await listInboxPartners()
      setPartners(ps)
      if (ps.length) setActivePartner((cur) => cur ?? ps[0].id)
    } else {
      setActivePartner(profile.id)
    }
  }, [profile])

  useEffect(() => {
    if (phase !== 'ready' || !profile) return
    loadConversations()
  }, [phase, profile, loadConversations])

  useEffect(() => {
    if (!activePartner) return
    loadMessages(activePartner)
  }, [activePartner, loadMessages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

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
      setPhase(p.name ? 'ready' : 'naming')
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
      setPhase('ready')
    } catch {
      setError('保存失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function sendMessage(e: FormEvent) {
    e.preventDefault()
    const value = draft.trim()
    if (!value || !activePartner || busy) return
    setBusy(true)
    setError('')
    try {
      await addInteraction({
        target_type: 'inbox',
        target_id: activePartner,
        kind: 'message',
        content: value,
        owner_name: profile?.name ?? null,
      })
      setDraft('')
      await loadMessages(activePartner)
      if (isOwner) await loadConversations()
    } catch {
      setError('发送失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  async function doLogout() {
    await signOut()
    window.sessionStorage.removeItem(INVITE_KEY)
    setProfile(null)
    setPhase('passcode')
    setMessages([])
    setPartners([])
    setActivePartner(null)
  }

  if (phase === 'loading') {
    return (
      <div className="dl-reduce min-h-[60vh]" aria-busy="true">
        <style>{reduceCss}</style>
      </div>
    )
  }

  return (
    <div className="dl-reduce min-h-[60vh]">
      <style>{reduceCss}</style>

      {phase === 'passcode' ? (
        <Chamber>
          <PostboxMark />
          <h2>先对上暗号，再拆开信封</h2>
          <p className="text-ink-2 mt-3 text-center text-[15px] leading-[1.85]">
            这里只存放你与站主之间的私密往来，输入邀请口令便可推门。
          </p>
          <form onSubmit={submitCode} className="mt-8 flex flex-col gap-3">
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
              className={`${fieldClass} text-center tracking-[0.18em]`}
            />
            {error ? (
              <p role="alert" className="text-blush text-[13px] leading-relaxed">
                {error}
              </p>
            ) : null}
            <button type="submit" disabled={busy || !code.trim()} className={primaryClass}>
              {busy ? '正在核对…' : '进入信箱'}
            </button>
          </form>
        </Chamber>
      ) : null}

      {phase === 'login' ? (
        <Chamber>
          <PostboxMark />
          <h2>{otpSent ? '验证码已经寄出' : '留下邮箱，领一枚钥匙'}</h2>
          <p className="text-ink-2 mt-3 text-center text-[15px] leading-[1.85]">
            {otpSent
              ? `验证码已发到 ${email}，填进来就能进入。`
              : '输入邮箱，我们会寄一枚一次性验证码给你。'}
          </p>

          {!otpSent ? (
            <form onSubmit={submitEmail} className="mt-8 flex flex-col gap-3">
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
                className={`${fieldClass} text-center`}
              />
              {error ? (
                <p role="alert" className="text-blush text-[13px] leading-relaxed">
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={busy || !email.trim()} className={primaryClass}>
                {busy ? '发送中…' : '寄出验证码'}
              </button>
            </form>
          ) : (
            <form onSubmit={submitOtp} className="mt-8 flex flex-col gap-3">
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
                className={`${fieldClass} text-center tracking-[0.3em]`}
              />
              {error ? (
                <p role="alert" className="text-blush text-[13px] leading-relaxed">
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={busy || !otp.trim()} className={primaryClass}>
                {busy ? '验证中…' : '进入信箱'}
              </button>
            </form>
          )}
        </Chamber>
      ) : null}

      {phase === 'naming' ? (
        <Chamber>
          <PostboxMark />
          <h2>给信封签上你的名字</h2>
          <p className="text-ink-2 mt-3 text-center text-[15px] leading-[1.85]">
            这个名字会出现在你写下的每一封私信旁边。
          </p>
          <form onSubmit={submitName} className="mt-8 flex flex-col gap-3">
            <input
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value)
                setError('')
              }}
              placeholder="你的名字"
              aria-label="昵称"
              maxLength={20}
              className={`${fieldClass} text-center`}
            />
            {error ? (
              <p role="alert" className="text-blush text-[13px] leading-relaxed">
                {error}
              </p>
            ) : null}
            <button type="submit" disabled={busy || !nickname.trim()} className={primaryClass}>
              {busy ? '保存中…' : '签好名字'}
            </button>
          </form>
        </Chamber>
      ) : null}

      {phase === 'ready' && profile ? (
        <div className="mx-auto w-full max-w-4xl px-1">
          <header className="border-line flex flex-wrap items-end justify-between gap-4 border-b pb-5">
            <div>
              <h2 className="text-ink font-serif text-[1.25rem] leading-tight">私信信箱</h2>
              <p className="text-ink-3 mt-1.5 text-[13px] leading-relaxed tabular-nums">
                {isOwner ? '与访客之间的往返信件' : '只属于你与站主的往来'}
              </p>
            </div>
            <button type="button" onClick={doLogout} className={quietClass}>
              退出（{profile.name || '未命名'}）
            </button>
          </header>

          {isOwner ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-[210px_1fr]">
              <aside className="border-line sm:border-r sm:pr-5">
                {partners.length ? (
                  <ul className="space-y-1">
                    {partners.map((p) => {
                      const active = activePartner === p.id
                      return (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => setActivePartner(p.id)}
                            aria-current={active ? 'true' : undefined}
                            className={`w-full truncate rounded-xl px-3 py-2.5 text-left text-[14px] transition-[background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              active
                                ? 'bg-dream-500/15 text-dream-300'
                                : 'text-ink-2 hover:bg-surface/80 hover:text-ink'
                            }`}
                          >
                            {p.name || '某位访客'}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="text-ink-3 px-1 text-[13px] leading-[1.9]">还没有人私信过你。</p>
                )}
              </aside>

              <ChatPane
                messages={messages}
                active={activePartner}
                partnerName={partners.find((p) => p.id === activePartner)?.name ?? '某位访客'}
                draft={draft}
                setDraft={setDraft}
                busy={busy}
                error={error}
                onSubmit={sendMessage}
                bottomRef={bottomRef}
                mine={profile.id}
              />
            </div>
          ) : (
            <div className="mt-6">
              <ChatPane
                messages={messages}
                active={activePartner}
                partnerName="站主"
                draft={draft}
                setDraft={setDraft}
                busy={busy}
                error={error}
                onSubmit={sendMessage}
                bottomRef={bottomRef}
                mine={profile.id}
              />
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

function ChatPane({
  messages,
  active,
  partnerName,
  draft,
  setDraft,
  busy,
  error,
  onSubmit,
  bottomRef,
  mine,
}: {
  messages: Interaction[]
  active: string | null
  partnerName: string
  draft: string
  setDraft: (v: string) => void
  busy: boolean
  error: string
  onSubmit: (e: FormEvent) => void
  bottomRef: React.RefObject<HTMLDivElement | null>
  mine: string
}) {
  return (
    <section className="flex min-w-0 flex-col">
      <div className="border-line flex items-baseline justify-between gap-3 border-b pb-3">
        <p className="text-ink-2 text-[14px] leading-relaxed">
          与 <span className="text-ink">{partnerName}</span> 的对话
        </p>
        <span className="text-ink-3 shrink-0 text-[13px] tabular-nums">{messages.length} 封</span>
      </div>

      <div className="flex max-h-[52vh] min-h-[300px] flex-col gap-5 overflow-y-auto py-5 pr-1">
        {messages.length ? (
          messages.map((m) => {
            const isMine = m.owner_id === mine
            return (
              <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`flex max-w-[82%] flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-ink-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] tabular-nums">
                    <span className={isMine ? 'text-dream-300' : 'text-ink-2'}>
                      {m.owner_name || '某位访客'}
                    </span>
                    <time dateTime={m.created_at}>{formatStamp(m.created_at)}</time>
                  </div>
                  <p
                    className={`text-ink mt-2 rounded-[16px] border px-4 py-3 text-[15px] leading-[1.8] whitespace-pre-wrap ${
                      isMine ? 'border-dream-500/30 bg-dream-500/15' : 'border-line bg-surface/70'
                    }`}
                  >
                    {m.content}
                  </p>
                </div>
              </div>
            )
          })
        ) : (
          <p className="text-ink-3 py-16 text-center text-[13px] leading-[1.9]">
            {active ? '还没有消息，写点什么吧。' : '从左侧选一个人开始对话。'}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={onSubmit} className="border-line mt-1 flex flex-col gap-3 border-t pt-4">
        <div className="flex items-end gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="写私信…"
            aria-label="私信内容"
            disabled={!active}
            className={`${fieldClass} disabled:bg-dream-500/50 flex-1 disabled:text-white/85`}
          />
          <button
            type="submit"
            disabled={busy || !draft.trim() || !active}
            className={`${primaryClass} shrink-0 px-5`}
          >
            发送
          </button>
        </div>
        {error ? (
          <p role="alert" className="text-blush text-[13px] leading-relaxed">
            {error}
          </p>
        ) : null}
      </form>
    </section>
  )
}
