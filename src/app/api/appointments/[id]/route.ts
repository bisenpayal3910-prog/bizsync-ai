import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PUT - Update appointment
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { customerName, customerEmail, serviceType, dateTime, assignedStaff, notes, status } = await request.json();

    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    const updatedData: any = {};
    if (customerName !== undefined) updatedData.customerName = customerName;
    if (customerEmail !== undefined) updatedData.customerEmail = customerEmail;
    if (serviceType !== undefined) updatedData.serviceType = serviceType;
    if (assignedStaff !== undefined) updatedData.assignedStaff = assignedStaff;
    if (notes !== undefined) updatedData.notes = notes;
    if (status !== undefined) updatedData.status = status;

    let conflictDetected = false;
    let conflictDetail = null;

    if (dateTime !== undefined) {
      const apptDate = new Date(dateTime);
      updatedData.dateTime = apptDate;

      // Only check conflicts if time or staff changed and appointment is active
      const staffToCheck = assignedStaff || appointment.assignedStaff;
      const statusToCheck = status || appointment.status;

      if (statusToCheck !== 'CANCELLED') {
        const oneHour = 60 * 60 * 1000;
        const minTime = new Date(apptDate.getTime() - oneHour);
        const maxTime = new Date(apptDate.getTime() + oneHour);

        const conflict = await prisma.appointment.findFirst({
          where: {
            id: { not: id },
            assignedStaff: staffToCheck,
            status: { in: ['CONFIRMED', 'RESCHEDULED'] },
            dateTime: {
              gte: minTime,
              lte: maxTime,
            },
          },
        });

        if (conflict) {
          conflictDetected = true;
          conflictDetail = `Scheduling Conflict: ${staffToCheck} is already booked for "${conflict.serviceType}" with ${conflict.customerName} at ${new Date(conflict.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`;
        }
      }
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: updatedData,
    });

    return NextResponse.json({
      appointment: updatedAppointment,
      conflictDetected,
      conflictDetail,
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE - Delete appointment (Only OWNER and MANAGER)
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser(request.cookies);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'OWNER' && user.role !== 'MANAGER') {
      return NextResponse.json({ error: 'Forbidden: Only owners and managers can delete appointments' }, { status: 403 });
    }

    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    await prisma.appointment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
