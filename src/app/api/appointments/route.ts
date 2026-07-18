import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// GET all appointments
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const assignedStaff = searchParams.get('assignedStaff');

    const where: any = {};
    if (status) where.status = status;
    if (assignedStaff) where.assignedStaff = assignedStaff;

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST create appointment (with scheduling conflict check)
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { customerName, customerEmail, serviceType, dateTime, assignedStaff, notes } = await request.json();

    if (!customerName || !customerEmail || !serviceType || !dateTime || !assignedStaff) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const apptDate = new Date(dateTime);

    // Conflict detection: Check if the assigned staff member already has an appointment within 1 hour of this time
    const oneHour = 60 * 60 * 1000;
    const minTime = new Date(apptDate.getTime() - oneHour);
    const maxTime = new Date(apptDate.getTime() + oneHour);

    const conflict = await prisma.appointment.findFirst({
      where: {
        assignedStaff,
        status: { in: ['CONFIRMED', 'RESCHEDULED'] },
        dateTime: {
          gte: minTime,
          lte: maxTime,
        },
      },
    });

    // Create the appointment
    const newAppointment = await prisma.appointment.create({
      data: {
        customerName,
        customerEmail,
        serviceType,
        dateTime: apptDate,
        assignedStaff,
        notes: notes || null,
        status: 'CONFIRMED',
      },
    });

    return NextResponse.json({
      appointment: newAppointment,
      conflictDetected: !!conflict,
      conflictDetail: conflict
        ? `Scheduling Conflict: ${assignedStaff} is already booked for "${conflict.serviceType}" with ${conflict.customerName} at ${new Date(conflict.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
        : null,
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating appointment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
