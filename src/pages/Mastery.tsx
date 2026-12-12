import { motion } from 'motion/react'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Badge } from '../components/Display'
import { ButtonLink } from '../components/Button'

const TOPICS = [
  { name: 'Photosynthesis', mastery: 82, subject: 'Biology 101' },
  { name: 'Cell respiration', mastery: 54, subject: 'Biology 101' },
  { name: 'Integration by parts', mastery: 68, subject: 'Calculus II' },
  { name: 'Series convergence', mastery: 31, subject: 'Calculus II' },
  { name: 'Renaissance art', mastery: 90, subject: 'History of Art' },
]

const QUEUE = [
  { card: 'Chlorophyll function', due: 'Today', subject: 'Biology 101' },
  { card: 'Integration formula', due: 'Today', subject: 'Calculus II' },
  { card: 'Uffizi Gallery', due: 'Tomorrow', subject: 'History of Art' },
  { card: 'Thylakoid role', due: 'In 2 days', subject: 'Biology 101' },
]

const ACHIEVEMENTS = [
  { title: '7-day streak', desc: 'Reviewed every day this week.' },
  { title: 'First review', desc: 'Completed your first review session.' },
  { title: 'Mastery 90%+', desc: 'Reached 90% in a topic.' },
]

function Ring({ value }: { value: number }) {
  const r = 36
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  const color = value >= 75 ? 'var(--color-success)' : value >= 50 ? 'var(--color-ember)' : 'var(--color-danger)'
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-label={`${value}% mastery`}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="var(--color-line)" strokeWidth="8" />
      <motion.circle
        cx="48" cy="48" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={c} transform="rotate(-90 48 48)"
        initial={{ strokeDashoffset: c }}
        whileInView={{ strokeDashoffset: offset }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <text x="48" y="52" textAnchor="middle" className="font-display" style={{ fontSize: 18, fill: 'var(--color-ink)' }}>
        {value}%
      </text>
    </svg>
  )
}

export function Mastery() {
  useDocumentTitle('Mastery')
  const streak = 7
  const dueToday = QUEUE.filter((q) => q.due === 'Today').length
  // 12 weeks x 7 days heatmap
  const cells = Array.from({ length: 84 }, (_, i) => (i % 7 === 0 ? 0 : Math.floor(Math.random() * 4)))

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-display text-balance">Mastery & progress</h1>
      <p className="mt-3 max-w-2xl text-muted">Topic-by-topic mastery across your subjects. Keep your streak alive.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6">
          <p className="label">Daily streak</p>
          <p className="mt-2 font-display text-4xl">{streak} days</p>
          <p className="mt-1 text-sm text-muted">Keep reviewing to extend it.</p>
        </div>
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6">
          <p className="label">Due today</p>
          <p className="mt-2 font-display text-4xl">{dueToday} cards</p>
          <p className="mt-1 text-sm text-muted">Review before they pile up.</p>
        </div>
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6">
          <p className="label">Subjects tracked</p>
          <p className="mt-2 font-display text-4xl">{new Set(TOPICS.map((t) => t.subject)).size}</p>
          <p className="mt-1 text-sm text-muted">Across all courses.</p>
        </div>
        <div className="rounded-[var(--radius-md)] border border-line bg-cream p-6">
          <p className="label">Avg mastery</p>
          <p className="mt-2 font-display text-4xl">{Math.round(TOPICS.reduce((a, t) => a + t.mastery, 0) / TOPICS.length)}%</p>
          <p className="mt-1 text-sm text-muted">Across all topics.</p>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Study activity</h2>
        <div className="mt-4 flex flex-wrap gap-1">
          {cells.map((v, i) => (
            <div
              key={i}
              className="size-3 rounded-sm"
              style={{ background: v === 0 ? 'var(--color-line)' : `color-mix(in srgb, var(--color-ember) ${20 + v * 20}%, transparent)` }}
              title={`${v} sessions`}
            />
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Topic mastery rings</h2>
        <motion.div
          className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -60px 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
        >
          {TOPICS.map((t) => (
            <motion.div
              key={t.name}
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } }}
              className="flex items-center gap-4 rounded-[var(--radius-md)] border border-line bg-paper p-5"
            >
              <Ring value={t.mastery} />
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-sm text-muted">{t.subject}</p>
                <Badge tone={t.mastery >= 75 ? 'success' : t.mastery >= 50 ? 'ember' : 'danger'} className="mt-2">
                  {t.mastery >= 75 ? 'Strong' : t.mastery >= 50 ? 'Growing' : 'Weak'}
                </Badge>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl">Achievements</h2>
          <ul className="mt-4 space-y-3">
            {ACHIEVEMENTS.map((a) => (
              <li key={a.title} className="rounded-[var(--radius-md)] border border-line bg-paper p-4">
                <p className="font-medium">{a.title}</p>
                <p className="text-sm text-muted">{a.desc}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-2xl">Review queue</h2>
          <ul className="mt-4 divide-y border-y">
            {QUEUE.map((q) => (
              <li key={q.card} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{q.card}</p>
                  <p className="text-sm text-muted">{q.subject}</p>
                </div>
                <Badge tone={q.due === 'Today' ? 'ember' : 'neutral'}>{q.due}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-8">
        <ButtonLink to="/dashboard" arrow>Back to workspace</ButtonLink>
      </div>
    </div>
  )
}