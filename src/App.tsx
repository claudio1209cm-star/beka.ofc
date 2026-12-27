/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { ChannelCard } from './components/ChannelCard';
import { EditDrawer, FEATURED_BUTTON_ID } from './components/EditDrawer';
import {
  DEFAULT_PAGE_STATE,
  PageState,
  STORAGE_KEY,
  loadPageState,
  sanitizeExternalUrl,
} from './data/links';

function TelegramPlaneIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M21.94 4.33a1.2 1.2 0 0 0-1.6-.96L2.88 10.1a1.1 1.1 0 0 0 .06 2.08l4.53 1.56 1.75 5.45a1 1 0 0 0 1.66.4l2.58-2.46 4.65 3.42a1.2 1.2 0 0 0 1.88-.73l2.95-14.5a1.2 1.2 0 0 0-.01-.99ZM9.5 13.4l8.36-5.28-6.48 6.95-.25 3.23-1.63-4.9Z" />
    </svg>
  );
}

export default function App() {
  const [pageState, setPageState] = useState<PageState>(() => loadPageState());
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [focusTargetId, setFocusTargetId] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pageState));
    } catch {
      // Ignora erro de quota ou modo privado
    }
  }, [pageState]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const visibleChannels = useMemo(
    () => pageState.channels.filter((ch) => ch.visible),
    [pageState.channels],
  );

  const featuredHref = sanitizeExternalUrl(pageState.featuredButton.url);

  const openEditorFor = (targetId: string | null) => {
    setFocusTargetId(targetId);
    setIsEditorOpen(true);
  };

  const handleSave = (nextState: PageState) => {
    setPageState(nextState);
    setIsEditorOpen(false);
    setFocusTargetId(null);
    setToastMessage('Alterações salvas');
  };

  const handleReset = () => {
    setPageState(DEFAULT_PAGE_STATE);
    setIsEditorOpen(false);
    setFocusTargetId(null);
    setToastMessage('Configuração padrão restaurada');
  };

  const featuredButtonClass =
    'mt-4 inline-flex h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#2496cb] px-6 text-[15px] font-bold tracking-[0.04em] text-white uppercase shadow-[0_8px_22px_rgba(0,0,0,0.3)] transition-[background-color,transform] duration-150 ease-out hover:scale-[1.01] hover:bg-[#1e84b5] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-neutral-950 text-white">
      {/* Fundo com foto da praia e sobreposição escura suave */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        {!bgFailed && (
          <img
            src={pageState.profile.backgroundUrl}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="h-full w-full scale-[1.03] object-cover object-center blur-[2px]"
          />
        )}
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Coluna central igual às capturas de tela */}
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[460px] flex-col items-center px-4 pt-6 pb-8">
        <div className="h-[112px] w-[112px] shrink-0 overflow-hidden rounded-full border-[3px] border-white/95 bg-neutral-800 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          {!avatarFailed ? (
            <img
              src={pageState.profile.avatarUrl}
              alt={pageState.profile.displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-neutral-800 text-3xl font-semibold text-white">
              {pageState.profile.displayName.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>

        <h1 className="mt-2.5 text-center font-display text-[52px] leading-[1.05] text-[#f79a4c] drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-[56px]">
          {pageState.profile.displayName}
        </h1>

        {featuredHref ? (
          <a
            href={featuredHref}
            target="_blank"
            rel="noopener noreferrer"
            className={featuredButtonClass}
          >
            <TelegramPlaneIcon className="h-4 w-4 shrink-0" />
            <span>{pageState.featuredButton.label}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => openEditorFor(FEATURED_BUTTON_ID)}
            className={featuredButtonClass}
          >
            <TelegramPlaneIcon className="h-4 w-4 shrink-0" />
            <span>{pageState.featuredButton.label}</span>
          </button>
        )}

        <div className="mt-4 flex w-full flex-col gap-3.5">
          {visibleChannels.map((channel) => (
            <ChannelCard
              key={channel.id}
              channel={channel}
              onConfigure={(id) => openEditorFor(id)}
            />
          ))}
        </div>

        <footer className="mt-6 text-center text-[11px] font-bold tracking-[0.08em] text-white/95 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
          {pageState.profile.handle} · {pageState.profile.footerYear}
        </footer>
      </main>

      {/* Atalho discreto para configurar os links */}
      <button
        type="button"
        onClick={() => openEditorFor(null)}
        aria-label="Editar links da página"
        title="Editar links"
        className="fixed right-4 bottom-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/75 backdrop-blur-md transition-colors duration-150 hover:bg-black/75 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>

      <EditDrawer
        isOpen={isEditorOpen}
        initialState={pageState}
        focusTargetId={focusTargetId}
        onClose={() => {
          setIsEditorOpen(false);
          setFocusTargetId(null);
        }}
        onSave={handleSave}
        onReset={handleReset}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-neutral-900/95 px-4 py-2 text-sm font-medium text-white shadow-xl backdrop-blur-md"
        >
          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
