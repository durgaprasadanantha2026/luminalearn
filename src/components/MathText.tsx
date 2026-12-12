import katex from 'katex'
import 'katex/dist/katex.min.css'

type Part = { type: 'text' | 'math'; value: string; display?: boolean }

function parse(input: string): Part[] {
  const parts: Part[] = []
  // Match display $$...$$ first, then inline $...$
  const regex = /\$\$([\s\S]+?)\$\$|\$([^\n$]+?)\$/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = regex.exec(input)) !== null) {
    if (m.index > last) parts.push({ type: 'text', value: input.slice(last, m.index) })
    if (m[1] !== undefined) parts.push({ type: 'math', value: m[1], display: true })
    else parts.push({ type: 'math', value: m[2], display: false })
    last = m.index + m[0].length
  }
  if (last < input.length) parts.push({ type: 'text', value: input.slice(last) })
  if (parts.length === 0) parts.push({ type: 'text', value: input })
  return parts
}

export function MathText({ text, className }: { text: string; className?: string }) {
  const html = parse(text)
    .map((p) => {
      if (p.type === 'text') {
        return p.value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')
      }
      try {
        return katex.renderToString(p.value, { displayMode: !!p.display, throwOnError: false, trust: false })
      } catch {
        return `<code>${p.value}</code>`
      }
    })
    .join('')
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
