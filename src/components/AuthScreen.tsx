import { useState } from 'react';
import { Eye, EyeOff, Globe, KeyRound, LogIn, Mail, User, UserPlus, Volume2, VolumeX } from 'lucide-react';
import type { Language } from '../i18n/translations';
import {
  type AuthSession,
  loginAccount,
  registerAccount,
  requestPasswordReset,
  resetPassword,
  saveAuthSession,
  verifyAccount,
} from '../services/authService';

interface AuthScreenProps {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onToggleLanguage: () => void;
  onAuthenticated: (session: AuthSession) => void;
}

export function AuthScreen({ lang, muted, onToggleMute, onToggleLanguage, onAuthenticated }: AuthScreenProps) {
  const isPt = lang === 'pt-BR';
  const [mode, setMode] = useState<'login' | 'register' | 'verify' | 'forgot' | 'reset'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        const session = await registerAccount(username, email, password, lang);
        onAuthenticated(session);
      } else if (mode === 'verify') {
        const session = await verifyAccount(email, code);
        onAuthenticated(session);
      } else if (mode === 'forgot') {
        await requestPasswordReset(email, lang);
        setMode('reset');
        setInfo(
          isPt
            ? `Enviamos um código de 6 dígitos para ${email}. Confira sua caixa de entrada ou spam!`
            : `We sent a 6-digit code to ${email}. Check your inbox or spam folder!`
        );
      } else if (mode === 'reset') {
        const session = await resetPassword(email, code, password, lang);
        onAuthenticated(session);
      } else {
        const session = await loginAccount(email, password);
        onAuthenticated(session);
      }
    } catch (err) {
      const eObj = err as Error & { requiresVerification?: boolean };
      if (eObj.requiresVerification) {
        setMode('verify');
      }
      setError(eObj.message || (isPt ? 'Erro ao autenticar.' : 'Authentication error.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#1e2136]/45 p-3 sm:p-4 sm:backdrop-blur-[2px]">
      <div className="pixel-panel relative w-full max-w-md p-4 sm:p-6 flex flex-col gap-3 sm:gap-4 max-h-[92dvh] overflow-y-auto">
        <div className="self-end flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn px-2 py-1 flex items-center gap-1 text-[11px] font-bold cursor-pointer"
            title={muted ? (isPt ? 'Ativar som' : 'Unmute sound') : isPt ? 'Silenciar som' : 'Mute sound'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="pixel-btn px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-bold cursor-pointer"
            title={isPt ? 'Mudar idioma para Inglês' : 'Switch language to Portuguese'}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isPt ? 'PT-BR' : 'EN'}</span>
          </button>
        </div>

        <div className="text-center">
          <h1 className="font-pixel-title text-3xl font-bold tracking-wider text-[#3e2226] drop-shadow-[2px_2px_0_#cf9359]">
            YARVILLE
          </h1>
          <p className="mt-1 text-xs font-bold text-[#6b3e2e]">
            {mode === 'verify'
              ? isPt
                ? 'Confirme seu e-mail para jogar'
                : 'Confirm your email to play'
              : mode === 'forgot'
              ? isPt
                ? 'Digite seu e-mail para recuperar a senha'
                : 'Enter your email to reset your password'
              : mode === 'reset'
              ? isPt
                ? 'Digite o código e sua nova senha'
                : 'Enter the code and your new password'
              : isPt
              ? 'Entre ou crie sua conta para jogar'
              : 'Sign in or create an account to play'}
          </p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 text-xs font-bold border-2 border-[#3e2226] flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'login' ? 'pixel-btn' : 'bg-[#e6d5b8] text-[#5c3a21]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isPt ? 'Entrar' : 'Sign In'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 text-xs font-bold border-2 border-[#3e2226] flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'register' ? 'pixel-btn' : 'bg-[#e6d5b8] text-[#5c3a21]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isPt ? 'Criar Conta' : 'Create Account'}</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="font-sans flex flex-col gap-3">
          {mode === 'login' || mode === 'register' || mode === 'forgot' ? (
            <>
              {mode === 'register' && (
                <label className="flex flex-col gap-1 text-xs font-bold text-[#3e2226]">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {isPt ? 'Usuário / Nick' : 'Username / Nick'}
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={14}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={isPt ? 'Seu nick no jogo' : 'Your in-game nick'}
                    className="font-sans border-2 border-[#3e2226] bg-[#fff8e7] px-3 py-2 text-sm text-[#3e2226] outline-none"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1 text-xs font-bold text-[#3e2226]">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {isPt ? 'E-mail' : 'Email'}
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="font-sans border-2 border-[#3e2226] bg-[#fff8e7] px-3 py-2 text-sm text-[#3e2226] outline-none"
                />
              </label>

              {mode !== 'forgot' && (
                <label className="flex flex-col gap-1 text-xs font-bold text-[#3e2226]">
                  <span className="flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5" />
                    {isPt ? 'Senha (mín. 6 caracteres)' : 'Password (min. 6 chars)'}
                  </span>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="font-sans w-full border-2 border-[#3e2226] bg-[#fff8e7] px-3 py-2 pr-10 text-sm text-[#3e2226] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 text-[#5c3a21] hover:text-[#3e2226] cursor-pointer"
                      title={
                        showPassword
                          ? isPt
                            ? 'Ocultar senha'
                            : 'Hide password'
                          : isPt
                          ? 'Mostrar senha'
                          : 'Show password'
                      }
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              )}

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError(null);
                    setInfo(null);
                  }}
                  className="self-end text-xs font-bold text-[#6b3e2e] underline hover:text-[#3e2226] cursor-pointer"
                >
                  {isPt ? 'Esqueceu a senha?' : 'Forgot password?'}
                </button>
              )}
            </>
          ) : (
            <>
              <label className="flex flex-col gap-1 text-xs font-bold text-[#3e2226]">
                <span>
                  {isPt ? `Código enviado para ${email}` : `Code sent to ${email}`}
                </span>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="font-sans border-2 border-[#3e2226] bg-[#fff8e7] px-3 py-2 text-center text-lg font-bold tracking-[0.4em] text-[#3e2226] outline-none"
                />
              </label>

              {mode === 'reset' && (
                <label className="flex flex-col gap-1 text-xs font-bold text-[#3e2226]">
                  <span className="flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5" />
                    {isPt ? 'Nova senha (mín. 6 caracteres)' : 'New password (min. 6 chars)'}
                  </span>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="font-sans w-full border-2 border-[#3e2226] bg-[#fff8e7] px-3 py-2 pr-10 text-sm text-[#3e2226] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 text-[#5c3a21] hover:text-[#3e2226] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              )}
            </>
          )}

          {info && (
            <div className="rounded border-2 border-[#295e3a] bg-[#dcfce7] p-2 text-xs font-bold text-[#14532d]">
              {info}
            </div>
          )}

          {error && (
            <div className="rounded border-2 border-[#852844] bg-[#ffe4e6] p-2 text-xs font-bold text-[#881337]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="pixel-btn font-sans py-2.5 text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            {loading
              ? isPt
                ? 'Aguarde...'
                : 'Please wait...'
              : mode === 'register'
              ? isPt
                ? 'Criar Conta e Entrar'
                : 'Create Account & Play'
              : mode === 'verify'
              ? isPt
                ? 'Confirmar Código'
                : 'Verify Code'
              : mode === 'forgot'
              ? isPt
                ? 'Enviar Código de Recuperação'
                : 'Send Reset Code'
              : mode === 'reset'
              ? isPt
                ? 'Salvar Nova Senha e Entrar'
                : 'Save New Password & Play'
              : isPt
              ? 'Entrar no Jogo'
              : 'Enter Game'}
          </button>

          {(mode === 'verify' || mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className="text-xs font-bold text-[#6b3e2e] underline cursor-pointer"
            >
              {isPt ? 'Voltar para o login' : 'Back to sign in'}
            </button>
          )}
        </form>

        {import.meta.env.DEV && (
          <button
            type="button"
            onClick={() => {
              const devSession = { email: 'dev@local.test', username: 'DevPlayer', token: 'dev-local' };
              saveAuthSession(devSession);
              onAuthenticated(devSession);
            }}
            className="border border-dashed border-[#6b3e2e] py-1.5 text-[11px] font-bold text-[#6b3e2e] hover:bg-[#f4e4c1] cursor-pointer"
          >
            {isPt ? 'Entrar em Modo Local (Dev)' : 'Continue in Local Dev Mode'}
          </button>
        )}
      </div>
    </div>
  );
}
