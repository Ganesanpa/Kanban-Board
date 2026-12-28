import { render, screen } from '@testing-library/react'
import { Input } from './Input'
import { Textarea } from './Textarea'

describe('form fields', () => {
  it('associates the label with the input', () => {
    render(<Input label="Title" />)
    expect(screen.getByLabelText('Title')).toBeInTheDocument()
  })

  it('shows an error and marks the input invalid', () => {
    render(<Input label="Title" error="Required" />)
    const input = screen.getByLabelText('Title')

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Required')
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
  })

  it('renders a textarea with an accessible hint', () => {
    render(<Textarea label="Notes" hint="Optional" />)
    expect(screen.getByLabelText('Notes')).toHaveAccessibleDescription(
      'Optional',
    )
  })
})