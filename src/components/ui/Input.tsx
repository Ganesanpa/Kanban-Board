import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { FormField } from './FormField'
import { controlStyles, describedBy } from './field-utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className, ...props }, ref) => {
    const autoId = useId()
    const inputId = id ?? autoId

    return (
      <FormField id={inputId} label={label} error={error} hint={hint}>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(inputId, error, hint)}
          className={cn(controlStyles, 'h-9', className)}
          {...props}
        />
      </FormField>
    )
  },
)
Input.displayName = 'Input'