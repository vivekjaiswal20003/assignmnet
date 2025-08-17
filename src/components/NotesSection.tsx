"use client";

import { useState, useEffect } from 'react';

interface Note {
  id: number;
  content: string;
  tags: string;
  createdAt: string;
}

export default function NotesSection({ videoId }: { videoId: string }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (videoId) {
      setLoading(true);
      fetch(`/api/notes?videoId=${videoId}`)
        .then(res => res.json())
        .then(data => {
          setNotes(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to load notes.');
          setLoading(false);
        });
    }
  }, [videoId]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    const response = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId, content: newNoteContent, tags: '' }),
    });

    if (response.ok) {
      const newNote = await response.json();
      setNotes([newNote, ...notes]);
      setNewNoteContent('');
    } else {
      setError('Failed to add note.');
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    const response = await fetch(`/api/notes/${noteId}`, {
      method: 'DELETE',
    });

    if (response.ok) {
      setNotes(notes.filter(note => note.id !== noteId));
    } else {
      setError('Failed to delete note.');
    }
  };

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4">Personal Notes</h2>
      <form onSubmit={handleAddNote} className="mb-6">
        <textarea
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          placeholder="Add a note..."
          className="w-full p-2 border rounded-md"
          rows={3}
        />
        <button type="submit" className="mt-2 px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700">
          Add Note
        </button>
      </form>

      {loading && <p>Loading notes...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <div className="space-y-4">
        {notes.map(note => (
          <div key={note.id} className="p-4 bg-yellow-100 border-l-4 border-yellow-500 rounded-r-lg flex justify-between items-start">
            <div>
              <p className="text-gray-800">{note.content}</p>
              <p className="text-xs text-gray-500 mt-1">{new Date(note.createdAt).toLocaleString()}</p>
            </div>
            <button onClick={() => handleDeleteNote(note.id)} className="text-red-500 hover:text-red-700 font-bold">
              X
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
