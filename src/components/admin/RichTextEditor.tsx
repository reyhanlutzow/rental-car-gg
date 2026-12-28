import { useEffect, useRef } from 'react';
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
} from 'lucide-react';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ label, value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-[#252525]">{label}</span>
      <div className="rounded-lg border border-slate-300 overflow-hidden bg-white focus-within:border-[#252525]">
        <div
          role="toolbar"
          aria-label="Alat format teks berita"
          className="flex flex-wrap items-center gap-1 p-2 bg-[#F3F4F6] border-b border-slate-200"
        >
          <button
            type="button"
            onClick={() => exec('bold')}
            title="Tebal"
            aria-label="Tebal"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('italic')}
            title="Miring"
            aria-label="Miring"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('formatBlock', '<h2>')}
            title="Subjudul H2"
            aria-label="Subjudul H2"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('formatBlock', '<h3>')}
            title="Subjudul H3"
            aria-label="Subjudul H3"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('insertUnorderedList')}
            title="Daftar Poin"
            aria-label="Daftar Poin"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('insertOrderedList')}
            title="Daftar Bernomor"
            aria-label="Daftar Bernomor"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('formatBlock', '<blockquote>')}
            title="Kutipan"
            aria-label="Kutipan"
            className="w-8 h-8 rounded hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center justify-center text-[#252525]"
          >
            <Quote className="w-4 h-4" />
          </button>
        </div>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          className="min-h-[240px] max-h-[420px] overflow-y-auto p-4 text-sm text-[#252525] leading-relaxed focus:outline-none [&_h2]:font-display [&_h2]:font-bold [&_h2]:text-xl [&_h2]:text-[#252525] [&_h2]:my-3 [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-lg [&_h3]:text-[#252525] [&_h3]:my-2 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_blockquote]:bg-[#F3F4F6] [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:rounded [&_blockquote]:italic [&_blockquote]:my-3"
        />
      </div>
      <p className="text-xs text-[#777777]">
        Konten diformat secara aman dan otomatis dibersihkan saat disimpan ke server.
      </p>
    </div>
  );
}
