'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { verifyDreamKey, isUnlocked, setUnlocked } from '@/lib/dreamKey'

export default function LockGate({ children }: { children: ReactNode }) {
  const [unlocked, setLocalUnlocked] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let alive = true
    const read = async () => {
      const open = await Promise.resolve(isUnlocked())
      if (alive) setLocalUnlocked(open)
    }
    void read()
    return () => {
      alive = false
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const key = value.trim()
    if (!key || pending) return

    setPending(true)
    setError(false)
    try {
      const ok = await Promise.resolve(verifyDreamKey(key))
      if (ok) {
        setUnlocked(true)
        setLocalUnlocked(true)
      } else {
        setError(true)
      }
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }

  if (unlocked) return <>{children}</>

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center px-2 py-16 text-center sm:py-24">
      <div
        aria-hidden="true"
        className="bg-dream-500/10 pointer-events-none absolute top-6 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full blur-3xl"
      />

      <div className="relative flex w-full flex-col items-center">
        <svg
          viewBox="0 0 160 180"
          aria-hidden="true"
          fill="none"
          className="h-[104px] w-auto sm:h-[120px]"
        >
          <path
            d="M16 168V74a64 64 0 0 1 128 0v94"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="text-dream-400"
          />
          <path
            d="M28 168V76a52 52 0 0 1 104 0v92"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            className="text-dream-400 opacity-30"
          />
          <path
            d="M0 168h160"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            className="text-dream-400 opacity-20"
          />
          <circle cx="80" cy="82" r="34" className="fill-absurd opacity-[0.08]" />
          <circle cx="80" cy="82" r="15" className="fill-absurd" />
          <path d="M72 94h16l6 28H66l6-28Z" className="fill-absurd" />
        </svg>

        <h1 className="text-ink mt-7 font-serif text-[1.5rem] leading-[1.4] tracking-[0.06em]">
          朦胧的梦
        </h1>
        <p className="text-ink-2 mt-3 max-w-[17rem] text-[15px] leading-[1.9]">
          这个梦被一把钥匙守着。输入梦之钥，让里面的光透出来。
        </p>

        <form onSubmit={handleSubmit} className="mt-8 w-full max-w-xs">
          <label htmlFor="dream-key" className="sr-only">
            梦之钥
          </label>
          <input
            id="dream-key"
            name="dream-key"
            type="password"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError(false)
            }}
            placeholder="输入梦之钥"
            autoComplete="current-password"
            aria-invalid={error}
            aria-describedby={error ? 'dream-key-error' : undefined}
            className={`text-ink placeholder:text-ink-2/70 bg-surface/50 focus:bg-surface/80 w-full rounded-xl border px-4 py-3 text-center text-[15px] tracking-[0.22em] backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none placeholder:tracking-[0.08em] focus:ring-2 ${
              error
                ? 'border-blush focus:border-blush focus:ring-blush/25'
                : 'border-line focus:border-dream-400 focus:ring-dream-500/25'
            }`}
          />

          {error ? (
            <p id="dream-key-error" role="alert" className="text-blush mt-3 text-[13px]">
              梦之钥不对，梦还锁着。
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending || !value.trim()}
            className="bg-dream-500 enabled:hover:bg-dream-600 shadow-dream-500/25 focus-visible:outline-dream-400 disabled:bg-dream-500/50 mt-3 w-full rounded-xl px-4 py-3 text-[15px] tracking-[0.04em] text-white shadow-lg transition-[background-color,transform,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 enabled:active:scale-[0.99] disabled:text-white/85 disabled:shadow-none"
          >
            {pending ? '正在转动钥匙' : '解开这个梦'}
          </button>
        </form>
      </div>
    </div>
  )
}
