import { useEffect, useState } from 'react';
import { MessageSquarePlus, Send, X } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface SuggestionModalProps {
  lang: Language;
  username: string;
  email?: string;
  token?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export function SuggestionModal({
  lang,
  username,
  email,
  token,
  onSuccess,
  onClose,
}: SuggestionModalProps) {
  const isPt = lang === 'pt-BR';
  const [category, setCategory] = useState<'Ideia' | 'Bug' | 'Outro'>('Ideia');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (message.trim().length < 5) {
      setError(
        isPt
          ? 'Escreva pelo menos 5 caracteres na sua sugestão.'
          : 'Please write at least 5 characters.'
      );
      return;
    }

    setSending(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token && token !== 'dev-local') {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          category,
          message: message.trim(),
          username,
          email,
        }),
      });
      const text = await res.text();
      let data: { error?: string } = {};
      try {
        data = JSON.parse(text) as { error?: string };
      } catch {
        throw new Error(
          isPt
            ? 'Disponível apenas no site publicado na Vercel.'
            : 'Available only on the published Vercel site.'
        );
      }
      if (!res.ok) {
        throw new Error(data.error || (isPt ? 'Erro ao enviar.' : 'Failed to send.'));
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : isPt ? 'Erro ao enviar.' : 'Failed to send.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/70 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#3e2226] bg-[#cf9359]">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-[#3e2226]" />
            <h2 className="font-pixel-title font-bold text-xs text-[#3e2226]">
              {isPt ? 'Enviar Sugestão' : 'Send Suggestion'}
            </h2>
          </div>
          <button onClick={onClose} className="pixel-btn p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="font-sans p-4 flex flex-col gap-3">
          <p className="text-xs font-medium text-[#5c3627]">
            {isPt
              ? 'Tem alguma ideia para o Capítulo 2, encontrou algum bug ou quer sugerir melhorias? Envie direto para a equipe de Yarville!'
              : 'Have an idea for Chapter 2, found a bug, or want to suggest improvements? Send it straight to the Yarville team!'}
          </p>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'Ideia', labelPt: 'Ideia', labelEn: 'Idea' },
                { id: 'Bug', labelPt: 'Bug', labelEn: 'Bug' },
                { id: 'Outro', labelPt: 'Outro', labelEn: 'Other' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`py-1.5 text-xs font-bold border-2 border-[#3e2226] cursor-pointer ${
                  category === cat.id ? 'pixel-btn' : 'bg-[#e6d5b8] text-[#5c3a21]'
                }`}
              >
                {isPt ? cat.labelPt : cat.labelEn}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            maxLength={800}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              isPt ? 'Escreva sua sugestão aqui...' : 'Write your suggestion here...'
            }
            className="font-sans w-full border-2 border-[#3e2226] bg-[#fff8e7] p-2.5 text-sm text-[#3e2226] outline-none resize-none"
          />

          {error && (
            <div className="rounded border-2 border-[#852844] bg-[#ffe4e6] p-2 text-xs font-bold text-[#881337]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="pixel-btn py-2.5 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>
              {sending
                ? isPt
                  ? 'Enviando...'
                  : 'Sending...'
                : isPt
                ? 'Enviar Sugestão'
                : 'Send Suggestion'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
