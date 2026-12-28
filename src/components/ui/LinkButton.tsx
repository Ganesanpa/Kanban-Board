import { Link, type LinkProps } from 'react-router-dom'
import {
  buttonStyles,
  type ButtonSize,
  type ButtonVariant,
} from './button-styles'

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

/** A router link that looks like a Button. Use it for navigation, not actions. */
export function LinkButton({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: LinkButtonProps) {
  return <Link className={buttonStyles({ variant, size, className })} {...props} />
}