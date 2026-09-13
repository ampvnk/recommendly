import { cn } from '@/lib/utils'
import { type InputHTMLAttributes, forwardRef } from 'react'

/**
 * The one text field. See /dizajnm: surface ground, a firm one-pixel border,
 * and the brand ring on focus — not a sunken well with a blue edge, which was
 * the pre-redesign shape and left this field looking unlike every other one.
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
          <label htmlFor={id} className="text-sm font-medium text-ink-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full h-11 px-4 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3',
            'outline-none transition-[border-color,box-shadow]',
            'focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]',
            error && 'border-[var(--cat-games)] focus:border-[var(--cat-games)]',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs" style={{ color: 'var(--cat-games)' }}>{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
export default Input
