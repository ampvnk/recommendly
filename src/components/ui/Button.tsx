'use client'
import { cn } from '@/lib/utils'
import { type ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

/**
 * The three buttons of Návrh B: solid cobalt for the one main action, an ink
 * outline for the secondary, and a red-on-wash for destructive. Labels say
 * what happens ("Send to Anna", not "Submit"). No lift on hover: this is a
 * quiet tool, and a button that jumps is decoration.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-ui font-semibold border',
          'transition-[background-color,filter] disabled:opacity-50 disabled:cursor-not-allowed',
          {
            'bg-brand border-transparent hover:brightness-110': variant === 'primary',
            'bg-transparent hover:bg-sunken text-ink border-ink': variant === 'ghost',
            'min-h-9 px-3 text-sm': size === 'sm',
            'min-h-11 px-4 text-[15px]': size === 'md',
            'min-h-12 px-[22px] text-[15px]': size === 'lg',
          },
          className
        )}
        style={variant === 'danger' ? {
          background: 'color-mix(in srgb, var(--danger) 10%, transparent)',
          borderColor: 'color-mix(in srgb, var(--danger) 35%, transparent)',
          color: 'var(--danger)',
        } : undefined}
        {...props}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : children}
      </button>
    )
  }
)
Button.displayName = 'Button'
export default Button
