import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useBoardStore } from '@/stores/boardStore'
import type { Board } from '@/types'
import { labelChipStyle } from '@/features/tasks/labelStyle'
const LABEL_COLORS = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Green', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Pink', value: '#ec4899' },
]

interface BoardSettingsModalProps {
  board: Board
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BoardSettingsModal({
  board,
  open,
  onOpenChange,
}: BoardSettingsModalProps) {
  const addMember = useBoardStore((s) => s.addMember)
  const removeMember = useBoardStore((s) => s.removeMember)
  const addLabel = useBoardStore((s) => s.addLabel)
  const removeLabel = useBoardStore((s) => s.removeLabel)

  const [memberName, setMemberName] = useState('')
  const [labelName, setLabelName] = useState('')
  const [labelColor, setLabelColor] = useState(LABEL_COLORS[0].value)

  function submitMember(event: FormEvent) {
    event.preventDefault()
    if (!memberName.trim()) return
    addMember(board.id, memberName)
    setMemberName('')
  }

  function submitLabel(event: FormEvent) {
    event.preventDefault()
    if (!labelName.trim()) return
    addLabel(board.id, labelName, labelColor)
    setLabelName('')
  }

  return (
    <Modal         fullScreenOnMobile
      open={open}
      onOpenChange={onOpenChange}
      title="Members & labels"
      description="Members can be assigned to tasks. Labels categorize them."
      size="lg"
      footer={<Button onClick={() => onOpenChange(false)}>Done</Button>}
    >
      <div className="space-y-8">
        <section aria-labelledby="members-heading" className="space-y-3">
          <h3 id="members-heading" className="text-sm font-semibold">
            Members
          </h3>

          {board.members.length === 0 ? (
            <p className="text-sm text-muted-foreground">No members yet.</p>
          ) : (
            <ul className="space-y-1">
              {board.members.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted"
                >
                  <Avatar member={member} />
                  <span className="flex-1 truncate text-sm">{member.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => removeMember(board.id, member.id)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submitMember} className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                label="Member name"
                value={memberName}
                maxLength={40}
                autoComplete="off"
                onChange={(event) => setMemberName(event.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary">
              Add member
            </Button>
          </form>
        </section>

        <section aria-labelledby="labels-heading" className="space-y-3">
          <h3 id="labels-heading" className="text-sm font-semibold">
            Labels
          </h3>

          {board.labels.length === 0 ? (
            <p className="text-sm text-muted-foreground">No labels yet.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {board.labels.map((label) => (
                <li
                  key={label.id}
                  style={labelChipStyle(label.color)}
                  className="inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1 text-xs font-medium"
                >
                  {label.name}
                  <button
                    type="button"
                    aria-label={`Remove label ${label.name}`}
                    onClick={() => removeLabel(board.id, label.id)}
                    className="grid size-5 place-items-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <X className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submitLabel} className="space-y-3">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label="Label name"
                  value={labelName}
                  maxLength={24}
                  autoComplete="off"
                  onChange={(event) => setLabelName(event.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary">
                Add label
              </Button>
            </div>

            <fieldset>
              <legend className="sr-only">Label color</legend>
              <div className="flex gap-3">
                {LABEL_COLORS.map((color) => (
                  <label key={color.value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="label-color"
                      value={color.value}
                      checked={labelColor === color.value}
                      onChange={() => setLabelColor(color.value)}
                      aria-label={color.name}
                      className="peer sr-only"
                    />
                    <span
                      style={{ backgroundColor: color.value }}
                      className="block size-6 rounded-full ring-offset-2 ring-offset-surface transition peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
        </section>
      </div>
    </Modal>
  )
}