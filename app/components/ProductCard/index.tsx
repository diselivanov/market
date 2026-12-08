'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './index.module.css';

type Props = {
  product: {
    id: string;
    title: string;
    price: number;
    images: { url: string }[];
  };
};

function formatPrice(price: number) {
  return price.toLocaleString('ru-RU');
}

export default function ProductCard({ product }: Props) {
  const [index, setIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const count = product.images.length;

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (count < 2 || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = x / rect.width;
    const next = Math.min(count - 1, Math.max(0, Math.floor(ratio * count)));
    if (next !== index) setIndex(next);
  };

  const cover = product.images[index]?.url;

  return (
    <Link href={`/products/${product.id}`} className={styles.card}>
      <div
        ref={wrapRef}
        className={styles.imageWrap}
        onMouseMove={onMouseMove}
        onMouseLeave={() => setIndex(0)}
      >
        {cover ? (
          <Image
            src={cover}
            alt={product.title}
            width={240}
            height={240}
            className={styles.image}
            unoptimized
            draggable={false}
          />
        ) : (
          <div className={styles.placeholder} />
        )}

        {count > 1 && (
          <div className={styles.dots}>
            {product.images.map((_, i) => (
              <span
                key={i}
                className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
              />
            ))}
          </div>
        )}
      </div>
      <div className={styles.body}>
        <p className={styles.title}>{product.title}</p>
        <div className={styles.price}>{formatPrice(product.price)} ₽</div>
      </div>
    </Link>
  );
}
