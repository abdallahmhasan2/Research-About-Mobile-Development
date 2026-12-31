import { useState } from 'react';
import { Copy, Check, Pin, Star, Trash2, Plus } from 'lucide-react';
import {
  CodeSnippet,
  DevNote,
  NoteCategory,
  SNIPPET_LANGUAGES,
} from '../../types/workspace';

interface VaultPanelProps {
  notes: DevNote[];
  snippets: CodeSnippet[];
  onUpdateNotes: (notes: DevNote[]) => void;
  onUpdateSnippets: (snippets: CodeSnippet[]) => void;
  onNotify: (msg: string) => void;
}

export function VaultPanel({
  notes,
  snippets,
  onUpdateNotes,
  onUpdateSnippets,
  onNotify,
}: VaultPanelProps) {
  const [subTab, setSubTab] = useState<'notes' | 'snippets'>('notes');

  // Note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('NOTE');

  // Snippet form state
  const [snipTitle, setSnipTitle] = useState('');
  const [snipLang, setSnipLang] = useState<string>('Kotlin');
  const [snipCode, setSnipCode] = useState('');
  const [snipDesc, setSnipDesc] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const next: DevNote = {
      id: `note-${Date.now()}`,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      category: noteCategory,
      tags: [],
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    onUpdateNotes([next, ...notes]);
    setNoteTitle('');
    setNoteContent('');
    onNotify('Note saved');
  };

  const handleAddSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!snipTitle.trim() || !snipCode.trim()) return;
    const next: CodeSnippet = {
      id: `snip-${Date.now()}`,
      title: snipTitle.trim(),
      language: snipLang,
      code: snipCode,
      description: snipDesc.trim(),
      favorite: false,
      updatedAt: new Date().toISOString(),
    };
    onUpdateSnippets([next, ...snippets]);
    setSnipTitle('');
    setSnipCode('');
    setSnipDesc('');
    onNotify('Snippet saved');
  };

  const handleCopyCode = async (snippet: CodeSnippet) => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopiedId(snippet.id);
      onNotify(`Copied ${snippet.title}`);
      window.setTimeout(() => setCopiedId((p) => (p === snippet.id ? null : p)), 1800);
    } catch {
      onNotify('Unable to copy automatically');
    }
  };

  const sortedNotes = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const sortedSnippets = [...snippets].sort((a, b) => Number(b.favorite) - Number(a.favorite));

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md">
        <button
          type="button"
          onClick={() => setSubTab('notes')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'notes'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Notes ({notes.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('snippets')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'snippets'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Code Snippets ({snippets.length})
        </button>
      </div>

      {subTab === 'notes' ? (
        <div className="space-y-5">
          <form
            onSubmit={handleAddNote}
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note or ADR title..."
                className="flex-1 h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value as NoteCategory)}
                aria-label="Note category"
                className="sm:w-36 h-10 px-3 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
              >
                <option value="NOTE">Note</option>
                <option value="ADR">ADR</option>
                <option value="MEETING">Meeting</option>
                <option value="BUG">Bug Log</option>
                <option value="RETRO">Retro</option>
                <option value="SPEC">Spec</option>
              </select>
            </div>
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={3}
              placeholder="Capture architecture decisions, meeting notes, or debugging logs..."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 resize-y"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Save Note
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedNotes.length === 0 ? (
              <div className="md:col-span-2 bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
                No saved notes yet. Add your first note or ADR above.
              </div>
            ) : (
              sortedNotes.map((note) => (
                <article
                  key={note.id}
                  className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-slate-900">{note.title}</h3>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNotes(
                              notes.map((n) =>
                                n.id === note.id ? { ...n, pinned: !n.pinned } : n
                              )
                            )
                          }
                          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                          className={`p-1.5 rounded hover:bg-slate-100 cursor-pointer ${
                            note.pinned ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateNotes(notes.filter((n) => n.id !== note.id))}
                          aria-label={`Delete ${note.title}`}
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {note.category} · {note.updatedAt.slice(0, 10)}
                      {note.pinned ? ' · Pinned' : ''}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed mt-3 whitespace-pre-wrap">
                      {note.content}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={handleAddSnippet}
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={snipTitle}
                onChange={(e) => setSnipTitle(e.target.value)}
                placeholder="Snippet title..."
                className="flex-1 h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              <select
                value={snipLang}
                onChange={(e) => setSnipLang(e.target.value)}
                aria-label="Snippet language"
                className="sm:w-36 h-10 px-3 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
              >
                {SNIPPET_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={snipDesc}
              onChange={(e) => setSnipDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full h-9 px-3 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <textarea
              value={snipCode}
              onChange={(e) => setSnipCode(e.target.value)}
              rows={4}
              placeholder="Paste reusable code snippet..."
              className="w-full p-3 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 resize-y"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Save Snippet
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {sortedSnippets.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
                No saved code snippets yet.
              </div>
            ) : (
              sortedSnippets.map((snippet) => (
                <article
                  key={snippet.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                >
                  <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {snippet.title}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {snippet.language}
                        {snippet.description ? ` · ${snippet.description}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(snippet)}
                        aria-label={`Copy ${snippet.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        {copiedId === snippet.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSnippets(
                            snippets.map((s) =>
                              s.id === snippet.id ? { ...s, favorite: !s.favorite } : s
                            )
                          )
                        }
                        aria-label={snippet.favorite ? 'Remove favorite' : 'Favorite snippet'}
                        className={`p-1.5 rounded hover:bg-slate-100 cursor-pointer ${
                          snippet.favorite ? 'text-amber-600' : 'text-slate-400'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSnippets(snippets.filter((s) => s.id !== snippet.id))
                        }
                        aria-label={`Delete ${snippet.title}`}
                        className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto leading-relaxed">
                    <code>{snippet.code}</code>
                  </pre>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
