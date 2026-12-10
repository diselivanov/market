'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useAlert } from '@/app/components/Alert';
import Icon from '../Icon';
import styles from './index.module.css';

export type UploaderImage =
  { kind: 'file'; file: File } | { kind: 'url'; id: string; url: string };

type Props = {
  value: UploaderImage[];
  onChange: (images: UploaderImage[]) => void;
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
    onChange([
      ...value,
      ...selected.map<UploaderImage>((file) => ({ kind: 'file', file })),
    ]);
  };

  const onRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const getSrc = (img: UploaderImage) =>
    img.kind === 'file' ? URL.createObjectURL(img.file) : img.url;

  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        {value.map((img, i) => {
          const key = img.kind === 'file' ? `${img.file.name}-${i}` : img.id;
          return (
            <div key={key} className={styles.item}>
              <Image
                src={getSrc(img)}
                alt={img.kind === 'file' ? img.file.name : 'Фото'}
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
                <Icon name="cross" size={14} /><Icon name="cross" size={14} />
              </button>
            </div>
          );
        })}

        {value.length < max && (
          <button
            type="button"
            className={styles.add}
            onClick={() => fileRef.current?.click()}
          >
            <Icon name="imagePlus" size={24} />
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
