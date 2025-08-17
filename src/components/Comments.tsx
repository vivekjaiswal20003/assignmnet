"use client";

import { useEffect, useState } from 'react';

interface CommentSnippet {
  authorDisplayName: string;
  authorProfileImageUrl: string;
  textDisplay: string;
}

interface CommentThread {
  id: string;
  snippet: {
    topLevelComment: {
      snippet: CommentSnippet;
    };
  };
}

export default function Comments({ videoId }: { videoId: string }) {
  const [comments, setComments] = useState<CommentThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (videoId) {
      fetch(`/api/comments/${videoId}`)
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch comments.');
          return res.json();
        })
        .then(data => {
          if (data.error) throw new Error(data.error);
          setComments(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [videoId]);

  if (loading) return <p>Loading comments...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4">Comments</h2>
      <div className="space-y-4">
        {comments.length > 0 ? (
          comments.map(comment => (
            <div key={comment.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <img 
                src={comment.snippet.topLevelComment.snippet.authorProfileImageUrl} 
                alt={comment.snippet.topLevelComment.snippet.authorDisplayName} 
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="font-semibold">{comment.snippet.topLevelComment.snippet.authorDisplayName}</p>
                <div dangerouslySetInnerHTML={{ __html: comment.snippet.topLevelComment.snippet.textDisplay }} />
              </div>
            </div>
          ))
        ) : (
          <p>No comments found.</p>
        )}
      </div>
    </div>
  );
}
