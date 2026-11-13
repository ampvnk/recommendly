import { cn } from '@/lib/utils'
import { type InputHTMLAttributes, forwardRef } from 'react'

/**
 * The one text field: surface ground, a firm hairline, a cobalt edge on
 * focus, and an error that says what happened and how to go on.
 */

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-semibold text-ink">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full h-12 px-3.5 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3',
            'outline-none transition-[border-color,box-shadow]',
            'focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]',
            error && 'border-[1.5px] border-danger focus:border-danger',
            className
          )}
          {...props}
        />
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
export default Input
