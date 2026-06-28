import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const operatorPassword = await bcrypt.hash('operator123', 10);
  const customerPassword = await bcrypt.hash('customer123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      role: Role.ADMIN,
    },
  });

  const operator = await prisma.user.upsert({
    where: { email: 'operator@example.com' },
    update: {},
    create: {
      email: 'operator@example.com',
      passwordHash: operatorPassword,
      fullName: 'Operator User',
      role: Role.OPERATOR,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      passwordHash: customerPassword,
      fullName: 'Customer User',
      role: Role.CUSTOMER,
    },
  });

  console.log('Users created:', { admin, operator, customer });

  // Create ingredients
  const ingredients = await Promise.all([
    prisma.ingredient.upsert({
      where: { name: 'Milk' },
      update: {},
      create: { name: 'Milk' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Eggs' },
      update: {},
      create: { name: 'Eggs' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Peanuts' },
      update: {},
      create: { name: 'Peanuts' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Wheat' },
      update: {},
      create: { name: 'Wheat' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Soy' },
      update: {},
      create: { name: 'Soy' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Fish' },
      update: {},
      create: { name: 'Fish' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Shellfish' },
      update: {},
      create: { name: 'Shellfish' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Tree Nuts' },
      update: {},
      create: { name: 'Tree Nuts' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Chicken' },
      update: {},
      create: { name: 'Chicken' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Beef' },
      update: {},
      create: { name: 'Beef' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Pork' },
      update: {},
      create: { name: 'Pork' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Cheese' },
      update: {},
      create: { name: 'Cheese' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Tomato' },
      update: {},
      create: { name: 'Tomato' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Lettuce' },
      update: {},
      create: { name: 'Lettuce' },
    }),
    prisma.ingredient.upsert({
      where: { name: 'Rice' },
      update: {},
      create: { name: 'Rice' },
    }),
  ]);

  console.log('Ingredients created:', ingredients.length);

  // Create dishes
  const grilledChicken = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Grilled Chicken Breast',
      description: 'Tender grilled chicken breast with herbs',
      price: 12.99,
      calories: 450,
      proteins: 45,
      fats: 12,
      carbs: 8,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Chicken')!.id },
        ],
      },
    },
  });

  const beefBurger = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'Classic Beef Burger',
      description: 'Juicy beef burger with cheese and vegetables',
      price: 14.99,
      calories: 680,
      proteins: 35,
      fats: 38,
      carbs: 52,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Beef')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Cheese')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Wheat')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Tomato')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Lettuce')!.id },
        ],
      },
    },
  });

  const caesarSalad = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce with Caesar dressing',
      price: 9.99,
      calories: 320,
      proteins: 18,
      fats: 22,
      carbs: 15,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Lettuce')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Cheese')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Eggs')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Wheat')!.id },
        ],
      },
    },
  });

  const salmonFillet = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      name: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon with lemon butter',
      price: 18.99,
      calories: 520,
      proteins: 48,
      fats: 28,
      carbs: 6,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Fish')!.id },
        ],
      },
    },
  });

  const vegetableStirFry = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000005' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000005',
      name: 'Vegetable Stir Fry',
      description: 'Mixed vegetables with soy sauce and rice',
      price: 11.99,
      calories: 380,
      proteins: 12,
      fats: 14,
      carbs: 52,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Soy')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Rice')!.id },
        ],
      },
    },
  });

  const porkChops = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000006' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000006',
      name: 'Herb Pork Chops',
      description: 'Tender pork chops with herb seasoning',
      price: 13.99,
      calories: 490,
      proteins: 42,
      fats: 26,
      carbs: 12,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Pork')!.id },
        ],
      },
    },
  });

  const shrimpPasta = await prisma.dish.upsert({
    where: { id: '00000000-0000-0000-0000-000000000007' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000007',
      name: 'Shrimp Pasta',
      description: 'Creamy pasta with succulent shrimp',
      price: 16.99,
      calories: 620,
      proteins: 32,
      fats: 24,
      carbs: 68,
      isActive: true,
      ingredients: {
        create: [
          { ingredientId: ingredients.find((i) => i.name === 'Shellfish')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Wheat')!.id },
          { ingredientId: ingredients.find((i) => i.name === 'Milk')!.id },
        ],
      },
    },
  });

  console.log('Dishes created:', 7);

  // Create menus for each weekday
  for (let weekday = 1; weekday <= 7; weekday++) {
    const menu = await prisma.menu.upsert({
      where: { weekday },
      update: {},
      create: { weekday },
    });

    // Assign different dishes to different days
    const dishesForDay = [
      [grilledChicken.id, caesarSalad.id, vegetableStirFry.id],
      [beefBurger.id, salmonFillet.id, caesarSalad.id],
      [porkChops.id, grilledChicken.id, shrimpPasta.id],
      [salmonFillet.id, vegetableStirFry.id, beefBurger.id],
      [shrimpPasta.id, porkChops.id, caesarSalad.id],
      [grilledChicken.id, beefBurger.id, salmonFillet.id],
      [vegetableStirFry.id, caesarSalad.id, porkChops.id],
    ];

    const dishes = dishesForDay[weekday - 1];
    for (let i = 0; i < dishes.length; i++) {
      await prisma.menuDish.upsert({
        where: {
          menuId_dishId: {
            menuId: menu.id,
            dishId: dishes[i],
          },
        },
        update: {},
        create: {
          menuId: menu.id,
          dishId: dishes[i],
          position: i,
        },
      });
    }
  }

  console.log('Menus created for all weekdays');

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
