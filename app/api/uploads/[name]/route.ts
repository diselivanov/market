import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const type = TYPES[ext];

  if (!type) {
    return new NextResponse(null, { status: 404 });
  }

  const dirs = [
    path.join(process.cwd(), 'uploads', 'avatars'),
    path.join(process.cwd(), 'uploads', 'products'),
  ];

  for (const dir of dirs) {
    try {
      const file = await readFile(path.join(dir, name));
      return new NextResponse(file, {
        headers: { 'Content-Type': type },
      });
    } catch {}
  }

  return new NextResponse(null, { status: 404 });
}
