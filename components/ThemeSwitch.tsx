'use client'

import { Fragment, useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Radio,
  RadioGroup,
  Transition,
} from '@headlessui/react'

type ThemeName = 'light' | 'dark' | 'system'

const themeOptions: Array<{ value: ThemeName; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

function Sun() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
    >
      <circle cx="12" cy="12" r="4.1" />
      <path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" />
    </svg>
  )
}

function Moon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
    >
      <path d="M20.4 14.7A8.7 8.7 0 0 1 9.3 3.6a8.7 8.7 0 1 0 11.1 11.1Z" />
    </svg>
  )
}

function Monitor() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
    >
      <rect x="2.8" y="4.2" width="18.4" height="12.4" rx="1.8" />
      <path d="M9 20.2h6M12 16.6v3.6" />
    </svg>
  )
}

function Blank() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" />
}

export default function ThemeSwitch() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  const current: ThemeName =
    theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'
  const isDark = mounted && (theme === 'dark' || (current === 'system' && resolvedTheme === 'dark'))
  const TriggerIcon = mounted ? (isDark ? Moon : Sun) : Blank

  return (
    <Menu as="div" className="relative inline-flex items-center">
      <MenuButton
        aria-label="切换主题"
        className="border-line bg-surface/60 text-ink hover:border-dream-400/60 hover:text-dream-500 focus-visible:outline-dream-400 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <TriggerIcon />
      </MenuButton>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-150"
        enterFrom="opacity-0 -translate-y-1 scale-95"
        enterTo="opacity-100 translate-y-0 scale-100"
        leave="transition ease-in duration-100"
        leaveFrom="opacity-100 translate-y-0 scale-100"
        leaveTo="opacity-0 -translate-y-1 scale-95"
      >
        <MenuItems className="border-line bg-surface/95 text-ink absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-2xl border p-1.5 shadow-[0_20px_50px_-15px_rgba(4,7,29,0.75)] backdrop-blur-xl focus:outline-none">
          <RadioGroup
            value={current}
            onChange={(value: ThemeName) => setTheme(value)}
            aria-label="主题"
            className="flex flex-col gap-1"
          >
            {themeOptions.map((option) => {
              const OptionIcon =
                option.value === 'light' ? Sun : option.value === 'dark' ? Moon : Monitor
              return (
                <MenuItem key={option.value}>
                  {({ focus }) => (
                    <Radio
                      value={option.value}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none ${
                        focus ? 'bg-dream-500 text-white' : 'text-ink-2 hover:text-ink'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center"
                      >
                        <OptionIcon />
                      </span>
                      <span className="leading-none tabular-nums">{option.label}</span>
                    </Radio>
                  )}
                </MenuItem>
              )
            })}
          </RadioGroup>
        </MenuItems>
      </Transition>
    </Menu>
  )
}
