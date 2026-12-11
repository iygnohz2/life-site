'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { Track } from '@/lib/music'

const KEYFRAMES = `
@keyframes ld-eq {
  0%, 100% { transform: scaleY(0.32); }
  50% { transform: scaleY(1); }
}
@keyframes ld-orbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes ld-float {
  0%, 100% { transform: translateY(-2.5px); }
  50% { transform: translateY(2.5px); }
}
@keyframes ld-halo {
  0%, 100% { opacity: 0.45; transform: scale(0.94); }
  50% { opacity: 0.9; transform: scale(1.09); }
}
@keyframes ld-in {
  from { opacity: 0; transform: translateY(12px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.ld-eq { animation: ld-eq 1.1s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.ld-orbit { animation: ld-orbit 12s linear infinite; }
.ld-float { animation: ld-float 6s ease-in-out infinite; }
.ld-halo { animation: ld-halo 5.5s ease-in-out infinite; }
.ld-in { animation: ld-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .ld-eq, .ld-orbit, .ld-float, .ld-halo, .ld-in { animation: none !important; }
}
`

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[15px] w-[15px]" aria-hidden>
    <path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l11.07-6.86c.66-.41.66-1.35 0-1.76L9.56 4.26C8.87 3.84 8 4.34 8 5.14z" />
  </svg>
)

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[15px] w-[15px]" aria-hidden>
    <rect x="6.5" y="5" width="4" height="14" rx="1" />
    <rect x="13.5" y="5" width="4" height="14" rx="1" />
  </svg>
)

const PrevIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[14px] w-[14px]" aria-hidden>
    <path d="M6 6h2v12H6zM20 6l-10 6 10 6z" />
  </svg>
)

const NextIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[14px] w-[14px]" aria-hidden>
    <path d="M16 6h2v12h-2zM4 6l10 6-10 6z" />
  </svg>
)

const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    className="h-[15px] w-[15px]"
    aria-hidden
  >
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

/** 星尘音柱：播放时呼吸跳动，暂停时静默定格成一段小小的波形 */
function EqBars({ active }: { active: boolean }) {
  return (
    <span className="flex h-[13px] items-end gap-[2.5px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[2.5px] rounded-full bg-current ${active ? 'ld-eq' : ''}`}
          style={{
            height: '100%',
            transformOrigin: 'bottom',
            animationDelay: active ? `${i * 0.16}s` : undefined,
            transform: active ? undefined : `scaleY(${0.34 + i * 0.2})`,
          }}
        />
      ))}
    </span>
  )
}

