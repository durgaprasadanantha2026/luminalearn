// Browser-side math engine. Dynamic import keeps mathjs out of the main bundle.
// Returns a human-readable answer string, or null when the input is not math.

function normalize(s: string): string {
  return s.replace(/(\d)([a-zA-Z])/g, '$1*$2').replace(/([a-zA-Z])(\d)/g, '$1*$2')
}

const QUESTION_WORDS = new Set(['what', 'is', 'the', 'a', 'an', 'of', 'solve', 'calculate', 'compute', 'find', 'value', 'equals', 'equal', 'to', 'in', 'for', 'does', 'do', 'how', 'many', 'much', 'sum', 'product', 'minus', 'plus', 'times', 'divided', 'by', 'squared', 'cubed', 'answer', 'result'])

function mathOnly(s: string): boolean {
  const words = s.toLowerCase().match(/[a-zA-Z]+/g) || []
  for (const w of words) {
    if (QUESTION_WORDS.has(w)) return false
    const isFunc = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'abs', 'exp', 'log', 'ln'].includes(w)
    if (!isFunc && w.length > 2) return false
  }
  if (!/^[0-9a-zA-Z_+\-*/^().,\s]+$/.test(s)) return false
  return true
}

function stripQuestionWords(s: string): string {
  const re = new RegExp('\\b(' + [...QUESTION_WORDS].join('|') + ')\\b', 'gi')
  return s.replace(re, '').replace(/\s+/g, ' ').trim()
}

function candidateMath(q: string): string {
  const t = stripQuestionWords(q)
  // drop trailing punctuation that is not math
  return t.replace(/[^0-9a-zA-Z_+\-*/^().,\s].*$/, '').trim()
}

