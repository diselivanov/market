'use client';

import { useState } from 'react';
import Image from 'next/image';
import Icon from '@/app/components/Icon';
import styles from './index.module.css';

type Props = {
  images: { id: string; url: string }[];
  title: string;
};

export default function ProductGallery({ images, title }: Props) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const current = images[index];

  if (!current) return null;

  return (
    <div className={styles.gallery}>
      <div className={styles.main}>
        <Image
          src={current.url}
          alt={title}
          width={800}
          height={800}
          className={styles.mainImage}
          unoptimized
          priority
        />
        {count > 1 && (
          <>
            <button
              type="button"
              className={`${styles.nav} ${styles.navPrev}`}
              onClick={() => setIndex((i) => (i - 1 + count) % count)}
              aria-label="Предыдущее фото"
            >
              <Icon name="chevronLeft" size={20} />
            </button>
            <button
              type="button"
              className={`${styles.nav} ${styles.navNext}`}
              onClick={() => setIndex((i) => (i + 1) % count)}
              aria-label="Следующее фото"
            >
              <Icon name="chevronRight" size={20} />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className={styles.thumbs}>
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              className={`${styles.thumb} ${i === index ? styles.thumbActive : ''}`}
              onClick={() => setIndex(i)}
            >
              <Image
                src={img.url}
                alt={`${title} — ${i + 1}`}
                width={80}
                height={80}
                className={styles.thumbImage}
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
