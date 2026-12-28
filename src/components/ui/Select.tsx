import { forwardRef, useId, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { FormField } from './FormField'
import { controlStyles, describedBy } from './field-utils'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  hint?: string
}

/** A native <select>: best accessibility and mobile behavior for a short list. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, className, children, ...props }, ref) => {
    const autoId = useId()
    const selectId = id ?? autoId

    return (
      <FormField id={selectId} label={label} error={error} hint={hint}>
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(selectId, error, hint)}
          className={cn(controlStyles, 'h-9', className)}
          {...props}
        >
          {children}
        </select>
      </FormField>
    )
  },
)
Select.displayName = 'Select'