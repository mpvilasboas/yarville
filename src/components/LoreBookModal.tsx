import { useEffect } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LIBRARY_LORE_BOOKS } from '../data/libraryLore';
import type { Language } from '../i18n/translations';

interface LoreBookModalProps {
  lang: Language;
  bookIndex: number;
  onChangeBook: (nextIndex: number) => void;
  onClose: () => void;
}

export function LoreBookModal({
  lang,
  bookIndex,
  onChangeBook,
  onClose,
}: LoreBookModalProps) {
  const safeIndex = Math.max(1, Math.min(LIBRARY_LORE_BOOKS.length, bookIndex));
  const book = LIBRARY_LORE_BOOKS[safeIndex - 1];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && safeIndex > 1) onChangeBook(safeIndex - 1);
      else if (e.key === 'ArrowRight' && safeIndex < LIBRARY_LORE_BOOKS.length)
        onChangeBook(safeIndex + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onChangeBook, onClose, safeIndex]);

  const title = lang === 'pt-BR' ? book.ptTitle : book.enTitle;
  const body = lang === 'pt-BR' ? book.ptBody : book.enBody;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/70 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-xl p-0 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-[#7a333d] text-[#fff6df] border-b-2 border-[#3e2226]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#fae078]" />
            <span className="font-pixel-title font-bold text-xs">
              {lang === 'pt-BR'
                ? `Arquivo da Biblioteca • Livro ${safeIndex} de ${LIBRARY_LORE_BOOKS.length}`
                : `Library Archive • Book ${safeIndex} of ${LIBRARY_LORE_BOOKS.length}`}
            </span>
          </div>
          <button onClick={onClose} className="pixel-btn p-1 cursor-pointer text-[#3e2226]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 bg-[#fbf3dc] border-4 border-[#d9c193] m-3">
          <h3 className="font-pixel-title font-bold text-sm text-[#3e2226] text-center">
            {title}
          </h3>
          <div className="my-3 h-0.5 bg-[#cf9359]/60" />
          <p className="font-pixel-body text-lg text-[#4b2e2b] whitespace-pre-line leading-relaxed min-h-[150px]">
            {body}
          </p>
        </div>

        <div className="flex items-center justify-between px-4 py-3 bg-[#f5eedc] border-t-2 border-[#cf9359]">
          <button
            disabled={safeIndex <= 1}
            onClick={() => onChangeBook(safeIndex - 1)}
            className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] flex items-center gap-1 ${
              safeIndex > 1
                ? 'pixel-btn cursor-pointer'
                : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            {lang === 'pt-BR' ? 'Anterior' : 'Previous'}
          </button>

          <button onClick={onClose} className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer">
            {lang === 'pt-BR' ? 'Fechar Livro' : 'Close Book'}
          </button>

          <button
            disabled={safeIndex >= LIBRARY_LORE_BOOKS.length}
            onClick={() => onChangeBook(safeIndex + 1)}
            className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] flex items-center gap-1 ${
              safeIndex < LIBRARY_LORE_BOOKS.length
                ? 'pixel-btn cursor-pointer'
                : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
            }`}
          >
            {lang === 'pt-BR' ? 'Próximo' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
