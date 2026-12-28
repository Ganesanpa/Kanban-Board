import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { FormField } from './FormField'
import { controlStyles, describedBy } from './field-utils'

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className, ...props }, ref) => {
    const autoId = useId()
    const textareaId = id ?? autoId

    return (
      <FormField id={textareaId} label={label} error={error} hint={hint}>
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(textareaId, error, hint)}
                   className={cn(controlStyles, 'min-h-24 coarse:min-h-24 resize-y py-2', className)}
          {...props}
        />
      </FormField>
    )
  },
)
Textarea.displayName = 'Textarea'