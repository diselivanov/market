import { prisma } from './prisma';

export async function getCart(userId: string) {
  return prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        include: { images: { orderBy: { order: 'asc' }, take: 1 } },
      },
    },
  });
}

export async function getCartCount(userId: string) {
  const res = await prisma.cartItem.aggregate({
    where: { userId },
    _sum: { quantity: true },
  });
  return res._sum.quantity ?? 0;
}
