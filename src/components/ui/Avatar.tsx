import { getInitials } from '@/lib/text'
import type { Member } from '@/types'

export function Avatar({ member }: { member: Member }) {
  return (
    <span
      role="img"
      aria-label={member.name}
      title={member.name}
      style={{ backgroundColor: member.color }}
      className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white"
    >
      {getInitials(member.name)}
    </span>
  )
}