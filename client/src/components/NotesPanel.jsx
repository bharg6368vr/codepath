import React, { useState, useEffect } from 'react';
import client from '../api/client';

export default function NotesPanel({ moduleId, isOpen, onClose }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('general');

  const categories = ['general', 'important', 'question', 'doubt'];
  const storageKey = `codepath_notes_${moduleId}`;

  useEffect(() => {
    if (isOpen && moduleId) {
      fetchNotes();
    }
  }, [isOpen, moduleId]);

  const fetchNotes = async () => {
    setLoading(true);
    // 1. Load any cached local notes first for instant display
    try {
      const local = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(local) && local.length > 0) {
        setNotes(local);
      }
    } catch (_) {}

    // 2. Fetch latest notes from server if available
    try {
      const response = await client.get(`/notes/module/${moduleId}`);
      if (Array.isArray(response.data)) {
        setNotes(response.data);
        try {
          localStorage.setItem(storageKey, JSON.stringify(response.data));
        } catch (_) {}
      }
    } catch (error) {
      // Offline fallback: already loaded from localStorage
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNoteTitle.trim() || !newNoteContent.trim()) {
      return;
    }

    const newNote = {
      id: `note-${Date.now()}`,
      moduleId,
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
      category: selectedCategory,
      createdAt: new Date().toISOString()
    };

    // Optimistic UI update + localStorage persist
    const updated = [newNote, ...notes];
    setNotes(updated);
    setNewNoteTitle('');
    setNewNoteContent('');
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (_) {}

    // Sync to backend if available
    try {
      const response = await client.post('/notes', {
        moduleId,
        title: newNote.title,
        content: newNote.content,
        category: newNote.category
      });
      if (response.data?.id) {
        setNotes(prev => prev.map(n => n.id === newNote.id ? response.data : n));
      }
    } catch (_) {
      // Retained in localStorage
    }
  };

  const handleDeleteNote = async (noteId) => {
    const updated = notes.filter(n => n.id !== noteId);
    setNotes(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (_) {}

    try {
      await client.delete(`/notes/${noteId}`);
    } catch (_) {}
  };

  const handleUpdateNote = async (noteId, updatedContent) => {
    const updated = notes.map(n => n.id === noteId ? { ...n, content: updatedContent, updatedAt: new Date().toISOString() } : n);
    setNotes(updated);
    setEditingId(null);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (_) {}

    try {
      await client.put(`/notes/${noteId}`, {
        content: updatedContent
      });
    } catch (_) {}
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 max-w-[90vw] bg-white border-l border-[#E6DAC6] shadow-2xl z-50 flex flex-col animate-fade-in-up">
      {/* Header */}
      <div className="bg-[#FAF5EC] px-5 py-4 border-b border-[#E6DAC6] flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl">📝</span>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#181C24]">Study Notes</h2>
            <p className="text-[10px] text-[#6A7385] font-mono">Module: {moduleId}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[#4A5262] hover:text-[#181C24] text-lg hover:bg-[#E6DAC6]/50 w-8 h-8 flex items-center justify-center rounded-full cursor-pointer transition"
        >
          ✕
        </button>
      </div>

      {/* Add Note Section */}
      <div className="p-4 border-b border-[#E6DAC6] bg-[#FAF5EC]/50 space-y-2.5">
        <input
          type="text"
          placeholder="Note title..."
          value={newNoteTitle}
          onChange={(e) => setNewNoteTitle(e.target.value)}
          className="field-input text-xs py-2"
        />
        <textarea
          placeholder="Write your study notes here..."
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          rows={2}
          className="field-input text-xs py-2 resize-none"
        />
        <div className="flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="field-input flex-1 text-xs py-2"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>#{cat}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddNote}
            disabled={!newNoteTitle.trim() || !newNoteContent.trim()}
            className="btn-primary px-4 py-2 text-xs"
          >
            Save Note
          </button>
        </div>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF5EC]/30">
        {loading && notes.length === 0 ? (
          <p className="text-center text-[#6A7385] text-xs py-8">Loading notes...</p>
        ) : notes.length === 0 ? (
          <div className="text-center py-12 px-4">
            <span className="text-3xl block mb-2">✍️</span>
            <p className="text-[#181C24] font-bold text-xs">No notes for this module yet</p>
            <p className="text-[#6A7385] text-[11px] mt-1">Jot down quick reminders, questions, or important concepts above.</p>
          </div>
        ) : (
          notes.map(note => (
            <div
              key={note.id}
              className="p-3.5 rounded-2xl border bg-white border-[#E6DAC6] space-y-2 transition shadow-xs"
            >
              {editingId === note.id ? (
                <div className="space-y-2">
                  <textarea
                    value={note.content}
                    onChange={(e) => {
                      const updatedNotes = notes.map(n =>
                        n.id === note.id ? { ...n, content: e.target.value } : n
                      );
                      setNotes(updatedNotes);
                    }}
                    className="field-input text-xs resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateNote(note.id, note.content)}
                      className="btn-primary text-xs px-3.5 py-1.5"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="btn-secondary text-xs px-3.5 py-1.5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#181C24]">{note.title}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFF1E6] text-[#B8470B] border border-[#F47C2C]/30 font-bold uppercase">
                      #{note.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5262] mt-1.5 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#EFE5D5] text-[11px]">
                    <span className="text-[#6A7385]">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingId(note.id)}
                        className="text-[#D95B16] font-semibold hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-red-600 font-semibold hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
