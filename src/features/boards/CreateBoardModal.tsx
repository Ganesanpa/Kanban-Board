import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'

const COLORS = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Sky', value: '#0ea5e9' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#ef4444' },
  { name: 'Purple', value: '#a855f7' },
]

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give your board a name')
    .max(60, 'Keep the name under 60 characters'),
  description: z.string().trim().max(200, 'Keep it under 200 characters'),
  color: z.string(),
})
type FormValues = z.infer<typeof schema>

const defaultValues: FormValues = {
  title: '',
  description: '',
  color: COLORS[0].value,
}

export function CreateBoardModal() {
  const open = useUiStore((s) => s.createBoardOpen)
  const setOpen = useUiStore((s) => s.setCreateBoardOpen)
  const createBoard = useBoardStore((s) => s.createBoard)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues })

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) reset(defaultValues)
  }

  const onSubmit = handleSubmit((values) => {
    const boardId = createBoard(values)
    toast.success(`Created “${values.title}”`)
    handleOpenChange(false)
    navigate(`/boards/${boardId}`)
  })

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title="New board"
      description="Boards hold your columns and tasks."
      footer={
        <>
          <Button variant="secondary" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="create-board-form">
            Create board
          </Button>
        </>
      }
    >
      <form
        id="create-board-form"
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-4"
      >
        <Input
          label="Name"
          placeholder="e.g. Product roadmap"
          autoComplete="off"
          error={errors.title?.message}
          {...register('title')}
        />
        <Textarea
          label="Description"
          hint="Optional"
          error={errors.description?.message}
          {...register('description')}
        />

        {/* Native radio inputs give us arrow-key navigation for free. */}
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Color</legend>
          <div className="flex gap-3">
            {COLORS.map((color) => (
              <label key={color.value} className="cursor-pointer">
                <input
                  type="radio"
                  value={color.value}
                  aria-label={color.name}
                  className="peer sr-only"
                  {...register('color')}
                />
                <span
                  style={{ backgroundColor: color.value }}
                  className="block size-7 rounded-full ring-offset-2 ring-offset-surface transition peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
                />
              </label>
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}