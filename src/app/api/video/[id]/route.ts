import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const videoId = params.id;
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'YouTube API key is not configured.' }, { status: 500 });
  }

  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return NextResponse.json({ error: data.error.message }, { status: 500 });
    }

    if (!data.items || data.items.length === 0) {
      return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
    }

    await prisma.log.create({
      data: { eventType: "VIDEO_DETAILS_FETCHED", details: `Fetched details for video ${videoId}` },
    });

    const videoDetails = data.items[0];

    return NextResponse.json(videoDetails);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch video data.' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accessToken = (session as any).accessToken;
  if (!accessToken) {
    return NextResponse.json({ error: "Access Token not found" }, { status: 401 });
  }

  const { title, description } = await request.json();
  const videoId = params.id;

  const body = {
    id: videoId,
    snippet: {
      title,
      description,
      categoryId: "22", // You might need to fetch this dynamically
    },
  };

  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet`;

  try {
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.error.message }, { status: response.status });
    }

    await prisma.log.create({
      data: {
        eventType: "VIDEO_DETAILS_UPDATED",
        details: `Updated details for video ${videoId}`,
        userId: session.user?.email ?? 'Unknown',
      },
    });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update video.' }, { status: 500 });
  }
}
