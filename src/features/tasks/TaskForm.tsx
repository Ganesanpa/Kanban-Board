import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'
import type { Board, Task } from '@/types'
import { ChecklistEditor } from './ChecklistEditor'
import { LabelPicker } from './LabelPicker'
import { PriorityPicker } from './PriorityPicker'
import {
  TASK_FORM_ID,
  taskFormSchema,
  toFormValues,
  toTaskPatch,
  type TaskFormValues,
} from './taskForm1'

interface TaskFormProps {
  task: Task
  board: Board
}

export function TaskForm({ task, board }: TaskFormProps) {
  const updateTask = useBoardStore((s) => s.updateTask)
  const closeTask = useUiStore((s) => s.closeTask)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: toFormValues(task),
  })

  const onSubmit = handleSubmit((values) => {
    updateTask(task.id, toTaskPatch(values))
    toast.success('Task updated')
    closeTask()
  })

  return (
    <form
      id={TASK_FORM_ID}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-5"
    >
      <Input
        label="Title"
        autoComplete="off"
        autoFocus
        error={errors.title?.message}
        {...register('title')}
      />

      <Textarea
        label="Description"
        placeholder="Add more detail…"
        error={errors.description?.message}
        {...register('description')}
      />

      <PriorityPicker registration={register('priority')} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              type="date"
              label="Due date"
              error={errors.dueDate?.message}
              {...register('dueDate')}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mb-1"
            aria-label="Clear due date"
            onClick={() => setValue('dueDate', '', { shouldDirty: true })}
          >
            Clear
          </Button>
        </div>

        <Select
          label="Assignee"
          hint={
            board.members.length === 0
              ? 'Add members from “Members & labels” on the board.'
              : undefined
          }
          {...register('assigneeId')}
        >
          <option value="">Unassigned</option>
          {board.members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </Select>
      </div>

      <Controller
        control={control}
        name="labelIds"
        render={({ field }) => (
          <LabelPicker
            labels={board.labels}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="checklist"
        render={({ field }) => (
          <ChecklistEditor value={field.value} onChange={field.onChange} />
        )}
      />
    </form>
  )
}