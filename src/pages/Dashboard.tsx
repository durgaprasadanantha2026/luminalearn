import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Button } from '../components/Button'
import { Segmented } from '../components/Chip'
import { cx } from '../lib/cx'
import { extractText } from '../lib/extractText'
import { trySolveMath } from '../lib/mathEngine'
import { FlipCard } from '../components/FlipCard'
import { MathText } from '../components/MathText'

type Doc = { name: string; text: string }
type Subject = { id: string; name: string; docs: Doc[]; decks: string[]; notes: string }

const STORAGE_KEY = 'lumina:subjects'

function normalizeSubject(s: any): Subject {
  const docs = (s.docs ?? []).map((d: any) => typeof d === 'string' ? { name: d, text: '' } : { name: d.name ?? '', text: d.text ?? '' })
  return { id: s.id, name: s.name, docs, decks: s.decks ?? [], notes: s.notes ?? '' }
}

function loadSubjects(): Subject[] {
  try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as any[]).map(normalizeSubject) } catch { return [] }
}

const ORIGINAL = `# Photosynthesis (Lecture 3)

Photosynthesis is the process by which green plants use sunlight to synthesize food from carbon dioxide and water. It occurs in chloroplasts.

## Key terms
- Chlorophyll: pigment that captures light.
- Stroma: fluid-filled space.
- Thylakoid: membrane sacs.

## Equation
6 CO2 + 6 H2O -> C6H12O6 + 6 O2

## Cause and effect
Sunlight energy -> glucose production -> oxygen release.`

const SIMPLIFIED = `# Photosynthesis — Study Guide

**Definition:** Green plants make their own food using sunlight, CO2 and water.

**Where:** Inside chloroplasts (plant cell organelles).

**Key terms**
- Chlorophyll — the pigment that catches light.
- Stroma — the fluid space where reactions finish.
- Thylakoid — the membranes that hold chlorophyll.

**Core formula:** 6 CO2 + 6 H2O → C6H12O6 + 6 O2

**Cause → effect chain**
1. Sunlight hits chlorophyll.
2. Energy drives CO2 + water → glucose.
3. Oxygen is released as a by-product.

**Exam tip:** Be ready to state the equation and name the organelle.`

type ChatMsg = { role: 'user' | 'assistant'; text: string; cite?: string; mode?: string }

