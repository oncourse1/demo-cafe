import { useSyncExternalStore } from 'react'
import { defaultData } from './data'
import type { DB, Category, Product, Settings } from './data'

export type { DB, Category, Product, Settings }

const KEY = 'cafe.menu.db'
const PASS_KEY = 'cafe.menu.pass'
export const DEFAULT_PASS = '1234'

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch {
    /* ignore */
  }
  return JSON.parse(JSON.stringify(defaultData)) as DB
}

let db: DB = load()
const listeners = new Set<() => void>()

function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, () => db, () => db)
}

export function mutate(fn: (d: DB) => void) {
  const next = JSON.parse(JSON.stringify(db)) as DB
  fn(next)
  db = next
  localStorage.setItem(KEY, JSON.stringify(db))
  listeners.forEach(l => l())
}

export function resetToDefault() {
  db = JSON.parse(JSON.stringify(defaultData)) as DB
  localStorage.setItem(KEY, JSON.stringify(db))
  listeners.forEach(l => l())
}

export const uid = () => Math.random().toString(36).slice(2, 10)

export function getPass() {
  return localStorage.getItem(PASS_KEY) || DEFAULT_PASS
}

export function setPass(p: string) {
  localStorage.setItem(PASS_KEY, p)
}
