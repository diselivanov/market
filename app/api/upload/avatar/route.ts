import { NextResponse } from 'next/server';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { prisma } from '@/app/lib/prisma';
import { getSessionUserId } from '@/app/lib/auth/session';

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const AVATAR_DIR = path.join(process.cwd(), 'uploads', 'avatars');

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Файл не найден' }, { status: 400 });
  }

  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: 'Допустимы JPG, PNG, WEBP' },
      { status: 400 },
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'Файл больше 2 МБ' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.avatar) {
    const oldName = user.avatar.split('/').pop();
    if (oldName) {
      await unlink(path.join(AVATAR_DIR, oldName)).catch(() => {});
    }
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  await mkdir(AVATAR_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(AVATAR_DIR, filename), buffer);

  const url = `/api/uploads/${filename}`;
  await prisma.user.update({
    where: { id: userId },
    data: { avatar: url },
  });

  return NextResponse.json({ url });
}

export async function DELETE() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json(
      { error: 'Пользователь не найден' },
      { status: 404 },
    );
  }

  if (user.avatar) {
    const oldName = user.avatar.split('/').pop();
    if (oldName) {
      await unlink(path.join(AVATAR_DIR, oldName)).catch(() => {});
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: { avatar: null },
  });

  return NextResponse.json({ ok: true });
}