export default function MusicPlayer({ tracks }: { tracks: Track[] }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const playingRef = useRef(false)

  const [open, setOpen] = useState(false)
  // 进站随机一首，避免每次都从第一首开始
  const [index, setIndex] = useState(() =>
    tracks.length ? Math.floor(Math.random() * tracks.length) : 0
  )
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)

  const count = tracks.length
  const track = count ? tracks[Math.min(index, count - 1)] : null

  // 音量
  useEffect(() => {
    const audio = audioRef.current
    if (audio) audio.volume = muted ? 0 : volume
  }, [volume, muted])

  // 音频事件：播放状态、进度、时长、切下一首
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTime = () => setCurrent(audio.currentTime)
    const onMeta = () => setDuration(audio.duration || 0)
    const onPlay = () => {
      setPlaying(true)
      playingRef.current = true
    }
    const onPause = () => {
      setPlaying(false)
      playingRef.current = false
    }
    const onEnded = () => setIndex((i) => (count ? (i + 1) % count : 0))
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
    }
  }, [count])

  // 切歌：换 src，若之前在播则继续
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !track) return
    audio.src = track.src
    audio.load()
    setCurrent(0)
    setDuration(0)
    if (playingRef.current) audio.play().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  // 进站自动随机播放；若被浏览器自动播放策略拦截，则在首次交互时补上
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    let done = false
    const tryPlay = () => {
      audio
        .play()
        .then(() => {
          done = true
        })
        .catch(() => {})
    }
    const unlock = () => {
      if (!done) tryPlay()
    }
    tryPlay()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  if (!count) return null

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().catch(() => {})
    else audio.pause()
  }

  const step = (dir: 1 | -1) => {
    if (count <= 1) return
    setIndex((i) => (i + dir + count) % count)
  }

  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    audio.currentTime = ratio * duration
  }

  const seekBy = (delta: number) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    audio.currentTime = Math.min(duration, Math.max(0, audio.currentTime + delta))
  }

  const onSeekKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      seekBy(5)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      seekBy(-5)
    }
  }

  const progress = duration ? Math.min(1, current / duration) : 0

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      <audio ref={audioRef} preload="none">
        <track kind="captions" />
      </audio>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={playing ? '打开声景播放器，正在播放' : '打开声景播放器'}
          className="group fixed right-4 bottom-5 z-60 sm:top-[58%] sm:bottom-auto sm:-translate-y-1/2"
        >
          <span className="relative grid h-12 w-12 place-items-center sm:h-14 sm:w-14">
            {/* 克莱因蓝 + 酸月色的偏心柔光 */}
            <span
              aria-hidden
              className={`pointer-events-none absolute -inset-5 rounded-full blur-xl ${
                playing ? 'ld-halo' : 'opacity-40'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 46% 42%, color-mix(in oklab, var(--color-dream-400) 58%, transparent) 0%, color-mix(in oklab, var(--color-absurd) 22%, transparent) 48%, transparent 74%)',
              }}
            />

            {/* 悬浮的黑胶月亮 */}
            <span
              className={`relative grid h-12 w-12 place-items-center sm:h-14 sm:w-14 ${playing ? 'ld-float' : ''}`}
            >
              <span
                className="border-line bg-surface/80 group-hover:border-dream-400/55 group-hover:bg-surface/95 absolute inset-0 rounded-full border backdrop-blur-md transition-[border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                aria-hidden
              />
              <span
                aria-hidden
                className={`absolute -inset-[6px] rounded-full border border-dashed transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  playing ? 'ld-orbit border-dream-400/45' : 'border-line'
                }`}
                style={{ animationDuration: '22s' }}
              />
              <span
                aria-hidden
                className={`absolute inset-[5px] overflow-hidden rounded-full ${playing ? 'ld-orbit' : ''}`}
                style={{
                  animationDuration: '9s',
                  background:
                    'radial-gradient(circle at 34% 28%, color-mix(in oklab, var(--color-dream-400) 82%, transparent) 0%, var(--color-dream-500) 52%, var(--color-dream-600) 100%)',
                }}
              >
                <span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'repeating-radial-gradient(circle at 50% 50%, rgba(240,244,255,0) 0px, rgba(240,244,255,0) 2px, rgba(240,244,255,0.16) 2px, rgba(240,244,255,0.16) 2.6px)',
                  }}
                />
                <span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'linear-gradient(128deg, rgba(240,244,255,0.30) 0%, rgba(240,244,255,0) 46%)',
                  }}
                />
              </span>
              {/* 中心标签：酸月绿的小孔 */}
              <span className="border-absurd/45 bg-paper/90 relative grid h-[22px] w-[22px] place-items-center rounded-full border">
                <span className={playing ? 'text-absurd' : 'text-ink-3'}>
                  <EqBars active={playing} />
                </span>
              </span>
            </span>
          </span>
        </button>
      ) : (
        <div className="fixed right-4 bottom-20 z-60 w-[304px] max-w-[calc(100vw-32px)] sm:top-[58%] sm:bottom-auto sm:-translate-y-1/2">
          <div className="ld-in">
            <div className="border-line bg-surface/90 relative overflow-hidden rounded-[20px] border p-5 shadow-[0_28px_70px_-22px_rgba(3,6,28,0.85)] backdrop-blur-xl">
              {/* 梦境色晕 */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-20 -right-16 h-44 w-44 rounded-full opacity-70 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--color-dream-400) 55%, transparent) 0%, transparent 72%)',
                }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-24 -left-16 h-40 w-40 rounded-full opacity-45 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--color-blush) 42%, transparent) 0%, transparent 72%)',
                }}
              />

              <div className="relative">
                {/* 顶栏 */}
                <div className="flex items-center justify-between">
                  <span className="text-ink-3 text-[13px]">声景</span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="收起播放器"
                    className="text-ink-3 hover:text-ink -mr-1 flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <CloseIcon />
                  </button>
                </div>

                {/* 曲目 */}
                <div className="mt-3 flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`border-line relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border ${
                      playing ? 'ld-orbit' : ''
                    }`}
                    style={{
                      animationDuration: '9s',
                      background:
                        'radial-gradient(circle at 34% 28%, color-mix(in oklab, var(--color-dream-400) 82%, transparent) 0%, var(--color-dream-500) 52%, var(--color-dream-600) 100%)',
                    }}
                  >
                    <span
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          'repeating-radial-gradient(circle at 50% 50%, rgba(240,244,255,0) 0px, rgba(240,244,255,0) 2px, rgba(240,244,255,0.16) 2px, rgba(240,244,255,0.16) 2.6px)',
                      }}
                    />
                    <span className="bg-paper relative h-[7px] w-[7px] rounded-full" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate font-serif text-[15px] leading-[1.45]"
                      title={track?.title}
                    >
                      {track?.title}
                    </p>
                    {track?.artist ? (
                      <p
                        className="text-ink-3 mt-0.5 truncate text-[13px] leading-[1.45]"
                        title={track.artist}
                      >
                        {track.artist}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* 进度 */}
                <div className="mt-4">
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="播放进度"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}
                    aria-valuetext={`${formatTime(current)} / ${formatTime(duration)}`}
                    onClick={seek}
                    onKeyDown={onSeekKey}
                    className="group relative h-4 cursor-pointer touch-none select-none"
                  >
                    <span className="bg-line absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full">
                      <span
                        className="bg-dream-500 block h-full rounded-full"
                        style={{ width: `${progress * 100}%` }}
                      />
                    </span>
                    <span
                      className="bg-absurd pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{ left: `${progress * 100}%` }}
                    />
                  </div>
                  <div className="text-ink-3 mt-1.5 flex justify-between text-[13px] tabular-nums">
                    <span>{formatTime(current)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* 控制 */}
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      disabled={count <= 1}
                      aria-label="上一首"
                      className="text-ink-2 hover:text-ink flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-30"
                    >
                      <PrevIcon />
                    </button>
                    <button
                      type="button"
                      onClick={toggle}
                      aria-label={playing ? '暂停' : '播放'}
                      className="text-ink bg-dream-500/15 border-dream-500/30 hover:bg-dream-500/25 hover:border-dream-400/50 flex h-10 w-10 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95"
                    >
                      {playing ? <PauseIcon /> : <PlayIcon />}
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      disabled={count <= 1}
                      aria-label="下一首"
                      className="text-ink-2 hover:text-ink flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-30"
                    >
                      <NextIcon />
                    </button>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(Number(e.target.value))
                      setMuted(false)
                    }}
                    aria-label="音量"
                    className="h-1 w-[76px] cursor-pointer"
                    style={{ accentColor: 'var(--color-dream-500)' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
