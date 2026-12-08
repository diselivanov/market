import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    name: 'Посуда',
    items: [
      'Кружка',
      'Стакан',
      'Тарелка',
      'Салатник',
      'Чайник',
      'Кувшин',
      'Термос',
    ],
  },
  {
    name: 'Текстиль',
    items: ['Подушка', 'Плед', 'Одеяло', 'Полотенце', 'Коврик'],
  },
  { name: 'Освещение', items: ['Лампа', 'Ночник', 'Торшер', 'Светильник'] },
  {
    name: 'Декор',
    items: ['Постер', 'Картина', 'Свеча', 'Подсвечник', 'Часы', 'Ваза'],
  },
  {
    name: 'Канцелярия',
    items: ['Блокнот', 'Ежедневник', 'Ручка', 'Карандаш', 'Пенал'],
  },
  {
    name: 'Аксессуары',
    items: ['Рюкзак', 'Сумка', 'Кошелёк', 'Зонт', 'Шарф', 'Шапка'],
  },
  {
    name: 'Электроника',
    items: ['Наушники', 'Колонка', 'Чехол', 'Кабель', 'Powerbank'],
  },
];

const MATERIALS = [
  'керамика',
  'стекло',
  'дерево',
  'металл',
  'хлопок',
  'лён',
  'силикон',
  'экокожа',
];
const COLORS = [
  'белый',
  'чёрный',
  'серый',
  'бежевый',
  'синий',
  'зелёный',
  'красный',
  'жёлтый',
];
const SIZES = ['S', 'M', 'L', 'XL'];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildTitle(category: string, item: string) {
  const color = pick(COLORS);
  const size = pick(SIZES);
  return `${item} ${color} ${size} — ${category}`;
}

function buildDescription(item: string, category: string) {
  const material = pick(MATERIALS);
  const parts = [
    `${item} из категории «${category}».`,
    `Материал: ${material}.`,
    `Подходит для повседневного использования.`,
  ];
  return parts.join(' ');
}

function randomImageUrl(seed: string, index: number) {
  return `https://picsum.photos/seed/${seed}-${index}/600/600`;
}

function shortSeed() {
  return Math.random().toString(36).slice(2, 8);
}

async function main() {
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (!admin) {
    console.error('Админ не найден.');
    process.exit(1);
  }

  const used = new Set<string>();
  const data: {
    title: string;
    description: string;
    price: number;
    authorId: string;
    images: { create: { url: string; order: number }[] };
  }[] = [];

  while (data.length < 200) {
    const cat = pick(CATEGORIES);
    const item = pick(cat.items);
    const title = buildTitle(cat.name, item);

    if (used.has(title)) continue;
    used.add(title);

    const imagesCount = randInt(2, 5);
    const seed = shortSeed();
    const images = Array.from({ length: imagesCount }, (_, i) => ({
      url: randomImageUrl(seed, i),
      order: i,
    }));

    data.push({
      title,
      description: buildDescription(item, cat.name),
      price: randInt(299, 9990),
      authorId: admin.id,
      images: { create: images },
    });
  }

  for (const item of data) {
    await prisma.product.create({ data: item });
  }

  console.log('Готово. Добавлено 200 товаров.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
