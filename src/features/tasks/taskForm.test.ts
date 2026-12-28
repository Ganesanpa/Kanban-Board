import { describe, expect, it } from 'vitest'
import type { Task } from '@/types'
import { toFormValues, toTaskPatch, type TaskFormValues } from './taskForm1'

const task: Task = {
  id: 't1',
  boardId: 'b1',
  columnId: 'c1',
  title: 'Write docs',
  description: '',
  priority: 'medium',
  labelIds: [],
  assigneeId: null,
  dueDate: null,
  checklist: [],
  createdAt: '',
  updatedAt: '',
}

describe('task form mapping', () => {
  it('turns nulls into empty strings for the form', () => {
    expect(toFormValues(task)).toMatchObject({ dueDate: '', assigneeId: '' })
  })

  it('turns empty strings back into null and drops blank checklist items', () => {
    const values: TaskFormValues = {
      ...toFormValues(task),
      description: '  Notes  ',
      checklist: [
        { id: 'a', text: '  Draft  ', done: false },
        { id: 'b', text: '   ', done: true },
      ],
    }

    expect(toTaskPatch(values)).toMatchObject({
      description: 'Notes',
      dueDate: null,
      assigneeId: null,
      checklist: [{ id: 'a', text: 'Draft', done: false }],
    })
  })
})