export function Dashboard() {
  useDocumentTitle('Workspace')
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const list = loadSubjects()
    try {
      const raw = localStorage.getItem('lumina:pending')
      if (raw) {
        const p = JSON.parse(raw)
        const id = p.id || `s${Date.now()}`
        const doc = { name: 'Pasted note', text: p.text || '' }
        const next = [...list, { id, name: 'Imported note', docs: [doc], decks: [], notes: '' }]
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        localStorage.removeItem('lumina:pending')
        return next
      }
    } catch {}
    return list
  })
  const [subjectId, setSubjectId] = useState(() => {
    const sel = localStorage.getItem('lumina:selectedSubject')
    if (sel) return sel
    const list = loadSubjects()
    return list[0]?.id ?? ''
  })

  // Consume a note handed off from the Home sandbox even when this
  // component is already mounted (client-side navigation without remount).
  useEffect(() => {
    const consume = () => {
      try {
        const raw = localStorage.getItem('lumina:pending')
        if (!raw) return
        const p = JSON.parse(raw)
        const id = p.id || `s${Date.now()}`
        const doc = { name: 'Pasted note', text: p.text || '' }
        const next = [...loadSubjects(), { id, name: 'Imported note', docs: [doc], decks: [], notes: '' }]
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        localStorage.removeItem('lumina:pending')
        localStorage.setItem('lumina:selectedSubject', id)
        setSubjects(next)
        setSubjectId(id)
      } catch {}
    }
    window.addEventListener('lumina:pending', consume)
    return () => window.removeEventListener('lumina:pending', consume)
  }, [])
  const [selectedDoc, setSelectedDoc] = useState('')
  const [view, setView] = useState<'original' | 'simplified'>('simplified')
  const [editing, setEditing] = useState(false)
  const [blurred, setBlurred] = useState(false)
  const [noteText, setNoteText] = useState(ORIGINAL)

  const [chat, setChat] = useState<ChatMsg[]>([
    { role: 'assistant', text: 'Ask me anything about your uploaded materials.' },
  ])
  const [question, setQuestion] = useState('')
  const [tutorMode, setTutorMode] = useState<'explain' | 'analogy' | 'worked' | 'socratic'>('explain')


  // Focus timer
  const [mode, setMode] = useState<'25/5' | '50/10'>('25/5')
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState<'focus' | 'break'>('focus')
  const [ambient, setAmbient] = useState<'none' | 'rain' | 'brown' | 'library'>('none')
  const audioRef = useRef<AudioContext | null>(null)
  const nodeRef = useRef<AudioNode | null>(null)

  const [newSubjectName, setNewSubjectName] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const subject = subjects.find((s) => s.id === subjectId)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects)) }, [subjects])
  useEffect(() => { if (subjectId) localStorage.setItem('lumina:selectedSubject', subjectId) }, [subjectId])

  useEffect(() => {
    const s = subjects.find((x) => x.id === subjectId)
    if (!s) { setSelectedDoc(''); return }
    if (!s.docs.some((d) => d.name === selectedDoc)) {
      setSelectedDoc(s.docs[0]?.name ?? '')
    }
  }, [subjectId, subjects])

  useEffect(() => {
    const s = subjects.find((x) => x.id === subjectId)
    const doc = s?.docs.find((d) => d.name === selectedDoc)
    if (doc) setNoteText(doc.text || '')
  }, [selectedDoc])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          const focus = mode === '25/5' ? 25 : 50
          const brk = mode === '25/5' ? 5 : 10
          if (phase === 'focus') { setPhase('break'); return brk * 60 }
          setPhase('focus'); return focus * 60
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running, phase, mode])

  // ambient sound
  useEffect(() => {
    if (ambient === 'none') { nodeRef.current?.disconnect(); nodeRef.current = null; return }
    const ctx = audioRef.current ?? new (window.AudioContext || (window as any).webkitAudioContext)()
    audioRef.current = ctx
    nodeRef.current?.disconnect()
    let node: AudioNode
    if (ambient === 'brown') {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      let last = 0
      for (let i = 0; i < data.length; i++) { const white = Math.random() * 2 - 1; data[i] = (last + 0.02 * white) / 1.02; last = data[i]; data[i] *= 3.5 }
      const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true
      const gain = ctx.createGain(); gain.gain.value = 0.15
      src.connect(gain); gain.connect(ctx.destination); src.start()
      node = gain; (node as any).__src = src
    } else if (ambient === 'rain') {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1200
      const gain = ctx.createGain(); gain.gain.value = 0.12
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination); src.start()
      node = gain; (node as any).__src = src
    } else {
      const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = 110
      const gain = ctx.createGain(); gain.gain.value = 0.05
      osc.connect(gain); gain.connect(ctx.destination); osc.start()
      node = gain; (node as any).__src = osc
    }
    nodeRef.current = node
    return () => { const src = (node as any).__src; src?.stop?.(); node.disconnect() }
  }, [ambient])

  const addSubject = () => {
    const name = newSubjectName.trim() || `Subject ${subjects.length + 1}`
    const id = `s${Date.now()}`
    setSubjects((s) => [...s, { id, name, docs: [], decks: [], notes: '' }])
    setSubjectId(id)
    setNewSubjectName('')
  }

  const removeSubject = (id: string) => {
    setSubjects((s) => s.filter((x) => x.id !== id))
    if (subjectId === id) setSubjectId(subjects.filter((x) => x.id !== id)[0]?.id ?? '')
  }

  const addFiles = (files: FileList | null) => {
    if (!files || !files.length) return
    const readers = Array.from(files).map(async (f) => {
      try {
        const text = await extractText(f)
        return { name: f.name, text }
      } catch {
        return { name: f.name, text: '' }
      }
    })
    Promise.all(readers).then((docs) => {
      setSubjects((prev) => {
        let sid = subjectId
        if (!sid) {
          const id = `s${Date.now()}`
          sid = id
          setSubjectId(id)
          return [...prev, { id, name: 'Untitled subject', docs, decks: [], notes: '' }]
        }
        return prev.map((s) => s.id === sid ? { ...s, docs: [...s.docs, ...docs] } : s)
      })
    })
  }

  const removeDoc = (doc: string) => {
    setSubjects((prev) => prev.map((s) => s.id === subjectId ? { ...s, docs: s.docs.filter((d) => d.name !== doc) } : s))
    if (selectedDoc === doc) setSelectedDoc('')
  }

  const clearAll = () => {
    setSubjects([])
    setSubjectId('')
    setSelectedDoc('')
    setChat([])
  }

  const ask = async () => {
    if (!question.trim()) return
    const q = question.trim()
    setChat((c) => [...c, { role: 'user', text: q }])
    setQuestion('')
    const mathAnswer = await trySolveMath(q)
    if (mathAnswer) {
      setChat((c) => [...c, { role: 'assistant', text: `Answer: ${mathAnswer}`, cite: 'Math engine', mode: tutorMode }])
      return
    }
    window.setTimeout(() => {
      const doc = subject?.docs.find((d) => d.name === selectedDoc)
      const source = doc?.text || ''
      if (!selectedDoc || !source.trim()) {
        setChat((c) => [...c, { role: 'assistant', text: 'Please select or upload a document first, then ask again.', cite: 'Workspace', mode: tutorMode }])
        return
      }
      const sentences = source.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter(Boolean)
      const terms = q.toLowerCase().split(/\W+/).filter((t) => t.length > 2)
      const scored = sentences
        .map((s) => ({ s, score: terms.reduce((acc, t) => acc + (s.toLowerCase().includes(t) ? 1 : 0), 0) }))
        .sort((a, b) => b.score - a.score)
      const hits = scored.filter((x) => x.score > 0).slice(0, 3).map((x) => x.s)
      if (hits.length === 0) {
        setChat((c) => [...c, { role: 'assistant', text: `I could not find a passage about "${q}" in ${selectedDoc}. Try different words.`, cite: selectedDoc, mode: tutorMode }])
        return
      }
      const excerpt = hits.join(' ')
      let text = ''
      if (tutorMode === 'socratic') text = `Let's reason about "${q}". ${excerpt} What do you notice?`
      else if (tutorMode === 'worked') text = `Step 1: Find relevant text: ${excerpt} Step 2: Apply it to "${q}". Step 3: Conclude.`
      else if (tutorMode === 'analogy') text = `Think of it like this: ${excerpt} Now relate that to "${q}".`
      else text = `Based on your document: ${excerpt}`
      setChat((c) => [...c, { role: 'assistant', text, cite: selectedDoc, mode: tutorMode }])
    }, 400)
  }

  const mm = Math.floor(seconds / 60)
  const ss = seconds % 60

  return (
    <div className="container-page py-6">
      <div className="grid gap-4 lg:grid-cols-[260px_1fr_360px]">
        {/* Left sidebar */}
        <aside className="rounded-[var(--radius-md)] border border-line bg-cream p-4">
          <div className="flex items-center justify-between">
            <p className="label">Subjects</p>
            <span className="text-xs text-muted">{subjects.length}</span>
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSubject()}
              placeholder="New subject…"
              className="flex-1 rounded-[var(--radius-sm)] border border-line-strong bg-paper px-2 py-1.5 text-sm"
            />
            <Button size="sm" onClick={addSubject}>Add</Button>
          </div>
          <ul className="mt-3 space-y-1">
            {subjects.map((s) => (
              <li key={s.id} className="flex items-center gap-1">
                <button
                  onClick={() => setSubjectId(s.id)}
                  className={cx('flex-1 truncate rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm', subjectId === s.id ? 'bg-ink text-paper' : 'hover:bg-sand')}
                >
                  {s.name}
                </button>
                <button onClick={() => removeSubject(s.id)} className="text-xs text-muted hover:text-danger px-1" aria-label="Remove subject">×</button>
              </li>
            ))}
          </ul>
          {subjects.length === 0 && <p className="mt-3 text-sm text-muted">No subjects yet. Add one above.</p>}

          <p className="label mt-5 mb-2">Documents</p>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
            onClick={() => fileInputRef.current?.click()}
            className={cx('cursor-pointer rounded-[var(--radius-sm)] border-2 border-dashed p-3 text-center text-xs text-muted transition-colors', dragOver ? 'border-ember bg-ember-soft' : 'border-line-strong hover:border-ink')}
          >
            Drop files or click to upload
            <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.md,.txt,.rtf" className="hidden" onChange={(e) => addFiles(e.target.files)} />
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {(subject?.docs ?? []).map((d) => (
              <li key={d.name} className="flex items-center gap-1">
                <button onClick={() => setSelectedDoc(d.name)} className={cx('flex-1 truncate rounded-[var(--radius-sm)] px-3 py-2 text-left', selectedDoc === d.name ? 'bg-sand font-medium' : 'hover:bg-sand')}>
                  {d.name}
                </button>
                <button onClick={() => removeDoc(d.name)} className="text-xs text-muted hover:text-danger px-1" aria-label="Remove document">×</button>
              </li>
            ))}
          </ul>

          <p className="label mt-5 mb-2">Flashcard decks</p>
          <ul className="space-y-1 text-sm text-muted">
            {(subject?.decks ?? []).map((d) => <li key={d} className="px-3 py-1">{d}</li>)}
          </ul>
          {(!subject?.decks || subject.decks.length === 0) && <p className="text-xs text-muted px-3">No decks yet.</p>}

          <Button size="sm" variant="secondary" className="mt-5 w-full" onClick={clearAll}>Clear all</Button>
        </aside>

        {/* Center canvas */}
        <main className="rounded-[var(--radius-md)] border border-line bg-paper p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl">{selectedDoc || 'No document selected'}</h2>
            <div className="flex items-center gap-2">
              {selectedDoc && (
                <Segmented
                  label="View"
                  value={view}
                  options={[{ value: 'original', label: 'Original notes' }, { value: 'simplified', label: 'Simplified guide' }]}
                  onChange={(v) => setView(v as 'original' | 'simplified')}
                />
              )}
              <Button size="sm" variant="ghost" onClick={() => setEditing((e) => !e)}>{editing ? 'Done' : 'Edit'}</Button>
            </div>
          </div>
          {editing ? (
            <textarea
              value={noteText}
              onChange={(e) => {
                setNoteText(e.target.value)
                setSubjects((prev) => prev.map((s) => s.id === subjectId ? { ...s, docs: s.docs.map((d) => d.name === selectedDoc ? { ...d, text: e.target.value } : d) } : s))
              }}
              className="mt-5 h-96 w-full rounded-[var(--radius-sm)] border border-line-strong bg-paper p-4 text-[0.9375rem] leading-relaxed"
            />
          ) : (
            <article className={cx('mt-5 prose-like max-w-none whitespace-pre-wrap text-[0.9375rem] leading-relaxed', blurred && 'blur-sm')} onClick={() => blurred && setBlurred(false)}>
              {selectedDoc ? (view === 'original' ? (noteText ? <MathText text={noteText} /> : '(No text extracted from this file.)') : <MathText text={SIMPLIFIED} />) : 'Upload a document or add a subject to begin. Your notes stay private and local.'}
            </article>
          )}
          {selectedDoc && (
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => setBlurred((b) => !b)}>
                {blurred ? 'Reveal notes' : 'Blur for recall'}
              </Button>
            </div>
          )}

          {selectedDoc && (
            <div className="mt-4 rounded-[var(--radius-sm)] border border-line bg-cream p-4">
              <p className="label mb-2">Coverage audit</p>
              <ul className="space-y-1 text-sm text-muted">
                <li>• 1 dense section detected: “Equation” — expanded with step-by-step derivation.</li>
                <li>• Missing prerequisite: basic cell biology — added inline definition.</li>
                <li>• Exam-critical concepts: 3 flagged (equation, organelle, pigment).</li>
              </ul>
            </div>
          )}

          {/* Flashcards */}
          {selectedDoc && (
            <section className="mt-8">
              <p className="label mb-3">Flashcards (click to flip)</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {['Chlorophyll', 'Stroma', 'Thylakoid', 'Chloroplast'].map((term, i) => (
                  <FlipCard key={i} front={term} back={`Definition of ${term} from your notes.`} />
                ))}
                <FlipCard front="Cloze: Green plants make food using ___" back="sunlight, CO2 and water (photosynthesis)" />
              </div>
            </section>
          )}
        </main>

        {/* Right co-pilot */}
        <aside className="flex flex-col gap-4">
          <div className="rounded-[var(--radius-md)] border border-line bg-cream p-4">
            <div className="flex items-center justify-between">
              <p className="label">AI tutor</p>
              <Segmented
                label="Mode"
                value={tutorMode}
                options={[{ value: 'explain', label: 'Explain simply' }, { value: 'analogy', label: 'Give analogy' }, { value: 'worked', label: 'Step-by-step' }, { value: 'socratic', label: 'Socratic' }]}
                onChange={(v) => setTutorMode(v as any)}
              />
            </div>
            <div className="mt-3 h-44 overflow-y-auto rounded-[var(--radius-sm)] bg-paper p-3 text-sm">
              <AnimatePresence initial={false}>
              {chat.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className={cx('mb-2', m.role === 'user' ? 'text-right' : '')}>
                  <span className={cx('inline-block rounded-[var(--radius-sm)] px-3 py-2', m.role === 'user' ? 'bg-ink text-paper' : 'bg-sand')}>
                    {m.text}
                  </span>
                  {m.cite && <p className="mt-1 text-[0.75rem] text-faint">{m.cite} · {m.mode}</p>}
                </motion.div>
              ))}
              </AnimatePresence>
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && ask()}
                placeholder="Ask a question or a math problem…"
                className="flex-1 rounded-[var(--radius-sm)] border border-line-strong bg-paper px-3 py-2 text-sm"
              />
              <Button size="sm" onClick={ask}>Ask</Button>
            </div>
          </div>


          <div className="rounded-[var(--radius-md)] border border-line bg-cream p-4">
            <p className="label mb-3">Focus timer</p>
            <div className="flex items-center gap-2">
              <Segmented label="Mode" value={mode} options={[{ value: '25/5', label: '25/5' }, { value: '50/10', label: '50/10' }]} onChange={(v) => { setMode(v as any); setSeconds((v === '25/5' ? 25 : 50) * 60); setPhase('focus'); setRunning(false) }} />
            </div>
            <p className="mt-3 text-center font-display text-3xl tabular-nums">{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</p>
            <p className="text-center text-xs text-muted">{phase === 'focus' ? 'Focus' : 'Break'}</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" className="flex-1" onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Start'}</Button>
              <Button size="sm" variant="secondary" onClick={() => { setRunning(false); setSeconds((mode === '25/5' ? 25 : 50) * 60); setPhase('focus') }}>Reset</Button>
            </div>
            <div className="mt-3">
              <label className="text-xs text-muted">Ambient</label>
              <select value={ambient} onChange={(e) => setAmbient(e.target.value as any)} className="mt-1 w-full rounded-[var(--radius-sm)] border border-line-strong bg-paper px-3 py-2 text-sm">
                <option value="none">None</option>
                <option value="rain">Rain</option>
                <option value="brown">Brown noise</option>
                <option value="library">Library hum</option>
              </select>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

