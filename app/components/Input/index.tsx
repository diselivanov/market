'use client';

import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import styles from './index.module.css';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, error, className, id: idProp, ...props },
  ref
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  return (
    <div className={styles.field}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`${styles.input} ${error ? styles.invalid : ''} ${
          className ?? ''
        }`}
        suppressHydrationWarning
        {...props}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
});

export default Input;
