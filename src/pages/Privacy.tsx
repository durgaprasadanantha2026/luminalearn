import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ButtonLink } from '../components/Button'

export function Privacy() {
  useDocumentTitle('Privacy')
  return (
    <div className="container-page py-10">
      <h1 className="font-display text-display text-balance">Privacy</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Your notes stay yours. LuminaLearn keeps study materials in your browser. We never train on your materials.
      </p>
      <ul className="mt-6 space-y-2 text-sm text-ink-2">
        <li>Encrypted storage</li>
        <li>Local offline cache</li>
        <li>Per-user scoping</li>
      </ul>
      <div className="mt-8">
        <ButtonLink to="/" arrow>Back home</ButtonLink>
      </div>
    </div>
  )
}