import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'theme'
const THEME_COLOR: Record<Theme, string> = { dark: '#0e0d0b', light: '#f7f5f0' }
const listeners = new Set<() => void>()

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(theme: Theme, remember = true) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  if (remember) {
    try {
      localStorage.setItem(KEY, theme)
    } catch {
    }
  }
  listeners.forEach((fn) => fn())
}

export function subscribeTheme(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

const chosen = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

const system = window.matchMedia('(prefers-color-scheme: light)')
system.addEventListener('change', (e) => {
  if (!chosen()) setTheme(e.matches ? 'light' : 'dark', false)
})
setTheme(getTheme(), false)

export const useTheme = () => useSyncExternalStore(subscribeTheme, getTheme, () => 'dark' as Theme)
