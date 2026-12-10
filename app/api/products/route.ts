import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '@/app/lib/prisma';
import { getCurrentUser } from '@/app/lib/auth/user';
import {
  MAX_IMAGES,
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
} from '@/app/lib/schemas/product';
import { z } from 'zod';

const serverSchema = z.object({
  title: z.string().trim().min(1, 'Введите название'),
  description: z.string().trim().optional(),
  price: z.coerce.number().int().min(0, 'Цена не может быть отрицательной'),
});

const PRODUCT_DIR = path.join(process.cwd(), 'uploads', 'products');

const SORTS: Record<
  'new' | 'cheap' | 'expensive',
  Prisma.ProductOrderByWithRelationInput[]
> = {
  new: [{ createdAt: 'desc' }, { id: 'desc' }],
  cheap: [{ price: 'asc' }, { id: 'asc' }],
  expensive: [{ price: 'desc' }, { id: 'desc' }],
};

type SortKey = keyof typeof SORTS;

function parseSort(raw: string | null): SortKey {
  return raw === 'cheap' || raw === 'expensive' ? raw : 'new';
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get('cursor');
  const take = Math.min(Number(searchParams.get('take')) || 20, 50);
  const q = (searchParams.get('q') ?? '').trim();
  const sort = parseSort(searchParams.get('sort'));

  const where =
    q.length >= 2
      ? {
          OR: [{ title: { contains: q } }, { description: { contains: q } }],
        }
      : {};

  const items = await prisma.product.findMany({
    where,
    orderBy: SORTS[sort],
    include: { images: { orderBy: { order: 'asc' } } },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = items.length > take;
  return NextResponse.json({
    items: hasMore ? items.slice(0, take) : items,
    hasMore,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 });
  }

  const form = await request.formData();

  const parsed = serverSchema.safeParse({
    title: form.get('title'),
    description: form.get('description') || undefined,
    price: form.get('price'),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  const files = form
    .getAll('images')
    .filter((f): f is File => f instanceof File);

  if (files.length < 1) {
    return NextResponse.json(
      { error: 'Добавьте минимум 1 фото' },
      { status: 400 },
    );
  }
  if (files.length > MAX_IMAGES) {
    return NextResponse.json(
      { error: `Максимум ${MAX_IMAGES} фото` },
      { status: 400 },
    );
  }
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Допустимы JPG, PNG, WEBP' },
        { status: 400 },
      );
    }
    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: 'Файл больше 5 МБ' }, { status: 400 });
    }
  }

  await mkdir(PRODUCT_DIR, { recursive: true });

  const urls: string[] = [];
  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const filename = `${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(PRODUCT_DIR, filename), buffer);
    urls.push(`/api/uploads/${filename}`);
  }

  const product = await prisma.product.create({
    data: {
      ...parsed.data,
      authorId: user.id,
      images: {
        create: urls.map((url, i) => ({ url, order: i })),
      },
    },
    include: { images: true },
  });

  return NextResponse.json({ product });
}
