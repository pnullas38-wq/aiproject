import { memo, useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import * as pdfjsLib from 'pdfjs-dist';
import { getNotes, saveNotes } from '../lib/jarvisStorage';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

function Notes() {
  const [notes, setNotes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [search, setSearch] = useState('');
  const fileRef = useRef(null);

  const refresh = () => setNotes(getNotes());
  useEffect(refresh, []);

  const active = notes.find((n) => n.id === activeId);

  const save = () => {
    const note = {
      id: activeId ?? Date.now(),
      title: title || 'Untitled',
      body,
      updatedAt: new Date().toISOString(),
    };
    const others = notes.filter((n) => n.id !== note.id);
    saveNotes([note, ...others]);
    setActiveId(note.id);
    refresh();
  };

  const extractPdf = async (file) => {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item) => item.str).join(' ') + '\n';
    }
    setBody((b) => b + `\n\n--- PDF: ${file.name} ---\n${text}`);
    setTitle(file.name.replace('.pdf', ''));
  };

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 h-full flex flex-col">
      <h2 className="font-orbitron text-2xl blue-glow-text">Holographic Notes</h2>

      <div className="flex gap-2 flex-wrap">
        <button type="button" className="btn-premium" onClick={() => { setActiveId(null); setTitle(''); setBody(''); }}>
          New Note
        </button>
        <button type="button" className="btn-premium" onClick={() => fileRef.current?.click()}>
          Import PDF
        </button>
        <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={(e) => e.target.files?.[0] && extractPdf(e.target.files[0])} />
        <button type="button" className="btn-premium" onClick={save}>Save</button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search notes..."
        className="premium-glass rounded-lg px-4 py-2 text-sm bg-transparent outline-none"
      />

      <div className="flex-1 grid lg:grid-cols-3 gap-4 min-h-0">
        <div className="space-y-1 overflow-y-auto max-h-64 lg:max-h-none">
          {filtered.map((n) => (
            <motion.button
              key={n.id}
              type="button"
              onClick={() => { setActiveId(n.id); setTitle(n.title); setBody(n.body); }}
              className={`w-full text-left hud-panel py-2 px-3 text-sm ${activeId === n.id ? 'nav-tab-active' : ''}`}
            >
              <p className="truncate font-medium">{n.title}</p>
              <p className="text-[10px] text-slate-600 truncate">{n.body.slice(0, 40)}</p>
            </motion.button>
          ))}
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2 min-h-0">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="premium-glass rounded-lg px-4 py-2 font-orbitron text-cyan bg-transparent outline-none"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Markdown supported..."
            className="flex-1 min-h-[300px] premium-glass rounded-lg p-4 text-sm font-mono bg-transparent outline-none resize-none"
          />
        </div>
      </div>
    </div>
  );
}

export default memo(Notes);
