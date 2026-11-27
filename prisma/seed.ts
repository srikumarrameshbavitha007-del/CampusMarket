import 'dotenv/config';
import { PrismaClient, Role, Category, Condition, ListingStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordPlain = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  const studentPasswordPlain = process.env.SEED_STUDENT_PASSWORD || 'student123';

  const adminPassword = await bcrypt.hash(adminPasswordPlain, 10);
  const studentPassword = await bcrypt.hash(studentPasswordPlain, 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@campus.edu' },
    update: {},
    create: {
      name: 'Campus Admin',
      email: 'admin@campus.edu',
      password: adminPassword,
      phone: '9876543210',
      role: Role.ADMIN,
    },
  });

  const aarav = await prisma.user.upsert({
    where: { email: 'aarav.sharma@campus.edu' },
    update: {},
    create: {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@campus.edu',
      password: studentPassword,
      phone: '9845012345',
      role: Role.STUDENT,
    },
  });

  const priya = await prisma.user.upsert({
    where: { email: 'priya.nair@campus.edu' },
    update: {},
    create: {
      name: 'Priya Nair',
      email: 'priya.nair@campus.edu',
      password: studentPassword,
      phone: '9731098765',
      role: Role.STUDENT,
    },
  });

  const existingListings = await prisma.listing.count();
  if (existingListings === 0) {
    await prisma.listing.createMany({
      data: [
        {
          title: 'Computer Science & Data Structures Textbook (Hardcover)',
          description:
            'Used for 3rd semester DSA course. Clean pages with zero highlighting or torn corners. Ideal for B.Tech CSE and AI & DS students.',
          price: 480,
          category: Category.BOOKS,
          condition: Condition.LIKE_NEW,
          imageUrl: '/src/assets/images/listing_algorithms_book_1795712005492.jpg',
          status: ListingStatus.AVAILABLE,
          isUrgent: false,
          views: 24,
          sellerId: aarav.id,
        },
        {
          title: 'Engineering Mathematics & Linear Algebra Reference Set',
          description:
            'B.Tech Sem 1–3 reference textbook with solved question papers. Priced low for quick hostel handover before semester break.',
          price: 220,
          category: Category.BOOKS,
          condition: Condition.GOOD,
          imageUrl: '/src/assets/images/listing_algorithms_book_1795712005492.jpg',
          status: ListingStatus.AVAILABLE,
          isUrgent: true,
          views: 15,
          sellerId: priya.id,
        },
        {
          title: 'Casio fx-991EX ClassWiz Scientific Calculator',
          description:
            'Original non-programmable engineering calculator allowed in university semester exams. Comes with slide-on hard protective case and working solar battery.',
          price: 850,
          category: Category.CALCULATORS,
          condition: Condition.GOOD,
          imageUrl: '/src/assets/images/listing_scientific_calculator_1795712005244.jpg',
          status: ListingStatus.AVAILABLE,
          isUrgent: false,
          views: 31,
          sellerId: priya.id,
        },
        {
          title: 'Casio fx-82MS 2nd Edition Exam Calculator',
          description:
            'Lightweight scientific calculator in great working condition. Perfect budget option for first-year engineering labs and quizzes.',
          price: 420,
          category: Category.CALCULATORS,
          condition: Condition.LIKE_NEW,
          imageUrl: '/src/assets/images/listing_scientific_calculator_1795712005244.jpg',
          status: ListingStatus.AVAILABLE,
          isUrgent: true,
          views: 12,
          sellerId: aarav.id,
        },
        {
          title: 'Arduino Uno & Breadboard Electronics Lab Kit',
          description:
            'Complete microcontroller starter kit with organizer box, 830-point breadboard, resistors, LEDs, potentiometers, and jumper cables. Used once for IoT mini-project.',
          price: 1150,
          category: Category.ELECTRONICS,
          condition: Condition.LIKE_NEW,
          imageUrl: '/src/assets/images/listing_electronics_lab_kit_1795712006763.jpg',
          status: ListingStatus.AVAILABLE,
          isUrgent: false,
          views: 19,
          sellerId: aarav.id,
        },
        {
          title: 'Matte Metal Articulated Hostel Study Lamp',
          description:
            'Sturdy swing-arm desk lamp with warm LED bulb included. Great for late-night exam prep without disturbing roommates.',
          price: 600,
          category: Category.FURNITURE,
          condition: Condition.GOOD,
          imageUrl: '/src/assets/images/listing_study_lamp_1795712006425.jpg',
          status: ListingStatus.AVAILABLE,
          isUrgent: false,
          views: 14,
          sellerId: priya.id,
        },
        {
          title: 'Cotton Chemistry Lab Coat (Size M) + Safety Goggles',
          description:
            'Freshly laundered 100% cotton white lab coat with clear anti-fog safety goggles required for 1st-year Engineering Chemistry lab.',
          price: 320,
          category: Category.LAB_EQUIPMENT,
          condition: Condition.NEW,
          imageUrl: '/src/assets/images/listing_lab_coat_goggles_1795712007076.jpg',
          status: ListingStatus.SOLD,
          isUrgent: false,
          views: 18,
          sellerId: aarav.id,
        },
      ],
    });
  }

  const allListings = await prisma.listing.findMany({
    where: { status: ListingStatus.AVAILABLE },
    orderBy: { id: 'asc' },
    take: 3,
  });

  if (allListings.length >= 2) {
    await prisma.wishlist.upsert({
      where: {
        userId_listingId: {
          userId: priya.id,
          listingId: allListings[0].id,
        },
      },
      update: {},
      create: {
        userId: priya.id,
        listingId: allListings[0].id,
      },
    });
    await prisma.wishlist.upsert({
      where: {
        userId_listingId: {
          userId: aarav.id,
          listingId: allListings[1].id,
        },
      },
      update: {},
      create: {
        userId: aarav.id,
        listingId: allListings[1].id,
      },
    });
  }

  console.log(`Seed complete: admin(${admin.email}), students(${aarav.email}, ${priya.email})`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
