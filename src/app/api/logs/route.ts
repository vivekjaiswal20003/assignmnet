import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/logs
export async function GET(request: Request) {
  try {
    const logs = await prisma.log.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
  }
}

// POST /api/logs
export async function POST(request: Request) {
  try {
    const { eventType, details, userId } = await request.json();

    if (!eventType || !details) {
      return NextResponse.json({ error: 'eventType and details are required' }, { status: 400 });
    }

    const newLog = await prisma.log.create({
      data: {
        eventType,
        details,
        userId,
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create log' }, { status: 500 });
  }
}
