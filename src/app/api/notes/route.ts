import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/notes?videoId=...
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get('videoId');

  if (!videoId) {
    return NextResponse.json({ error: 'videoId is required' }, { status: 400 });
  }

  try {
    const notes = await prisma.note.findMany({
      where: { videoId },
      orderBy: { createdAt: 'desc' },
    });

    await prisma.log.create({
      data: { eventType: "NOTES_FETCHED", details: `Fetched notes for video ${videoId}` },
    });

    return NextResponse.json(notes);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

// POST /api/notes
export async function POST(request: Request) {
  try {
    const { videoId, content, tags } = await request.json();

    if (!videoId || !content) {
      return NextResponse.json({ error: 'videoId and content are required' }, { status: 400 });
    }

    const newNote = await prisma.note.create({
      data: {
        videoId,
        content,
        tags: tags || '',
      },
    });

    await prisma.log.create({
      data: { eventType: "NOTE_CREATED", details: `Created note for video ${videoId}` },
    });

    return NextResponse.json(newNote, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
