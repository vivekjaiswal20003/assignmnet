import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function DELETE(request: Request, { params }: { params: { noteId: string } }) {
  const noteId = parseInt(params.noteId, 10);

  if (isNaN(noteId)) {
    return NextResponse.json({ error: 'Invalid note ID' }, { status: 400 });
  }

  try {
    await prisma.note.delete({
      where: { id: noteId },
    });

    await prisma.log.create({
      data: { eventType: "NOTE_DELETED", details: `Deleted note with ID ${noteId}` },
    });

    return new Response(null, { status: 204 }); // No Content
  } catch (error) {
    // Handle cases where the note might not be found
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}
