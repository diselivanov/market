'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useAlert } from '@/app/components/Alert';
import styles from './index.module.css';

type Props = {
  value: File[];
  onChange: (files: File[]) => void;
  max?: number;
};

export default function ImageUploader({ value, onChange, max = 10 }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { show } = useAlert();

  const onSelect = (files: FileList) => {
    const remaining = max - value.length;
    if (remaining <= 0) {
      show(`Максимум ${max} фото`);
      return;
    }
    const selected = Array.from(files).slice(0, remaining);
    if (selected.length < files.length) {
      show(`Можно добавить ещё ${remaining}`);
    }
    onChange([...value, ...selected]);
  };

  const onRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        {value.map((file, i) => (
          <div key={`${file.name}-${i}`} className={styles.item}>
            <Image
              src={URL.createObjectURL(file)}
              alt={file.name}
              width={90}
              height={90}
              className={styles.image}
              unoptimized
            />
            <button
              type="button"
              className={styles.remove}
              onClick={() => onRemove(i)}
            >
              ×
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            className={styles.add}
            onClick={() => fileRef.current?.click()}
          >
            +
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) onSelect(e.target.files);
          e.target.value = '';
        }}
      />

      <div className={styles.hint}>
        {value.length}/{max} фото
      </div>
    </div>
  );
}
