import { useState, useRef } from 'react';
import { FileText, Upload, Loader2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function NotesPdfPanel({ dreamMode, notesText, onNotesChange }) {
  const [pdfExtract, setPdfExtract] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const fileRef = useRef(null);

  const accent = dreamMode ? 'text-lumina-purple border-lumina-purple/40' : 'text-lumina-cyan border-lumina-cyan/40';

  async function onPickPdf(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || file.type !== 'application/pdf') {
      setErr('Please choose a PDF file.');
      return;
    }
    setBusy(true);
    setErr(null);
    setPdfExtract('');
    try {
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      let full = '';
      const maxPages = Math.min(pdf.numPages, 12);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const strings = content.items.map((it) => ('str' in it ? it.str : '')).filter(Boolean);
        full += strings.join(' ') + '\n\n';
      }
      if (pdf.numPages > maxPages) full += `\n[Truncated: ${pdf.numPages - maxPages} more pages]\n`;
      setPdfExtract(full.trim() || '(No extractable text in this PDF)');
    } catch (er) {
      console.error(er);
      setErr('Could not read PDF. Try another file.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full h-full flex flex-col gap-6 min-h-[400px]">
      <h2 className="font-orbitron text-xl uppercase tracking-widest opacity-60 flex items-center gap-2">
        <FileText size={22} className={dreamMode ? 'text-lumina-purple' : 'text-lumina-cyan'} />
        Notes & PDF assistant
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        <div className="flex flex-col gap-2 min-h-0">
          <label className="font-rajdhani text-[10px] uppercase tracking-widest text-white/40">Scratch notes (saved locally)</label>
          <textarea
            value={notesText}
            onChange={(e) => onNotesChange(e.target.value)}
            className="flex-1 min-h-[220px] bg-black/40 border border-white/15 rounded-xl p-4 font-rajdhani text-sm outline-none focus:border-white/30 resize-y"
            placeholder="Meeting notes, ideas, prompts…"
          />
        </div>

        <div className="flex flex-col gap-2 min-h-0">
          <div className="flex items-center justify-between gap-2">
            <label className="font-rajdhani text-[10px] uppercase tracking-widest text-white/40">PDF text extract</label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-orbitron tracking-wider ${accent} disabled:opacity-40`}
            >
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              UPLOAD PDF
            </button>
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={onPickPdf} />
          </div>
          {err && <p className="text-red-400 text-xs font-rajdhani">{err}</p>}
          <div className="flex-1 min-h-[220px] overflow-y-auto bg-black/40 border border-white/15 rounded-xl p-4 font-rajdhani text-xs text-white/70 whitespace-pre-wrap">
            {busy ? 'Extracting text…' : pdfExtract || 'Upload a PDF to searchable plain text (first 12 pages).'}
          </div>
        </div>
      </div>
    </div>
  );
}
