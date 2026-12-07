import type { ButtonHTMLAttributes } from 'react';
import styles from './index.module.css';

type Variant = 'primary' | 'secondary';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export default function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[variant]} ${className ?? ''}`}
      {...props}
    />
  );
}
