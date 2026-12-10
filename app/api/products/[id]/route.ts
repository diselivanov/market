import { NextResponse } from 'next/server';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { z } from 'zod';
import { prisma } from '@/app/lib/prisma';
import { getCurrentUser } from '@/app/lib/auth/user';
import {
  MAX_IMAGES,
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
} from '@/app/lib/schemas/product';

const serverSchema = z.object({
  title: z.string().trim().min(1, 'Введите название'),
  description: z.string().trim().optional(),
  price: z.coerce.number().int().min(0, 'Цена не может быть отрицательной'),
});

const PRODUCT_DIR = path.join(process.cwd(), 'uploads', 'products');

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 });
  }

  const { id } = await params;

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: true },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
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

  const keepIdsRaw = form.get('keepImageIds');
  const keepIds =
    typeof keepIdsRaw === 'string' && keepIdsRaw.length
      ? keepIdsRaw.split(',').filter(Boolean)
      : [];

  const newFiles = form
    .getAll('images')
    .filter((f): f is File => f instanceof File);

  const keptImages = existing.images.filter((img) => keepIds.includes(img.id));

  const totalImages = keptImages.length + newFiles.length;
  if (totalImages < 1) {
    return NextResponse.json(
      { error: 'Добавьте минимум 1 фото' },
      { status: 400 },
    );
  }
  if (totalImages > MAX_IMAGES) {
    return NextResponse.json(
      { error: `Максимум ${MAX_IMAGES} фото` },
      { status: 400 },
    );
  }

  for (const file of newFiles) {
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

  const removedImages = existing.images.filter(
    (img) => !keepIds.includes(img.id),
  );

  await mkdir(PRODUCT_DIR, { recursive: true });

  const newUrls: string[] = [];
  for (const file of newFiles) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const filename = `${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(PRODUCT_DIR, filename), buffer);
    newUrls.push(`/api/uploads/${filename}`);
  }

  for (const img of removedImages) {
    const name = img.url.split('/').pop();
    if (name) {
      await unlink(path.join(PRODUCT_DIR, name)).catch(() => {});
    }
  }

  const product = await prisma.$transaction(async (tx) => {
    if (removedImages.length) {
      await tx.productImage.deleteMany({
        where: { id: { in: removedImages.map((i) => i.id) } },
      });
    }

    for (let i = 0; i < keptImages.length; i++) {
      await tx.productImage.update({
        where: { id: keptImages[i].id },
        data: { order: i },
      });
    }

    if (newUrls.length) {
      await tx.productImage.createMany({
        data: newUrls.map((url, i) => ({
          url,
          order: keptImages.length + i,
          productId: id,
        })),
      });
    }

    return tx.product.update({
      where: { id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        price: parsed.data.price,
      },
      include: { images: { orderBy: { order: 'asc' } } },
    });
  });

  return NextResponse.json({ product });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 });
  }

  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: true },
  });
  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  for (const img of product.images) {
    const name = img.url.split('/').pop();
    if (name) {
      await unlink(path.join(PRODUCT_DIR, name)).catch(() => {});
    }
  }

  await prisma.product.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
