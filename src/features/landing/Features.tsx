import {
  CalendarClock,
  Columns3,
  GripVertical,
  Search,
  SunMoon,
  Tag,
  type LucideIcon,
} from 'lucide-react'

interface Feature {
  icon: LucideIcon
  title: string
  description: string
}

const FEATURES: Feature[] = [
  {
    icon: GripVertical,
    title: 'Drag-and-drop tasks',
    description:
      'Move tasks between columns or reorder them with a mouse, your finger or just the keyboard.',
  },
  {
    icon: Columns3,
    title: 'Customizable boards',
    description:
      'Create as many boards as you need, add your own columns, and choose which ones count as done.',
  },
  {
    icon: Tag,
    title: 'Priorities and labels',
    description:
      'Flag what matters with Low, Medium and High priority, and organize work with color-coded labels.',
  },
  {
    icon: CalendarClock,
    title: 'Due dates and tracking',
    description:
      'Set due dates, tick off checklists, and spot overdue work at a glance from your dashboard.',
  },
  {
    icon: Search,
    title: 'Search and filtering',
    description:
      'Find any task by text, priority, label, assignee or due date, then share the exact view as a link.',
  },
  {
    icon: SunMoon,
    title: 'Light and dark themes',
    description:
      'Pick a theme or follow your system setting. It loads instantly, with no flash.',
  },
]

export function Features() {
  return (
    <section
      id="features"
      tabIndex={-1}
      aria-labelledby="features-heading"
      className="scroll-mt-20 border-t border-border bg-muted/40 py-20 focus:outline-none sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="features-heading"
            className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Everything you need to stay organized
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground sm:text-lg">
            A focused set of tools that stay out of your way, so the board is
            always about the work.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <li key={title}>
              <article className="h-full rounded-xl border border-border bg-surface p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 sm:p-6">
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold tracking-tight">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {description}
                </p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}