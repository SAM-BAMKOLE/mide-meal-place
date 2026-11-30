import { PrismaClient, UserRole, OrderStatus, PaymentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@midesmealplace.com" },
    update: {},
    create: {
      email: "admin@midesmealplace.com",
      name: "Mide Admin",
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Created admin user:", admin.email);

  // Create test customer
  const customerPassword = await bcrypt.hash("customer123", 12);
  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      name: "Test Customer",
      passwordHash: customerPassword,
      role: UserRole.CUSTOMER,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Created test customer:", customer.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: "Rice Dishes" },
      update: {},
      create: {
        name: "Rice Dishes",
        description: "Delicious Nigerian rice dishes",
        displayOrder: 1,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { name: "Soups & Stews" },
      update: {},
      create: {
        name: "Soups & Stews",
        description: "Traditional Nigerian soups and stews",
        displayOrder: 2,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { name: "Swallows" },
      update: {},
      create: {
        name: "Swallows",
        description: "Classic Nigerian swallow dishes",
        displayOrder: 3,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { name: "Proteins" },
      update: {},
      create: {
        name: "Proteins",
        description: "Meat, fish, and protein sides",
        displayOrder: 4,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { name: "Drinks" },
      update: {},
      create: {
        name: "Drinks",
        description: "Refreshing beverages",
        displayOrder: 5,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { name: "Sides & Extras" },
      update: {},
      create: {
        name: "Sides & Extras",
        description: "Additional sides and extras",
        displayOrder: 6,
        isActive: true,
      },
    }),
  ]);
  console.log("✅ Created categories:", categories.map(c => c.name).join(", "));

  const [riceCategory, soupCategory, swallowCategory, proteinCategory, drinkCategory, sidesCategory] = categories;

  // Create menu items
  const menuItems = await Promise.all([
    // Rice Dishes
    prisma.menuItem.upsert({
      where: { id: "jollof-rice" },
      update: {},
      create: {
        id: "jollof-rice",
        name: "Jollof Rice",
        description: "Classic Nigerian party jollof rice with rich tomato stew",
        price: 2500,
        categoryId: riceCategory.id,
        isAvailable: true,
        displayOrder: 1,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "fried-rice" },
      update: {},
      create: {
        id: "fried-rice",
        name: "Fried Rice",
        description: "Colorful fried rice with mixed vegetables and liver",
        price: 2500,
        categoryId: riceCategory.id,
        isAvailable: true,
        displayOrder: 2,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "coconut-rice" },
      update: {},
      create: {
        id: "coconut-rice",
        name: "Coconut Rice",
        description: "Fragrant coconut-infused rice with shrimps",
        price: 3000,
        categoryId: riceCategory.id,
        isAvailable: true,
        displayOrder: 3,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "white-rice-stew" },
      update: {},
      create: {
        id: "white-rice-stew",
        name: "White Rice & Stew",
        description: "Plain white rice with rich tomato and pepper stew",
        price: 2000,
        categoryId: riceCategory.id,
        isAvailable: true,
        displayOrder: 4,
      },
    }),

    // Soups & Stews
    prisma.menuItem.upsert({
      where: { id: "egusi-soup" },
      update: {},
      create: {
        id: "egusi-soup",
        name: "Egusi Soup",
        description: "Melon seed soup with assorted meat and vegetables",
        price: 3500,
        categoryId: soupCategory.id,
        isAvailable: true,
        displayOrder: 1,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "ogbono-soup" },
      update: {},
      create: {
        id: "ogbono-soup",
        name: "Ogbono Soup",
        description: "Draw soup made from African bush mango seeds",
        price: 3500,
        categoryId: soupCategory.id,
        isAvailable: true,
        displayOrder: 2,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "ewedu-soup" },
      update: {},
      create: {
        id: "ewedu-soup",
        name: "Ewedu Soup",
        description: "Yoruba jute leaf soup with locust beans",
        price: 3000,
        categoryId: soupCategory.id,
        isAvailable: true,
        displayOrder: 3,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "afang-soup" },
      update: {},
      create: {
        id: "afang-soup",
        name: "Afang Soup",
        description: "Efik/Ibibio vegetable soup with waterleaf and okazi",
        price: 4000,
        categoryId: soupCategory.id,
        isAvailable: true,
        displayOrder: 4,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "pepper-soup" },
      update: {},
      create: {
        id: "pepper-soup",
        name: "Chicken Pepper Soup",
        description: "Spicy aromatic broth with tender chicken pieces",
        price: 3500,
        categoryId: soupCategory.id,
        isAvailable: true,
        displayOrder: 5,
      },
    }),

    // Swallows
    prisma.menuItem.upsert({
      where: { id: "pounded-yam" },
      update: {},
      create: {
        id: "pounded-yam",
        name: "Pounded Yam",
        description: "Smooth pounded yam, perfect with any soup",
        price: 1500,
        categoryId: swallowCategory.id,
        isAvailable: true,
        displayOrder: 1,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "amala" },
      update: {},
      create: {
        id: "amala",
        name: "Amala (Yam Flour)",
        description: "Traditional yam flour swallow, dark and smooth",
        price: 1200,
        categoryId: swallowCategory.id,
        isAvailable: true,
        displayOrder: 2,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "eba" },
      update: {},
      create: {
        id: "eba",
        name: "Eba (Garri)",
        description: "Cassava flour swallow, a Nigerian staple",
        price: 1000,
        categoryId: swallowCategory.id,
        isAvailable: true,
        displayOrder: 3,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "semovita" },
      update: {},
      create: {
        id: "semovita",
        name: "Semovita",
        description: "Wheat-based swallow, light and fluffy",
        price: 1200,
        categoryId: swallowCategory.id,
        isAvailable: true,
        displayOrder: 4,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "wheat" },
      update: {},
      create: {
        id: "wheat",
        name: "Wheat Meal",
        description: "Whole wheat swallow, healthy alternative",
        price: 1300,
        categoryId: swallowCategory.id,
        isAvailable: true,
        displayOrder: 5,
      },
    }),

    // Proteins
    prisma.menuItem.upsert({
      where: { id: "grilled-chicken" },
      update: {},
      create: {
        id: "grilled-chicken",
        name: "Grilled Chicken",
        description: "Succulent grilled chicken with Nigerian spices",
        price: 2500,
        categoryId: proteinCategory.id,
        isAvailable: true,
        displayOrder: 1,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "fried-chicken" },
      update: {},
      create: {
        id: "fried-chicken",
        name: "Fried Chicken",
        description: "Crispy golden fried chicken pieces",
        price: 2500,
        categoryId: proteinCategory.id,
        isAvailable: true,
        displayOrder: 2,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "assorted-meat" },
      update: {},
      create: {
        id: "assorted-meat",
        name: "Assorted Meat",
        description: "Mixed beef, tripe, kidney, and liver",
        price: 3000,
        categoryId: proteinCategory.id,
        isAvailable: true,
        displayOrder: 3,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "goat-meat" },
      update: {},
      create: {
        id: "goat-meat",
        name: "Goat Meat (Asun)",
        description: "Spicy smoked goat meat, a party favorite",
        price: 3500,
        categoryId: proteinCategory.id,
        isAvailable: true,
        displayOrder: 4,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "fried-fish" },
      update: {},
      create: {
        id: "fried-fish",
        name: "Fried Fish",
        description: "Whole tilapia or catfish, deep fried to perfection",
        price: 2800,
        categoryId: proteinCategory.id,
        isAvailable: true,
        displayOrder: 5,
      },
    }),

    // Drinks
    prisma.menuItem.upsert({
      where: { id: "coke" },
      update: {},
      create: {
        id: "coke",
        name: "Coca Cola (50cl)",
        description: "Chilled Coca Cola bottle",
        price: 500,
        categoryId: drinkCategory.id,
        isAvailable: true,
        displayOrder: 1,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "fanta" },
      update: {},
      create: {
        id: "fanta",
        name: "Fanta Orange (50cl)",
        description: "Chilled Fanta Orange bottle",
        price: 500,
        categoryId: drinkCategory.id,
        isAvailable: true,
        displayOrder: 2,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "sprite" },
      update: {},
      create: {
        id: "sprite",
        name: "Sprite (50cl)",
        description: "Chilled Sprite bottle",
        price: 500,
        categoryId: drinkCategory.id,
        isAvailable: true,
        displayOrder: 3,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "water" },
      update: {},
      create: {
        id: "water",
        name: "Bottled Water (75cl)",
        description: "Pure spring water",
        price: 300,
        categoryId: drinkCategory.id,
        isAvailable: true,
        displayOrder: 4,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "malt" },
      update: {},
      create: {
        id: "malt",
        name: "Maltina (33cl)",
        description: "Rich malt drink",
        price: 500,
        categoryId: drinkCategory.id,
        isAvailable: true,
        displayOrder: 5,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "zobo" },
      update: {},
      create: {
        id: "zobo",
        name: "Zobo Drink",
        description: "Traditional hibiscus drink, homemade",
        price: 800,
        categoryId: drinkCategory.id,
        isAvailable: true,
        displayOrder: 6,
      },
    }),

    // Sides & Extras
    prisma.menuItem.upsert({
      where: { id: "plantain" },
      update: {},
      create: {
        id: "plantain",
        name: "Fried Plantain (Dodo)",
        description: "Sweet ripe plantain, deep fried",
        price: 800,
        categoryId: sidesCategory.id,
        isAvailable: true,
        displayOrder: 1,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "salad" },
      update: {},
      create: {
        id: "salad",
        name: "Coleslaw Salad",
        description: "Fresh cabbage, carrot, and mayo salad",
        price: 700,
        categoryId: sidesCategory.id,
        isAvailable: true,
        displayOrder: 2,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "moi-moi" },
      update: {},
      create: {
        id: "moi-moi",
        name: "Moi Moi",
        description: "Steamed bean pudding with fish and egg",
        price: 1000,
        categoryId: sidesCategory.id,
        isAvailable: true,
        displayOrder: 3,
      },
    }),
    prisma.menuItem.upsert({
      where: { id: "akara" },
      update: {},
      create: {
        id: "akara",
        name: "Akara (Bean Cakes)",
        description: "Deep fried bean cakes, crispy outside soft inside",
        price: 800,
        categoryId: sidesCategory.id,
        isAvailable: true,
        displayOrder: 4,
      },
    }),
  ]);
  console.log("✅ Created menu items:", menuItems.length);

  // Create a sample order for testing
  const sampleOrder = await prisma.order.create({
    data: {
      userId: customer.id,
      customerName: "Test Customer",
      customerEmail: "customer@example.com",
      customerPhone: "08012345678",
      customerAddress: "123 Lagos Street, Victoria Island, Lagos",
      status: OrderStatus.COMPLETED,
      paymentRef: "MNFY_TEST_123456",
      paymentStatus: PaymentStatus.SUCCESS,
      totalAmount: 6800,
      notes: "Extra spicy please",
      orderItems: {
        create: [
          {
            menuItemId: menuItems.find(m => m.id === "jollof-rice")!.id,
            quantity: 1,
            priceAtOrder: 2500,
          },
          {
            menuItemId: menuItems.find(m => m.id === "fried-chicken")!.id,
            quantity: 1,
            priceAtOrder: 2500,
          },
          {
            menuItemId: menuItems.find(m => m.id === "plantain")!.id,
            quantity: 1,
            priceAtOrder: 800,
          },
          {
            menuItemId: menuItems.find(m => m.id === "coke")!.id,
            quantity: 1,
            priceAtOrder: 500,
          },
        ],
      },
    },
    include: { orderItems: true },
  });
  console.log("✅ Created sample order:", sampleOrder.id);

  console.log("\n🎉 Seeding completed successfully!");
  console.log("\n📋 Test Credentials:");
  console.log("  Admin: admin@midesmealplace.com / admin123");
  console.log("  Customer: customer@example.com / customer123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });