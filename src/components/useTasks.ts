import { useEffect, useMemo, useRef, useState } from 'react'
import { saveTasksFn } from '@/lib/tasks'
import { applyTaskOps, type Task, type TaskOp } from '@/lib/tasks-types'

type Call<T> = (options: { data: Record<string, unknown> }) => Promise<T>

const queueKey = 'task-ops'
const lastKey = 'task-last'

function read<T>(key: string): T | null {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function useTasks(loaded: Task[]) {
  const [base, setBase] = useState(loaded)
  const [queue, setQueue] = useState<TaskOp[]>([])
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'queued'>('idle')
  const waiting = useRef<TaskOp[]>([])
  const busy = useRef(false)
  const alive = useRef(true)
  const timer = useRef<number | null>(null)
  const tasks = useMemo(() => applyTaskOps(base, queue), [base, queue])

  async function flush() {
    if (busy.current || waiting.current.length === 0) return
    busy.current = true
    const sent = waiting.current
    if (alive.current) setState('saving')
    const result = await (saveTasksFn as unknown as Call<{ tasks: Task[] | null }>)({ data: { ops: sent } }).catch(() => ({ tasks: null }))
    busy.current = false
    if (result.tasks) {
      waiting.current = waiting.current.slice(sent.length)
      write(queueKey, waiting.current)
      write(lastKey, result.tasks)
      if (alive.current) {
        setBase(result.tasks)
        setQueue(waiting.current)
        setState('saved')
      }
      if (waiting.current.length > 0) void flush()
      return
    }
    if (!alive.current) return
    setState('queued')
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void flush(), 8000)
  }

  function send(...ops: TaskOp[]) {
    waiting.current = [...waiting.current, ...ops]
    write(queueKey, waiting.current)
    setQueue(waiting.current)
    void flush()
  }

  useEffect(() => {
    alive.current = true
    const last = read<Task[]>(lastKey)
    if (!navigator.onLine && Array.isArray(last)) setBase(last)
    else write(lastKey, loaded)
    const stored = read<TaskOp[]>(queueKey)
    if (Array.isArray(stored) && stored.length > 0) {
      waiting.current = stored
      setQueue(stored)
      void flush()
    }
    const online = () => void flush()
    window.addEventListener('online', online)
    return () => {
      alive.current = false
      window.removeEventListener('online', online)
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  const status = state === 'saving' ? 'Сохраняю…' : state === 'saved' ? 'Сохранено' : state === 'queued' ? 'Нет сети, сохранено на телефоне' : ''
  return { tasks, send, status }
}
