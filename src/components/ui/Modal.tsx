import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'

type ModalSize = 'sm' | 'md' | 'lg'

const sizes: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  size?: ModalSize
  /** Below the `sm` breakpoint, fill the screen with a sticky header and footer. */
  fullScreenOnMobile?: boolean
  children?: ReactNode
  footer?: ReactNode
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  fullScreenOnMobile = false,
  children,
  footer,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* The overlay scrolls, and auto margins center the content safely. */}
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-50 flex overflow-y-auto overscroll-contain bg-black/50 backdrop-blur-sm',
            'data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in',
            fullScreenOnMobile ? 'p-0 sm:p-4' : 'p-4',
          )}
        >
          <Dialog.Content
            // Without a description, tell Radix not to expect one.
            {...(description ? {} : { 'aria-describedby': undefined })}
            className={cn(
              'relative m-auto w-full rounded-2xl border border-border bg-surface shadow-pop',
              'data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in',
              sizes[size],
              fullScreenOnMobile &&
                'max-sm:m-0 max-sm:flex max-sm:min-h-dvh max-sm:max-w-none max-sm:flex-col max-sm:rounded-none max-sm:border-0',
            )}
          >
            <div
              className={cn(
                'flex items-start justify-between gap-4 px-5 pt-5',
                fullScreenOnMobile &&
                  'max-sm:sticky max-sm:top-0 max-sm:z-10 max-sm:border-b max-sm:border-border max-sm:bg-surface max-sm:pb-4 max-sm:pt-[max(1.25rem,env(safe-area-inset-top))]',
              )}
            >
              <div className="space-y-1">
                <Dialog.Title className="text-base font-semibold tracking-tight">
                  {title}
                </Dialog.Title>
                {description && (
                  <Dialog.Description className="text-sm text-muted-foreground">
                    {description}
                  </Dialog.Description>
                )}
              </div>
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close"
                  className="-mr-2 -mt-2 size-8"
                >
                  <X className="size-4" />
                </Button>
              </Dialog.Close>
            </div>

            {children && (
              <div
                className={cn(
                  'px-5 py-4',
                  fullScreenOnMobile && 'max-sm:flex-1',
                )}
              >
                {children}
              </div>
            )}

            {footer && (
              <div
                className={cn(
                  'mt-4 flex flex-wrap justify-end gap-2 rounded-b-2xl border-t border-border bg-muted/50 px-5 py-3',
                  fullScreenOnMobile &&
                    'max-sm:sticky max-sm:bottom-0 max-sm:mt-0 max-sm:rounded-none max-sm:bg-surface max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]',
                )}
              >
                {footer}
              </div>
            )}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}