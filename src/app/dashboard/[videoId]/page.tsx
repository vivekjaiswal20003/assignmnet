"use client";

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Comments from '@/components/Comments';
import AuthControls from '@/components/AuthControls';
import EditVideoForm from '@/components/EditVideoForm';
import NotesSection from '@/components/NotesSection';

interface VideoDetails {
  id: string;
  snippet: {
    title: string;
    description: string;
  };
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
}

export default function DashboardPage({ params }: { params: { videoId: string } }) {
  const { videoId } = params;
  const { data: session } = useSession();
  const [video, setVideo] = useState<VideoDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (videoId) {
      fetch(`/api/video/${videoId}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error('Failed to fetch video details');
          }
          return res.json();
        })
        .then((data) => {
          if (data.error) {
            throw new Error(data.error);
          }
          setVideo(data);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [videoId]);

  const handleSave = (updatedVideo: any) => {
    setVideo(prev => prev ? { ...prev, snippet: updatedVideo.snippet } : null);
    setIsEditing(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen text-red-500">Error: {error}</div>;
  }

  if (!video) {
    return <div className="flex items-center justify-center min-h-screen">Video not found.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-end mb-4">
        <AuthControls />
      </div>
      <h1 className="text-3xl font-bold mb-4">{video.snippet.title}</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 p-4 bg-white rounded-lg shadow">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-semibold">Description</h2>
            {session && !isEditing && (
              <button onClick={() => setIsEditing(true)} className="px-3 py-1 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                Edit
              </button>
            )}
          </div>
          {isEditing ? (
            <EditVideoForm 
              videoId={video.id}
              initialTitle={video.snippet.title}
              initialDescription={video.snippet.description}
              onSave={handleSave}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <p className="text-gray-700 whitespace-pre-wrap">{video.snippet.description}</p>
          )}
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">Statistics</h2>
          <ul className="space-y-2">
            <li><strong>Views:</strong> {new Intl.NumberFormat().format(video.statistics.viewCount)}</li>
            <li><strong>Likes:</strong> {new Intl.NumberFormat().format(video.statistics.likeCount)}</li>
            <li><strong>Comments:</strong> {new Intl.NumberFormat().format(video.statistics.commentCount)}</li>
          </ul>
        </div>
      </div>
      <Comments videoId={videoId} />
      <NotesSection videoId={videoId} />
    </div>
  );
}
