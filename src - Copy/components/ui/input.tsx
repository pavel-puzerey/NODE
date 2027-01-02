import * as React from "react"
import { cn } from "../../utils/cn"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const BASE =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"

// "Zero-like" text is what a person has typed on the way to a number: "", "-", ".", "0", "0.", "0.0", "-0.".
const zeroLike = (s: string) => s === "" || Number.isNaN(Number(s)) || Number(s) === 0
const emptyish = (v: unknown) => v === "" || v === null || v === undefined || (typeof v === "number" && Number.isNaN(v))

/**
 * A number field that keeps what the person is typing.
 *
 * Many forms store numbers and show them back as `value={n || ''}`. That erases a typed "0" the instant it is
 * entered, so "0.45" can never be typed, and a lone "." disappears too. This keeps the typed text in its own
 * state and only takes the parent's value when it genuinely changes (a form reset, an import, opening a record).
 */
const NumberField = React.forwardRef<HTMLInputElement, InputProps>(
  ({ value, onChange, className, type: _type, ...props }, ref) => {
    const [draft, setDraft] = React.useState<string>(emptyish(value) ? "" : String(value))

    React.useEffect(() => {
      if (emptyish(value)) {
        // parent shows blank: keep the text if it is still on its way to zero, otherwise it was reset
        setDraft(d => (zeroLike(d) ? d : ""))
      } else {
        const n = Number(value)
        setDraft(d => (Number(d) === n || (n === 0 && zeroLike(d)) ? d : String(value)))
      }
    }, [value])

    return (
      <input
        {...props}
        ref={ref}
        type="number"
        value={draft}
        onChange={e => { setDraft(e.target.value); onChange?.(e) }}
        className={cn(BASE, className)}
      />
    )
  }
)
NumberField.displayName = "NumberField"

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    if (type === "number") return <NumberField ref={ref} className={className} {...props} />
    return <input type={type} className={cn(BASE, className)} ref={ref} {...props} />
  }
)
Input.displayName = "Input"

/** Same number handling for the few places that use a bare styled <input>. Pass the full className. */
const NumInput = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  const { value, onChange, type: _t, ...rest } = props
  const [draft, setDraft] = React.useState<string>(emptyish(value) ? "" : String(value))
  React.useEffect(() => {
    if (emptyish(value)) setDraft(d => (zeroLike(d) ? d : ""))
    else { const n = Number(value); setDraft(d => (Number(d) === n || (n === 0 && zeroLike(d)) ? d : String(value))) }
  }, [value])
  return <input {...rest} ref={ref} type="number" value={draft} className={className}
    onChange={e => { setDraft(e.target.value); onChange?.(e) }} />
})
NumInput.displayName = "NumInput"

export { Input, NumInput }
