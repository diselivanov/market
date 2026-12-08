import { prisma } from '../prisma';
import { getSessionUserId } from './session';

export async function getCurrentUser() {
  const id = await getSessionUserId();
  if (!id) return null;
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, avatar: true, role: true },
  });
}
