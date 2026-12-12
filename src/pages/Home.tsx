import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import { BRAND } from '../content'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Button, ButtonLink } from '../components/Button'
import { SectionHeading, Reveal } from '../components/Display'
import { FlipCard } from '../components/FlipCard'
import { TextArea } from '../components/Field'
import { MathText } from '../components/MathText'

type Card = { q: string; a: string }

function simplify(text: string): { summary: string[]; cards: Card[] } {
  const sentences = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const summary = sentences.slice(0, Math.min(4, sentences.length))
  const terms = Array.from(new Set(text.match(/\b[A-Z][a-zA-Z]{3,}\b/g) ?? [])).slice(0, 8)
  const cards: Card[] = terms.map((t) => ({
    q: `Define: ${t}`,
    a: sentences.find((s) => s.includes(t)) ?? 'See source notes.',
  }))
  if (cards.length === 0 && sentences.length) {
    cards.push({ q: 'Key idea', a: sentences[0] })
  }
  return { summary, cards }
}

const SAMPLES = [
  { label: 'Biology: Cell Cycle', text: 'The cell cycle has two main phases: interphase and mitosis. Interphase includes G1, S, and G2. During S phase, DNA replicates. Mitosis divides the nucleus; cytokinesis divides the cytoplasm. Checkpoints ensure accuracy. The formula for population growth is $N = N_0 e^{rt}$.' },
  { label: 'CS: Backpropagation', text: 'Backpropagation computes gradients of the loss with respect to weights. It applies the chain rule: $dL/dw = dL/dy \cdot dy/dw$. Learning rate controls step size. The update rule is $w = w - \alpha \cdot \nabla$. Activation functions include ReLU and sigmoid.' },
  { label: 'Thermodynamics: Entropy', text: 'Entropy measures disorder in a system. The second law states total entropy never decreases. For an ideal gas, $S = k \ln W$. Gibbs free energy $G = H - TS$ determines spontaneity. At equilibrium, $\Delta G = 0$.' },
]

