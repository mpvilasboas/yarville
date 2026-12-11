import { useEffect, useRef, useState } from 'react';
import { Lock, Terminal, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import type { Season } from '../types/game';

interface AdminConsoleModalProps {
  lang: Language;
  coins: number;
  unlocked: boolean;
  onUnlock: () => void;
  onAddCoins: (amount: number) => void;
  onSetCoins: (amount: number) => void;
  onSetSeason: (season: Season) => void;
  onClose: () => void;
}

const ADMIN_PASS = 'C@pitu2009';

export function AdminConsoleModal({
  lang,
  coins,
  unlocked,
  onUnlock,
  onAddCoins,
  onSetCoins,
  onSetSeason,
  onClose,
}: AdminConsoleModalProps) {
  const isPt = lang === 'pt-BR';
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState<string[]>([
    isPt
      ? 'Console de Admin de Yarville v1.0 — digite "help" para ver os comandos.'
      : 'Yarville Admin Console v1.0 — type "help" to see commands.',
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const appendLog = (line: string) => {
    setLogs((prev) => [...prev, line]);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASS) {
      setAuthError(null);
      setPassword('');
      onUnlock();
    } else {
      setAuthError(isPt ? 'Senha de admin incorreta.' : 'Incorrect admin password.');
      setPassword('');
    }
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = command.trim();
    if (!raw) return;

    setHistory((prev) => [raw, ...prev]);
    setHistoryIdx(-1);
    setCommand('');
    appendLog(`> ${raw}`);

    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts[1];

    if (cmd === 'help' || cmd === 'ajuda') {
      appendLog(
        isPt
          ? 'Comandos: money <valor> | setmoney <valor> | estacao <primavera|verao|outono|inverno> | clear | close'
          : 'Commands: money <amount> | setmoney <amount> | season <spring|summer|autumn|winter> | clear | close'
      );
      return;
    }

    const parseSeason = (val?: string): Season | null => {
      if (!val) return null;
      const norm = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (norm === 'spring' || norm === 'primavera') return 'Primavera';
      if (norm === 'summer' || norm === 'verao') return 'Verão';
      if (norm === 'autumn' || norm === 'fall' || norm === 'outono') return 'Outono';
      if (norm === 'winter' || norm === 'inverno') return 'Inverno';
      return null;
    };

    const directSeason = parseSeason(cmd);
    if (cmd === 'season' || cmd === 'estacao' || cmd === 'estação' || directSeason) {
      const target = directSeason ?? parseSeason(arg);
      if (!target) {
        appendLog(
          isPt
            ? 'Uso: estacao <primavera|verao|outono|inverno>'
            : 'Usage: season <spring|summer|autumn|winter>'
        );
        return;
      }
      onSetSeason(target);
      const enMap: Record<Season, string> = {
        Primavera: 'Spring',
        Verão: 'Summer',
        Outono: 'Autumn',
        Inverno: 'Winter',
      };
      appendLog(
        isPt ? `Estação alterada para ${target}.` : `Season changed to ${enMap[target]}.`
      );
      return;
    }

    if (cmd === 'clear' || cmd === 'limpar') {
      setLogs([]);
      return;
    }

    if (cmd === 'close' || cmd === 'exit' || cmd === 'sair') {
      onClose();
      return;
    }

    if (cmd === 'money' || cmd === 'addmoney' || cmd === 'dinheiro' || cmd === 'coins') {
      const amount = Number(arg);
      if (!Number.isFinite(amount) || amount === 0) {
        appendLog(
          isPt
            ? 'Uso: money <valor> (ex: money 500)'
            : 'Usage: money <amount> (e.g. money 500)'
        );
        return;
      }
      const rounded = Math.trunc(amount);
      onAddCoins(rounded);
      appendLog(
        isPt
          ? `Adicionado ${rounded >= 0 ? '+' : ''}$${rounded}. Saldo atual: $${Math.max(0, coins + rounded)}`
          : `Added ${rounded >= 0 ? '+' : ''}$${rounded}. New balance: $${Math.max(0, coins + rounded)}`
      );
      return;
    }

    if (cmd === 'setmoney' || cmd === 'setcoins' || cmd === 'definirdinheiro') {
      const amount = Number(arg);
      if (!Number.isFinite(amount) || amount < 0) {
        appendLog(
          isPt
            ? 'Uso: setmoney <valor> (ex: setmoney 1000)'
            : 'Usage: setmoney <amount> (e.g. setmoney 1000)'
        );
        return;
      }
      const rounded = Math.trunc(amount);
      onSetCoins(rounded);
      appendLog(
        isPt
          ? `Saldo definido para $${rounded}.`
          : `Balance set to $${rounded}.`
      );
      return;
    }

    appendLog(
      isPt
        ? `Comando desconhecido: "${cmd}". Digite "help".`
        : `Unknown command: "${cmd}". Type "help".`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0d101f]/65 p-4 pt-14"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#121528] border-2 border-[#fae078] shadow-2xl text-[#e7e5df] font-mono flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-3 py-2 bg-[#1e2136] border-b border-[#fae078]/40">
          <div className="flex items-center gap-2 text-xs font-bold text-[#fae078]">
            {unlocked ? <Terminal className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>{isPt ? 'Console do Desenvolvedor (Admin)' : 'Developer Console (Admin)'}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#92c956]">${coins}</span>
            <button
              onClick={onClose}
              className="text-[#e7e5df] hover:text-[#fae078] cursor-pointer"
              aria-label="Close console"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handlePasswordSubmit} className="p-4 flex flex-col gap-3">
            <p className="text-xs text-[#cfc5cd]">
              {isPt
                ? 'Digite a senha de administrador para liberar os comandos:'
                : 'Enter the administrator password to unlock commands:'}
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isPt ? 'Senha de admin...' : 'Admin password...'}
                className="flex-1 bg-[#1e2136] border border-[#5f5a75] focus:border-[#fae078] outline-none px-3 py-1.5 text-xs text-white"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-bold bg-[#fae078] text-[#1e2136] cursor-pointer hover:bg-[#ffe899]"
              >
                {isPt ? 'Desbloquear' : 'Unlock'}
              </button>
            </div>
            {authError && <p className="text-xs text-[#eb7a6c]">{authError}</p>}
          </form>
        ) : (
          <div className="flex flex-col">
            <div className="h-52 overflow-y-auto p-3 text-xs space-y-1 bg-[#0e1121]">
              {logs.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.startsWith('>') ? 'text-[#fae078]' : 'text-[#d4d2cc]'
                  }
                >
                  {line}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>

            <form
              onSubmit={handleCommandSubmit}
              className="flex items-center gap-2 px-3 py-2 bg-[#1e2136] border-t border-[#fae078]/30"
            >
              <span className="text-xs font-bold text-[#92c956]">&gt;</span>
              <input
                type="text"
                autoFocus
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && history.length > 0) {
                    e.preventDefault();
                    const nextIdx = Math.min(history.length - 1, historyIdx + 1);
                    setHistoryIdx(nextIdx);
                    setCommand(history[nextIdx]);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (historyIdx <= 0) {
                      setHistoryIdx(-1);
                      setCommand('');
                    } else {
                      const nextIdx = historyIdx - 1;
                      setHistoryIdx(nextIdx);
                      setCommand(history[nextIdx]);
                    }
                  }
                }}
                placeholder={
                  isPt ? 'Ex: money 500 ou help' : 'E.g. money 500 or help'
                }
                className="flex-1 bg-transparent outline-none text-xs text-white"
              />
              <button
                type="submit"
                className="px-2.5 py-1 text-[11px] font-bold bg-[#92c956] text-[#1e2136] cursor-pointer"
              >
                {isPt ? 'Executar' : 'Run'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
