import { motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Button, ButtonLink } from '../components/Button'
import { Badge } from '../components/Display'

type Task = { day: string; title: string; done: boolean }

function daysBetween(a: string, b: string) {
  const d1 = new Date(a).getTime()
  const d2 = new Date(b).getTime()
  return Math.max(1, Math.round((d2 - d1) / 86400000))
}

function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function Planner() {
  useDocumentTitle('Planner')
  const [examDate, setExamDate] = useState('')
  const [hours, setHours] = useState('40')
  const [tasks, setTasks] = useState<Task[]>(() => {
    try { return JSON.parse(localStorage.getItem('lumina:plan') || '[]') } catch { return [] }
  })

  useEffect(() => { localStorage.setItem('lumina:plan', JSON.stringify(tasks)) }, [tasks])

  const generate = () => {
    const total = Number(hours) || 20
    const days = examDate ? daysBetween(todayISO(), examDate) : 14
    const perDay = Math.ceil(total / days)
    const out: Task[] = []
    for (let i = 0; i < days; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      out.push({ day: iso, title: `Study ${perDay}h — review weak topics`, done: false })
    }
    setTasks(out)
  }

  const toggle = (i: number) => setTasks((t) => t.map((x, idx) => idx === i ? { ...x, done: !x.done } : x))

  const doneCount = tasks.filter((t) => t.done).length
  const daysLeft = examDate ? daysBetween(todayISO(), examDate) : null

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-display text-balance">Exam planner</h1>
      <p className="mt-3 max-w-2xl text-muted">Set an exam date and total study hours. LuminaLearn breaks it into daily tasks.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6">
          <div>
            <label className="text-sm font-medium text-ink">Exam date</label>
            <input type="date" value={examDate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExamDate(e.target.value)} className="mt-1 w-full rounded-[var(--radius-sm)] border border-line-strong bg-paper px-3 py-2 text-sm" />
          </div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6">
          <div>
            <label className="text-sm font-medium text-ink">Total study hours</label>
            <input type="number" value={hours} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHours(e.target.value)} className="mt-1 w-full rounded-[var(--radius-sm)] border border-line-strong bg-paper px-3 py-2 text-sm" />
          </div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6 flex flex-col justify-between">
          <div>
            <p className="label">Days left</p>
            <p className="mt-2 font-display text-4xl">{daysLeft ?? '—'}</p>
          </div>
          <Button onClick={generate} className="mt-4">Generate plan</Button>
        </div>
      </div>

      {tasks.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Daily tasks</h2>
            <Badge tone="ember">{doneCount}/{tasks.length} done</Badge>
          </div>
          <motion.ul
            className="mt-4 divide-y border-y"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
          >
            {tasks.map((t, i) => (
              <motion.li
                key={i}
                variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } } }}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked={t.done} onChange={() => toggle(i)} className="size-4" />
                  <div>
                    <p className={t.done ? 'line-through text-muted' : 'font-medium'}>{t.title}</p>
                    <p className="text-xs text-muted">{t.day}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
          <div className="mt-6">
            <ButtonLink to="/dashboard" arrow>Back to workspace</ButtonLink>
          </div>
        </section>
      )}
    </div>
  )
}