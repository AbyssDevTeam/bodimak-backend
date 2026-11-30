import { PrismaClient, Role, ConversationCategory } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding BODIMAK database with realistic mock data matching the Flutter app...');

  // Clean existing data
  await prisma.message.deleteMany();
  await prisma.conversationParticipant.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.property.deleteMany();
  await prisma.mealService.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Create Users
  const student = await prisma.user.create({
    data: {
      id: 'usr_student_kavindu',
      name: 'Kavindu Perera',
      email: 'kavindu.p@gmail.com',
      passwordHash,
      role: Role.STUDENT,
      phone: '+94771234567',
      whatsapp: '+94771234567',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      isVerified: true,
    },
  });

  const landlordPerera = await prisma.user.create({
    data: {
      id: 'usr_landlord_perera',
      name: 'Mrs. Perera',
      email: 'landlord.perera@gmail.com',
      passwordHash,
      role: Role.LANDLORD,
      phone: '+94771234567',
      whatsapp: '+94771234567',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
      isVerified: true,
    },
  });

  const landlordFernando = await prisma.user.create({
    data: {
      id: 'usr_landlord_fernando',
      name: 'Mr. Fernando',
      email: 'landlord.fernando@gmail.com',
      passwordHash,
      role: Role.LANDLORD,
      phone: '+94779876543',
      whatsapp: '+94779876543',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      isVerified: true,
    },
  });

  const foodProviderSunitha = await prisma.user.create({
    data: {
      id: 'usr_food_sunitha',
      name: 'Aunty Sunitha',
      email: 'sunitha.catering@gmail.com',
      passwordHash,
      role: Role.FOOD_PROVIDER,
      phone: '+94719876543',
      whatsapp: '+94771234567',
      avatarUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=200&auto=format&fit=crop&q=80',
      isVerified: true,
    },
  });

  // 2. Create Meal Service
  const mealServiceSunitha = await prisma.mealService.create({
    data: {
      id: 'meal_service_1',
      businessName: "Aunty Sunitha's Homemade Catering",
      providerType: 'Homemade / Individual',
      serviceableAreas: ['SLIIT Campus Area', 'Malabe Boys Boarding 01', 'Kandy Road'],
      address: 'No. 45, Kandy Road, Malabe',
      phone: '+94719876543',
      whatsapp: '+94771234567',
      notes: 'Delivers Breakfast, Lunch & Dinner directly to boarding rooms. Clean and healthy homemade meals.',
      isBreakfastAvailable: true,
      isLunchAvailable: true,
      isDinnerAvailable: true,
      deliveryOption: 'Delivery to Room',
      chickenEnabled: true,
      chickenPrice: 450,
      eggEnabled: true,
      eggPrice: 350,
      vegEnabled: true,
      vegPrice: 300,
      fishEnabled: true,
      fishPrice: 400,
      priceStartingText: 'From LKR 350',
      menuSummaryText: 'Chicken, Fish, Veg Meals',
      flyerUrls: [
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80',
      ],
      providerId: foodProviderSunitha.id,
    },
  });

  // 3. Create Properties
  const sapnaBodima = await prisma.property.create({
    data: {
      id: 'place_1',
      title: 'Sapna Bodima - Malabe',
      propertyType: 'Single Room',
      occupancyType: 'Single Person',
      bathroomsCount: 1,
      singleBedroomCount: 1,
      sharedRoomsCount: 0,
      district: 'Colombo',
      address: '245/3, New Kandy Road, Malabe',
      latitude: 6.9147,
      longitude: 79.9733,
      areaName: 'Malabe SLIIT Area Map',
      distanceToCampus: '450m',
      distanceToLandmarkText: 'Distance to SLIIT: 450m (5 min walk)',
      landmarks: ['SLIIT Main Gate - 450m (5 min walk)', 'Malabe Junction - 1.2km', 'Bus Halt - 100m'],
      tags: ['Boys Only', 'AC Available', 'Wi-Fi Included', 'Attached Bathroom', 'Separate Entrance'],
      monthlyRent: 12000,
      monthlyRentText: 'LKR 12,000',
      depositDurationText: 'Deposit: 2 Months',
      depositUpfront: 24000,
      depositUpfrontText: 'LKR 24,000 upfront',
      keyMoney: 24000,
      phone: '+94771234567',
      whatsapp: '+94771234567',
      rules: [
        'Strictly no outsiders after 10 PM',
        'Quiet hours from 10:00 PM to 6:00 AM',
        'No smoking inside the premises',
      ],
      aboutDescription:
        'Fully furnished room with study table, fan, and attached bath. Quiet environment for studying. Gate closes at 10:00 PM. High speed Wi-Fi included.',
      imageUrls: [
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1000&auto=format&fit=crop&q=80',
      ],
      rating: 4.8,
      reviewsCount: 24,
      isPopular: true,
      styleVariant: 1,
      landlordId: landlordPerera.id,
      mealServiceId: mealServiceSunitha.id,
    },
  });

  const emeraldHeights = await prisma.property.create({
    data: {
      id: 'place_2',
      title: 'Emerald Heights - Malabe',
      propertyType: 'Shared Room',
      occupancyType: 'Shared - Multiple',
      bathroomsCount: 2,
      singleBedroomCount: 0,
      sharedRoomsCount: 2,
      district: 'Colombo',
      address: '78, Chandrika Kumaratunga Mawatha, Malabe',
      latitude: 6.9155,
      longitude: 79.9740,
      areaName: 'Malabe SLIIT Campus Area',
      distanceToCampus: '300m',
      distanceToLandmarkText: 'Distance to SLIIT: 300m (3 min walk)',
      landmarks: ['SLIIT Campus - 300m (3 min walk)', 'Kothalawala Highway Exit - 2km'],
      tags: ['Girls Only', 'Wi-Fi Included', 'Study Table', 'Attached Bathroom', 'Balcony'],
      monthlyRent: 7500,
      monthlyRentText: 'Rs. 7,500 / month',
      depositDurationText: 'Deposit: 1 Month',
      depositUpfront: 7500,
      depositUpfrontText: 'LKR 7,500 upfront',
      keyMoney: 7500,
      phone: '+94779876543',
      whatsapp: '+94779876543',
      rules: [
        'Gate closes at 10:30 PM',
        'No loud music during exam seasons',
        'Female visitors allowed only until 7 PM',
      ],
      aboutDescription:
        'Spacious modern room with private balcony, study area, and high-speed fiber internet. Ideal environment for female university students.',
      imageUrls: [
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&auto=format&fit=crop&q=80',
      ],
      rating: 4.6,
      reviewsCount: 18,
      isPopular: true,
      styleVariant: 2,
      landlordId: landlordFernando.id,
    },
  });

  const royalViewVilla = await prisma.property.create({
    data: {
      id: 'place_3',
      title: 'Royal View Villa',
      propertyType: 'Annex',
      occupancyType: 'Single Person',
      bathroomsCount: 1,
      singleBedroomCount: 1,
      sharedRoomsCount: 0,
      district: 'Colombo',
      address: '12/A, Temple Road, Malabe',
      latitude: 6.9080,
      longitude: 79.9650,
      areaName: 'Malabe Junction Area',
      distanceToCampus: '600m',
      distanceToLandmarkText: 'Distance to Malabe Junction: 600m',
      landmarks: ['Malabe Junction - 600m', 'Supermarket - 400m', 'SLIIT - 1.5km'],
      tags: ['Boys Only', 'AC Available', 'Meals Included', 'Parking Available'],
      monthlyRent: 12000,
      monthlyRentText: 'Rs. 12,000 / month',
      depositDurationText: 'Deposit: 2 Months',
      depositUpfront: 24000,
      depositUpfrontText: 'LKR 24,000 upfront',
      keyMoney: 24000,
      phone: '+94771234567',
      whatsapp: '+94771234567',
      rules: ['No smoking', 'Gate closes at 10 PM'],
      aboutDescription:
        'Peaceful villa annex with private entrance, parking space, and calm surroundings.',
      imageUrls: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1000&auto=format&fit=crop&q=80',
      ],
      rating: 4.9,
      reviewsCount: 35,
      isPopular: true,
      styleVariant: 1,
      landlordId: landlordPerera.id,
    },
  });

  // 4. Create Reviews
  await prisma.review.create({
    data: {
      id: 'review_1',
      rating: 5.0,
      reviewText: '"Great place for SLIIT students! Very close to campus and Aunty\'s food delivery is really good."',
      realPhotoUrls: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&auto=format&fit=crop&q=80',
      ],
      propertyId: sapnaBodima.id,
      studentId: student.id,
    },
  });

  await prisma.review.create({
    data: {
      id: 'review_2',
      rating: 4.9,
      reviewText: '"Very clean place and safe environment for female students. Fast WiFi is a huge plus!"',
      realPhotoUrls: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
      ],
      propertyId: emeraldHeights.id,
      studentId: student.id,
    },
  });

  // 5. Create Conversations & Messages
  // Conv 1: Sapna Bodima Owner <-> Kavindu
  const conv1 = await prisma.conversation.create({
    data: {
      id: 'conv_1',
      category: ConversationCategory.BOARDING,
      propertyId: sapnaBodima.id,
      lastMessage: 'Yes, the AC room is available for viewing to...',
      lastMessageAt: new Date(),
    },
  });
  await prisma.conversationParticipant.createMany({
    data: [
      { conversationId: conv1.id, userId: student.id, unreadCount: 2 },
      { conversationId: conv1.id, userId: landlordPerera.id, unreadCount: 0 },
    ],
  });
  await prisma.message.create({
    data: {
      conversationId: conv1.id,
      senderId: student.id,
      text: 'Hello Mrs. Perera, is the single AC room still available for this semester?',
      isRead: true,
      createdAt: new Date(Date.now() - 3600000 * 2),
    },
  });
  await prisma.message.create({
    data: {
      conversationId: conv1.id,
      senderId: landlordPerera.id,
      text: 'Yes, the AC room is available for viewing today between 3 PM and 6 PM.',
      isRead: false,
      createdAt: new Date(Date.now() - 3600000 * 1),
    },
  });

  // Conv 2: Sunitha's Catering <-> Kavindu
  const conv2 = await prisma.conversation.create({
    data: {
      id: 'conv_2',
      category: ConversationCategory.FOOD_SERVICE,
      mealServiceId: mealServiceSunitha.id,
      lastMessage: "Today's lunch menu: Rice & Fish curry.",
      lastMessageAt: new Date(Date.now() - 86400000),
    },
  });
  await prisma.conversationParticipant.createMany({
    data: [
      { conversationId: conv2.id, userId: student.id, unreadCount: 0 },
      { conversationId: conv2.id, userId: foodProviderSunitha.id, unreadCount: 0 },
    ],
  });
  await prisma.message.create({
    data: {
      conversationId: conv2.id,
      senderId: foodProviderSunitha.id,
      text: "Today's lunch menu: Rice & Fish curry with dhal, pol sambol, and gotukola mallum.",
      isRead: true,
      createdAt: new Date(Date.now() - 86400000),
    },
  });

  // Conv 3: Lotus Boarding Malabe (Landlord Fernando) <-> Kavindu
  const conv3 = await prisma.conversation.create({
    data: {
      id: 'conv_3',
      category: ConversationCategory.BOARDING,
      propertyId: emeraldHeights.id,
      lastMessage: 'Deposit is Rs. 15,000.',
      lastMessageAt: new Date(Date.now() - 86400000 * 3),
    },
  });
  await prisma.conversationParticipant.createMany({
    data: [
      { conversationId: conv3.id, userId: student.id, unreadCount: 0 },
      { conversationId: conv3.id, userId: landlordFernando.id, unreadCount: 0 },
    ],
  });
  await prisma.message.create({
    data: {
      conversationId: conv3.id,
      senderId: landlordFernando.id,
      text: 'Deposit is Rs. 15,000. It covers 2 months refundable security deposit.',
      isRead: true,
      createdAt: new Date(Date.now() - 86400000 * 3),
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

