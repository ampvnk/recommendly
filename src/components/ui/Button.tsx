'use client'
import { cn } from '@/lib/utils'
import { type ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

/**
 * The three buttons. See /dizajnm.
 *
 * Primary is the only place the brand gradient survives, and the label on it
 * is white — it was --ink, which on paper is near-black on a mid-tone fill and
 * barely readable. `bg-brand` is the single source of the gradient, so this
 * cannot drift from the mark again.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-ui font-bold',
          'transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0',
          {
            'bg-brand text-white shadow-lift hover:-translate-y-0.5': variant === 'primary',
            'bg-surface hover:bg-sunken text-ink border border-line-firm': variant === 'ghost',
            'px-3 py-1.5 text-sm': size === 'sm',
            'px-4 py-2 text-sm': size === 'md',
            'px-6 py-3 text-base': size === 'lg',
          },
          className
        )}
        style={variant === 'danger' ? {
          background: 'color-mix(in srgb, var(--cat-games) 12%, transparent)',
          border: '1px solid color-mix(in srgb, var(--cat-games) 32%, transparent)',
          color: 'var(--cat-games)',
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
