import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

describe('Modal', () => {
  it('renders an accessible dialog when open', () => {
    render(
      <Modal
        open
        onOpenChange={() => {}}
        title="Edit task"
        description="Update the details"
      >
        <p>Body content</p>
      </Modal>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Edit task' })
    expect(dialog).toHaveAccessibleDescription('Update the details')
    expect(screen.getByText('Body content')).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    render(<Modal open={false} onOpenChange={() => {}} title="Edit task" />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('requests to close when Escape is pressed', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<Modal open onOpenChange={onOpenChange} title="Edit task" />)

    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})