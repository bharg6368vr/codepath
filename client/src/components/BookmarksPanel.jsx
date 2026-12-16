import React, { useState, useEffect } from 'react';
import client from '../api/client';

export default function BookmarksPanel({ moduleId, isOpen, onClose }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedText, setSelectedText] = useState('');

  const storageKey = `codepath_bookmarks_${moduleId}`;

  useEffect(() => {
    if (isOpen && moduleId) {
      fetchBookmarks();
    }
  }, [isOpen, moduleId]);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const local = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(local) && local.length > 0) {
        setBookmarks(local);
      }
    } catch (_) {}

    try {
      const response = await client.get(`/bookmarks/module/${moduleId}`);
      if (Array.isArray(response.data)) {
        setBookmarks(response.data);
        try {
          localStorage.setItem(storageKey, JSON.stringify(response.data));
        } catch (_) {}
      }
    } catch (error) {
      // Offline fallback: already loaded from local storage
    } finally {
      setLoading(false);
    }
  };

  const handleAddBookmark = async () => {
    if (!selectedText.trim()) return;

    const newBookmark = {
      id: `bm-${Date.now()}`,
      moduleId,
      text: selectedText.trim(),
      createdAt: new Date().toISOString()
    };

    const updated = [newBookmark, ...bookmarks];
    setBookmarks(updated);
    setSelectedText('');
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (_) {}

    try {
      const response = await client.post('/bookmarks', {
        moduleId,
        highlightedText: newBookmark.text,
        pageNumber: 0,
        tags: []
      });
      if (response.data?.id) {
        setBookmarks(prev => prev.map(b => b.id === newBookmark.id ? response.data : b));
      }
    } catch (_) {}
  };

  const handleDeleteBookmark = async (bookmarkId) => {
    const updated = bookmarks.filter(b => b.id !== bookmarkId);
    setBookmarks(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (_) {}

    try {
      await client.delete(`/bookmarks/${bookmarkId}`);
    } catch (_) {}
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 max-w-[90vw] bg-white border-l border-[#E6DAC6] shadow-2xl z-50 flex flex-col animate-fade-in-up">
      {/* Header */}
      <div className="bg-[#FAF5EC] px-5 py-4 border-b border-[#E6DAC6] flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl">📌</span>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#181C24]">Module Bookmarks</h2>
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

      {/* Add Bookmark Section */}
      <div className="p-4 border-b border-[#E6DAC6] bg-[#FAF5EC]/50">
        <label className="field-label">Save a Key Highlight or Syntax Formula</label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type or paste formula..."
            value={selectedText}
            onChange={(e) => setSelectedText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAddBookmark(); }}
            className="field-input flex-1 text-xs py-2"
          />
          <button
            type="button"
            onClick={handleAddBookmark}
            disabled={!selectedText.trim()}
            className="btn-primary px-4 py-2 text-xs"
          >
            Save
          </button>
        </div>
      </div>

      {/* Bookmarks List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF5EC]/30">
        {loading && bookmarks.length === 0 ? (
          <p className="text-center text-[#6A7385] text-xs py-8">Loading bookmarks...</p>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-12 px-4">
            <span className="text-3xl block mb-2">📌</span>
            <p className="text-[#181C24] font-bold text-xs">No bookmarks for this module yet</p>
            <p className="text-[#6A7385] text-[11px] mt-1">Bookmark key code snippets or definitions for quick revision.</p>
          </div>
        ) : (
          bookmarks.map(bookmark => (
            <div key={bookmark.id} className="bg-white border border-[#E6DAC6] p-3.5 rounded-2xl transition space-y-2 shadow-xs">
              <p className="text-xs text-[#181C24] leading-relaxed font-mono bg-[#FAF5EC] p-2.5 rounded-xl border border-[#EFE5D5] whitespace-pre-wrap">
                {bookmark.text}
              </p>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[#6A7385]">
                  {new Date(bookmark.createdAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteBookmark(bookmark.id)}
                  className="text-red-600 hover:underline font-semibold cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
