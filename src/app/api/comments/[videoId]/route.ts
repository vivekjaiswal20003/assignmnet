import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: { videoId: string } }) {
  const { videoId } = params;
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'YouTube API key is not configured.' }, { status: 500 });
  }

  const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return NextResponse.json({ error: data.error.message }, { status: 500 });
    }

    await prisma.log.create({
      data: { eventType: "COMMENTS_FETCHED", details: `Fetched comments for video ${videoId}` },
    });

    return NextResponse.json(data.items || []);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch comments.' }, { status: 500 });
  }
}
