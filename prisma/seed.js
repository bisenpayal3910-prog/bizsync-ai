const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.user.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.campaign.deleteMany({});

  // Hash passwords
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('password123', salt);

  // 1. Create Users
  const owner = await prisma.user.create({
    data: {
      email: 'owner@bizsync.com',
      name: 'Sarah Jenkins',
      password: passwordHash,
      role: 'OWNER',
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: 'manager@bizsync.com',
      name: 'Alex Rivera',
      password: passwordHash,
      role: 'MANAGER',
    },
  });

  const staff = await prisma.user.create({
    data: {
      email: 'staff@bizsync.com',
      name: 'Emma Chen',
      password: passwordHash,
      role: 'STAFF',
    },
  });

  console.log('Created Users:', { owner: owner.email, manager: manager.email, staff: staff.email });

  // 2. Create Reviews
  const reviewsData = [
    {
      customerName: 'John Doe',
      rating: 5,
      content: 'Excellent service! They repaired my car transmission in record time. Professional staff and fair pricing.',
      sentiment: 'POSITIVE',
      status: 'REPLIED',
      replyContent: 'Thank you John! We appreciate your business and are glad we could get you back on the road quickly.',
      repliedBy: 'Sarah Jenkins',
      repliedAt: new Date(),
    },
    {
      customerName: 'Alice Smith',
      rating: 4,
      content: 'Very clean clinic and friendly dentists. The wait time was a bit longer than expected (around 20 minutes), but the treatment was top-notch.',
      sentiment: 'POSITIVE',
      status: 'PENDING',
    },
    {
      customerName: 'Robert Johnson',
      rating: 2,
      content: 'Called them for an emergency pipe leak. They arrived 2 hours late and charged me extra for weekend service without telling me beforehand.',
      sentiment: 'NEGATIVE',
      status: 'PENDING',
    },
    {
      customerName: 'Mary Davis',
      rating: 5,
      content: 'The landscaping team did a phenomenal job with my backyard garden. It looks like a resort now! Highly recommended!',
      sentiment: 'POSITIVE',
      status: 'REPLIED',
      replyContent: 'We are thrilled you love the design, Mary! It was a pleasure working on your backyard project.',
      repliedBy: 'Alex Rivera',
      repliedAt: new Date(),
    },
    {
      customerName: 'James Wilson',
      rating: 3,
      content: 'Average experience. The staff was polite but the service itself took much longer than initially quoted. Might try elsewhere next time.',
      sentiment: 'NEUTRAL',
      status: 'PENDING',
    },
  ];

  for (const review of reviewsData) {
    await prisma.review.create({ data: review });
  }
  console.log(`Created ${reviewsData.length} reviews.`);

  // 3. Create Appointments
  const baseDate = new Date();
  baseDate.setHours(9, 0, 0, 0); // Start at 9 AM today

  const appointmentsData = [
    {
      customerName: 'Eleanor Vance',
      customerEmail: 'eleanor@example.com',
      serviceType: 'Comprehensive Dental Cleaning',
      dateTime: new Date(baseDate.getTime() + 1 * 60 * 60 * 1000), // today 10 AM
      status: 'CONFIRMED',
      assignedStaff: 'Emma Chen',
      notes: 'Patient requested scaling and polishing. Sensitive to cold water.',
    },
    {
      customerName: 'Marcus Aurelius',
      customerEmail: 'marcus@example.com',
      serviceType: 'Engine Oil Change & Filter Replacement',
      dateTime: new Date(baseDate.getTime() + 3 * 60 * 60 * 1000), // today 12 PM
      status: 'CONFIRMED',
      assignedStaff: 'Alex Rivera',
      notes: 'Synthetic oil 5W-30. Please check tire pressure as well.',
    },
    {
      customerName: 'Diana Prince',
      customerEmail: 'diana@example.com',
      serviceType: 'Backyard Lawn Trimming & Weed Control',
      dateTime: new Date(baseDate.getTime() + 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000), // tomorrow 2 PM
      status: 'CONFIRMED',
      assignedStaff: 'Emma Chen',
      notes: 'Gate code is 4321. Dog will be kept inside.',
    },
    {
      customerName: 'Bruce Wayne',
      customerEmail: 'bruce@example.com',
      serviceType: 'Brake Pad Replacement & Inspection',
      dateTime: new Date(baseDate.getTime() + 24 * 60 * 60 * 1000 * 2 + 2 * 60 * 60 * 1000), // in 2 days, 11 AM
      status: 'RESCHEDULED',
      assignedStaff: 'Alex Rivera',
      notes: 'Rescheduled from yesterday. Claims front brakes squeak.',
    },
    {
      customerName: 'Clark Kent',
      customerEmail: 'clark@example.com',
      serviceType: 'Root Canal Treatment Consultation',
      dateTime: new Date(baseDate.getTime() + 24 * 60 * 60 * 1000 * 3), // in 3 days, 9 AM
      status: 'CANCELLED',
      assignedStaff: 'Emma Chen',
      notes: 'Cancelled due to travel schedule change.',
    },
  ];

  for (const appt of appointmentsData) {
    await prisma.appointment.create({ data: appt });
  }
  console.log(`Created ${appointmentsData.length} appointments.`);

  // 4. Create Campaigns
  const campaignsData = [
    {
      title: 'Summer Referral Bonus Drive',
      goal: 'Encourage existing customers to refer friends for dental cleanings.',
      platform: 'EMAIL',
      audience: 'Active Customers (Last 6 Months)',
      status: 'ACTIVE',
      generatedCopy: `Subject: Get $50 Off Your Next Visit - Share the Smile! \n\nDear Valued Customer,\n\nWe love seeing your smile, and we would love to see your friends too! Refer a friend or family member to BizSync Dental this summer, and both of you will receive a $50 credit toward your next cleaning or treatment.\n\nSimply have them mention your name when booking their appointment. There is no limit to how many credits you can earn!\n\nBest regards,\nSarah Jenkins\nBizSync Dental Clinic`,
      metrics: JSON.stringify({ sent: 320, opened: 195, clicked: 48, converted: 12 }),
    },
    {
      title: 'Slow Wednesday Tuning Promo',
      goal: 'Drive auto repair bookings during our slowest day of the week.',
      platform: 'SMS',
      audience: 'Past Auto Service Customers',
      status: 'COMPLETED',
      generatedCopy: `BizSync Auto: Slow Wednesday? Get 15% off any brake or oil service this Wed. Limit 10 slots. Code: WED15. Book now: https://bizsync.com/book`,
      metrics: JSON.stringify({ sent: 500, opened: 480, clicked: 110, converted: 22 }),
    },
    {
      title: 'Autumn Garden Re-design Launch',
      goal: 'Promote custom backyard landscaping designs ahead of the fall season.',
      platform: 'SOCIAL',
      audience: 'Local Homeowners (Zip 90210)',
      status: 'DRAFT',
      generatedCopy: `Transform your backyard this Autumn! 🍂\n\nOur custom landscaping team is booking projects for the fall. From cozy fire pit seating to gorgeous evergreen perennial borders, we create spaces you will love coming home to.\n\nGet a FREE design consultation (valued at $250) when you book before Sept 1st! DM us to get started. ✨ #Landscaping #HomeDecor #FallGardening`,
    },
  ];

  for (const camp of campaignsData) {
    await prisma.campaign.create({ data: camp });
  }
  console.log(`Created ${campaignsData.length} marketing campaigns.`);

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
