import type { SVGProps } from 'react';
import styles from './index.module.css';

type Props = SVGProps<SVGSVGElement>;

export default function Loader({ className, ...props }: Props) {
  return (
    <svg
      viewBox="25 25 50 50"
      className={`${styles.container} ${className ?? ''}`}
      role="status"
      aria-label="Загрузка"
      {...props}
    >
      <circle cx="50" cy="50" r="20" className={styles.loader} />
    </svg>
  );
}
