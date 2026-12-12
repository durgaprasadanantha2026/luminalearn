import { useId, type TextareaHTMLAttributes } from 'react'

import { cx } from '../lib/cx'

const control =
  'w-full rounded-[var(--radius-sm)] border bg-paper px-4 text-[0.9375rem] text-ink placeholder:text-faint transition-[border-color,box-shadow] duration-[var(--duration-fast)] hover:border-ink/60 focus:outline-none focus-visible:border-ink focus-visible:shadow-[var(--shadow-focus)] disabled:cursor-not-allowed disabled:bg-sand disabled:text-faint'

const stateClass = (error?: string) => (error ? 'border-danger' : 'border-line-strong')

type FieldProps = { label: string; name: string; error?: string; hint?: string; className?: string; children: (ids: { id: string; describedBy?: string }) => React.ReactNode }

/** Label, control, hint and error message, wired together for screen readers. */
export function Field({ label, name, error, hint, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div data-field={name} className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children({ id, describedBy })}
      {hint && !error && (
        <p id={hintId} className="text-[0.8125rem] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-[0.8125rem] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextArea({ label, name, error, hint, className, ...rest }: { label: string; name: string; error?: string; hint?: string; className?: string } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'>) {
  return (
    <Field {...{ label, name, error, hint, className }}>
      {({ id, describedBy }) => (
        <textarea
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(control, stateClass(error), 'min-h-32 resize-y py-3 leading-relaxed')}
          {...rest}
        />
      )}
    </Field>
  )
}