export async function trySolveMath(input: string): Promise<string | null> {
  const q = (input || '').trim()
  if (!q) return null
  try {
    const mod: any = await import('mathjs')
    const math = mod.default ?? mod

    // Derivative request
    const derivReq = q.match(/derivativ(?:e)?\s+(?:of\s+)?(.+)/i) || q.match(/d\/dx\s*(.+)/i)
    if (derivReq) {
      const exprRaw = derivReq[1].trim()
      const expr = candidateMath(exprRaw)
      if (expr && mathOnly(expr)) {
        const vars = [...new Set(expr.replace(/sin|cos|tan|log|ln|sqrt|abs|exp|asin|acos|atan/gi, '').match(/[a-zA-Z]/g) || [])]
        const v = vars[0] || 'x'
        try {
          const d = math.derivative(normalize(expr), v)
          return `d/d${v}(${expr}) = ${d.toString()}`
        } catch {
          // fall through
        }
      }
    }

    // Equation: contains "="
    const eq = q.match(/(.+?)\s*=\s*(.+)$/)
    if (eq) {
      let lhs = eq[1].trim()
      let rhs = eq[2].trim()
      lhs = lhs.replace(/^(solve|calculate|compute|find)\s+/i, '').trim()
      if (!mathOnly(lhs) || !mathOnly(rhs)) return null
      const vars = [...new Set((lhs + rhs).replace(/sin|cos|tan|log|ln|sqrt|abs|exp|asin|acos|atan/gi, '').match(/[a-zA-Z]/g) || [])]
      // No variable: compare the two sides numerically.
      if (vars.length === 0) {
        try {
          const l = math.evaluate(normalize(lhs))
          const r = math.evaluate(normalize(rhs))
          if (typeof l === 'number' && typeof r === 'number') {
            return Math.abs(l - r) < 1e-9 ? 'True (both sides equal)' : `False: ${math.format(l)} ≠ ${math.format(r)}`
          }
        } catch {
          // fall through
        }
        return null
      }
      // Only single-variable equations are supported.
      if (vars.length > 1) return null
      const v = vars[0]
      let fStr: string
      try {
        fStr = math.simplify(`${normalize(lhs)} - (${normalize(rhs)})`).toString()
      } catch {
        fStr = `${normalize(lhs)} - (${normalize(rhs)})`
      }
      // Identity check: f is zero at several points.
      const testPoints = [0, 1, 2, 3, 5]
      const testVals = testPoints.map((x) => {
        try { return Number(math.evaluate(fStr, { [v]: x })) } catch { return NaN }
      })
      if (testVals.every((val) => isFinite(val) && Math.abs(val) < 1e-9)) {
        return 'Infinitely many solutions (identity)'
      }
      // Polynomial path (degree <= 3): exact roots, including complex ones.
      try {
        const vals = [0, 1, 2, 3].map((x) => Number(math.evaluate(fStr, { [v]: x })))
        if (vals.every((val) => isFinite(val))) {
          const c0 = vals[0]
          const b = [vals[1] - c0, vals[2] - c0, vals[3] - c0]
          const A = [[1, 1, 1], [2, 4, 8], [3, 9, 27]]
          const sol = math.lusolve(A, b)
          const c1 = Number(sol[0][0] ?? sol[0]); const c2 = Number(sol[1][0] ?? sol[1]); const c3 = Number(sol[2][0] ?? sol[2])
          // Validate against x = 4.
          const check = c0 + c1 * 4 + c2 * 16 + c3 * 64
          const actual = Number(math.evaluate(fStr, { [v]: 4 }))
          if (isFinite(actual) && Math.abs(check - actual) < 1e-6) {
            const roots = math.polynomialRoot(c0, c1, c2, c3)
            const formatted = (Array.isArray(roots) ? roots : [roots])
              .map((r: any) => math.format(r, { precision: 14 }))
              .join(', ')
            if (formatted) return `${v} = ${formatted}`
          }
        }
      } catch {
        // fall through to Newton
      }
      // Newton's method from several starting guesses (real roots).
      let derivStr: string
      try {
        derivStr = math.derivative(fStr, v).toString()
      } catch {
        return 'No real solution found'
      }
      const f = (x: number) => {
        try { return Number(math.evaluate(fStr, { [v]: x })) } catch { return NaN }
      }
      const df = (x: number) => {
        try { return Number(math.evaluate(derivStr, { [v]: x })) } catch { return NaN }
      }
      const roots: number[] = []
      const guesses = [-10, -5, -2, -1, -0.5, 0, 0.5, 1, 2, 5, 10]
      for (const g of guesses) {
        let x = g
        for (let i = 0; i < 50; i++) {
          const fx = f(x)
          const dx = df(x)
          if (!isFinite(fx) || !isFinite(dx) || Math.abs(dx) < 1e-12) break
          const nx = x - fx / dx
          if (!isFinite(nx)) break
          if (Math.abs(nx - x) < 1e-12) { x = nx; break }
          x = nx
        }
        const fx = f(x)
        if (isFinite(x) && isFinite(fx) && Math.abs(fx) < 1e-6) {
          if (!roots.some((r) => Math.abs(r - x) < 1e-6)) roots.push(x)
        }
      }
      if (roots.length === 0) return 'No real solution found'
      const formatted = roots.map((r) => math.format(r, { precision: 14 })).join(', ')
      return roots.length === 1 ? `${v} = ${formatted}` : `${v} = ${formatted} (multiple solutions)`
    }

    // Arithmetic: detect a math expression in the question.
    const cleaned = candidateMath(q)
    if (cleaned && mathOnly(cleaned) && /[0-9]/.test(cleaned) && /[+\-*/^]/.test(cleaned)) {
      try {
        const val = math.evaluate(cleaned)
        if (typeof val === 'number' && isFinite(val)) {
          return math.format(val, { precision: 14 })
        }
        if (val !== undefined && val !== null) {
          return String(val)
        }
      } catch {
        // not evaluable
      }
    }
    return null
  } catch {
    return null
  }
}