export function Home() {
  useDocumentTitle()
  const navigate = useNavigate()
  const [input, setInput] = useState(
    'Photosynthesis is the process by which green plants use sunlight to synthesize food. Chlorophyll in chloroplasts captures light energy. Carbon dioxide and water are converted into glucose and oxygen. The overall equation is 6 CO2 + 6 H2O -> C6H12O6 + 6 O2.',
  )
  const [result, setResult] = useState<{ summary: string[]; cards: Card[] } | null>(null)

  const run = () => setResult(simplify(input))

  const continueInWorkspace = () => {
    const id = `s${Date.now()}`
    try {
      localStorage.setItem('lumina:pending', JSON.stringify({ id, text: input, cards: result?.cards ?? [] }))
      localStorage.setItem('lumina:selectedSubject', id)
    } catch {}
    window.dispatchEvent(new CustomEvent('lumina:pending'))
    navigate('/dashboard')
  }

  return (
    <div>
      <section className="container-page pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="label">LuminaLearn · AI study assistant</p>
            <h1 className="font-display mt-3 text-display text-balance">
              Turn raw notes into mastery.
            </h1>
            <p className="mt-5 max-w-xl text-[1.125rem] text-muted text-pretty">
              {BRAND.tagline} Paste a lecture note and watch it become a clean study guide and a flashcard deck in seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/dashboard" size="lg" arrow>
                Open workspace
              </ButtonLink>
              <ButtonLink to="/mastery" variant="secondary" size="lg">
                View mastery
              </ButtonLink>
            </div>
            <img src="/images/hero-study.jpg" alt="Student studying at a desk" className="mt-8 w-full rounded-[var(--radius-lg)] border border-line shadow-[var(--shadow-card)] object-cover" loading="lazy" />
          </div>

          <div className="rounded-[var(--radius-lg)] border border-line bg-cream p-5 shadow-[var(--shadow-card)]">
            <p className="text-sm font-medium text-ink-2">Live sandbox</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SAMPLES.map((s) => (
                <button key={s.label} type="button" onClick={() => { setInput(s.text); setResult(null) }} className="rounded-full border border-line-strong bg-paper px-3 py-1 text-xs hover:border-ink">
                  {s.label}
                </button>
              ))}
            </div>
            <TextArea
              label="Paste a paragraph"
              name="sandbox"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="mt-3"
            />
            <Button onClick={run} className="mt-3" size="md">
              Simplify
            </Button>
            <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-[var(--radius-sm)] border border-line bg-paper p-4">
                  <p className="label mb-2">Key concepts, definitions & formulas</p>
                  <ul className="space-y-2 text-[0.9375rem]">
                    {result.summary.map((s, i) => (
                      <li key={i} className="rounded-[var(--radius-sm)] bg-cream px-3 py-2"><MathText text={s} /></li>
                    ))}
                  </ul>
                  {result.cards.slice(0, 3).map((c, i) => (
                    <p key={i} className="mt-2 text-[0.8125rem] text-muted"><span className="font-medium text-ink">{c.q}:</span> <MathText text={c.a} /></p>
                  ))}
                </div>
                <div className="rounded-[var(--radius-sm)] border border-line bg-paper p-4">
                  <p className="label mb-2">Sample flashcard</p>
                  <FlipCard front={result.cards[0]?.q ?? 'Key idea'} back={result.cards[0]?.a ?? result.summary[0] ?? ''} />
                </div>
              </motion.div>
            )}
            </AnimatePresence>
            {result && (
              <ButtonLink to="/dashboard" className="mt-4" onClick={continueInWorkspace}>
                Continue studying in workspace →
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <motion.div
          className="grid gap-6 md:grid-cols-4"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -60px 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
        >
          {[
            { v: '10k+', l: 'Notes simplified' },
            { v: '92%', l: 'Avg mastery' },
            { v: '3x', l: 'Faster review' },
            { v: '100%', l: 'Offline-ready' },
          ].map((s) => (
            <motion.div
              key={s.l}
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } }}
              className="rounded-[var(--radius-md)] border border-line bg-cream p-6 text-center"
            >
              <p className="font-display text-4xl text-ember">{s.v}</p>
              <p className="mt-1 text-sm text-muted">{s.l}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="container-page py-16 md:py-24">
        <SectionHeading title="How it works" aside="upload → simplify → review → master" />
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {[
            { n: '1', t: 'Upload', d: 'Drop PDFs, DOCX, Markdown or paste transcripts.' },
            { n: '2', t: 'Simplify', d: 'Get clean notes with definitions and formulas.' },
            { n: '3', t: 'Review', d: 'Generate flashcards and review weak topics.' },
            { n: '4', t: 'Master', d: 'Track mastery and spaced-repetition reviews.' },
          ].map((s) => (
            <Reveal key={s.n}>
              <div className="rounded-[var(--radius-md)] border border-line bg-paper p-6">
                <span className="font-display text-3xl text-ember">{s.n}</span>
                <h3 className="mt-3 font-display text-xl">{s.t}</h3>
                <p className="mt-2 text-sm text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page py-10">
        <img src="/images/notes-flatlay.jpg" alt="Handwritten study notes and flashcards" className="w-full rounded-[var(--radius-lg)] border border-line shadow-[var(--shadow-card)] object-cover" loading="lazy" />
      </section>

      <section className="container-page py-16 md:py-24">
        <SectionHeading title="Why LuminaLearn" aside="built for students" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { t: 'Offline-first', d: 'Notes, guides and cards stay cached locally. Study anywhere, even without Wi-Fi.' },
            { t: 'Grounded answers', d: 'The tutor cites exact pages and headings, so you always know where an answer came from.' },
            { t: 'Spaced repetition', d: 'Flashcards and reviews adapt to your weak spots and schedule reviews automatically.' },
          ].map((f) => (
            <Reveal key={f.t}>
              <div className="rounded-[var(--radius-md)] border border-line bg-paper p-6">
                <h3 className="font-display text-xl">{f.t}</h3>
                <p className="mt-2 text-sm text-muted">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <div className="rounded-[var(--radius-lg)] border border-line bg-cream p-8 md:p-12">
          <h2 className="font-display text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">Your notes stay yours.</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Notes remain private, encrypted and cached locally for offline review. LuminaLearn never trains on your materials.
          </p>
          <ul className="mt-6 grid gap-3 text-sm text-ink-2 md:grid-cols-3">
            <li className="rounded-[var(--radius-sm)] bg-paper px-4 py-3">Encrypted storage</li>
            <li className="rounded-[var(--radius-sm)] bg-paper px-4 py-3">Local offline cache</li>
            <li className="rounded-[var(--radius-sm)] bg-paper px-4 py-3">Per-user scoping</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
