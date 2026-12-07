'use client';

import { forwardRef, useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import styles from './index.module.css';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
};

const Textarea = forwardRef<HTMLTextAreaElement, Props>(function Textarea(
  { label, error, className, id: idProp, rows = 4, ...props },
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
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        className={`${styles.textarea} ${error ? styles.invalid : ''} ${
          className ?? ''
        }`}
        {...props}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
});

export default Textarea;
