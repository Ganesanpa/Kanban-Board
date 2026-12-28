import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Moon, Plus, Sun, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/utils'
import { useResolvedTheme } from '@/features/theme/useResolvedTheme'
import { useThemeStore } from '@/stores/themeStore'


const swatches = [
  { name: 'background', className: 'bg-background' },
  { name: 'surface', className: 'bg-surface' },
  { name: 'muted', className: 'bg-muted' },
  { name: 'primary', className: 'bg-primary' },
  { name: 'success', className: 'bg-success' },
  { name: 'warning', className: 'bg-warning' },
  { name: 'danger', className: 'bg-danger' },
]

const schema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  notes: z.string().max(200, 'Keep notes under 200 characters').optional(),
})
type FormValues = z.infer<typeof schema>

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** Dev-only page for checking every UI component in both themes. */
export default function DesignSystemPage() {
   const resolved = useResolvedTheme()
  const setTheme = useThemeStore((s) => s.setTheme)
  const dark = resolved === 'dark'
  const [formOpen, setFormOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

   function toggleTheme() {
    setTheme(dark ? 'light' : 'dark')
  }
  function simulateSave() {
    setLoading(true)
    setTimeout(() => setLoading(false), 1500)
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open)
    if (!open) reset()
  }

  const onSubmit = handleSubmit((values) => {
    toast.success(`Saved “${values.title}”`)
    handleFormOpenChange(false)
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl space-y-6 px-6 py-10">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Design system
            </h1>
            <p className="text-sm text-muted-foreground">
              Dev-only preview of tokens and components.
            </p>
          </div>
          <Button variant="secondary" onClick={toggleTheme}>
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            {dark ? 'Light' : 'Dark'} mode
          </Button>
        </header>

        <Section title="Colors">
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
            {swatches.map((swatch) => (
              <div key={swatch.name} className="space-y-1.5">
                <div
                  className={cn('h-12 rounded-lg border', swatch.className)}
                />
                <p className="text-xs text-muted-foreground">{swatch.name}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typography">
          <div className="space-y-1">
            <p className="text-2xl font-semibold tracking-tight">Heading 2xl</p>
            <p className="text-lg font-semibold">Heading lg</p>
            <p className="text-sm">Body text in the default size.</p>
            <p className="text-sm text-muted-foreground">
              Muted secondary text for descriptions.
            </p>
          </div>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              <Plus className="size-4" /> Primary
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button size="sm">Small</Button>
            <Button size="icon" variant="ghost" aria-label="Delete">
              <Trash2 className="size-4" />
            </Button>
            <Button disabled>Disabled</Button>
            <Button loading={loading} onClick={simulateSave}>
              {loading ? 'Saving…' : 'Click to load'}
            </Button>
          </div>
        </Section>

        <Section title="Form fields">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Default" placeholder="Type something" />
            <Input label="With hint" hint="Shown below the field" />
            <Input label="With error" error="This field is required" />
            <Input label="Disabled" disabled defaultValue="Can't edit" />
            <Textarea
              label="Textarea"
              placeholder="Longer text…"
              className="sm:col-span-2"
            />
          </div>
        </Section>

        <Section title="Overlays and toasts">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setFormOpen(true)}>Open form modal</Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open confirm dialog
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.success('Task completed')}
            >
              Success toast
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.error('Something went wrong')}
            >
              Error toast
            </Button>
          </div>
        </Section>
      </div>

      <Modal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        title="New task"
        description="Validated with React Hook Form and Zod."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => handleFormOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="demo-form">
              Save
            </Button>
          </>
        }
      >
        <form
          id="demo-form"
          onSubmit={onSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <Input
            label="Title"
            placeholder="e.g. Design login page"
            error={errors.title?.message}
            {...register('title')}
          />
          <Textarea
            label="Notes"
            hint="Optional"
            error={errors.notes?.message}
            {...register('notes')}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete board?"
        description="This permanently deletes the board and all of its tasks."
        confirmLabel="Delete"
        destructive
        onConfirm={() => toast.success('Board deleted')}
      />
    </div>
  )
}