import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  ChannelLink,
  PageState,
  sanitizeExternalUrl,
} from '../data/links';

interface EditDrawerProps {
  isOpen: boolean;
  initialState: PageState;
  focusTargetId: string | null;
  onClose: () => void;
  onSave: (nextState: PageState) => void;
  onReset: () => void;
}

type EditorTab = 'links' | 'profile';

export const FEATURED_BUTTON_ID = '__featured__';

export function EditDrawer({
  isOpen,
  initialState,
  focusTargetId,
  onClose,
  onSave,
  onReset,
}: EditDrawerProps) {
  const [draft, setDraft] = useState<PageState>(initialState);
  const [activeTab, setActiveTab] = useState<EditorTab>('links');
  const urlInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (isOpen) {
      setDraft(initialState);
      setActiveTab('links');
    }
  }, [isOpen, initialState]);

  useEffect(() => {
    if (!isOpen || !focusTargetId) return;
    const timer = window.setTimeout(() => {
      const target = urlInputRefs.current[focusTargetId];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.focus();
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isOpen, focusTargetId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateChannel = (id: string, patch: Partial<ChannelLink>) => {
    setDraft((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) =>
        ch.id === id ? { ...ch, ...patch } : ch,
      ),
    }));
  };

  const moveChannel = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= draft.channels.length) return;
    setDraft((prev) => {
      const list = [...prev.channels];
      const [moved] = list.splice(index, 1);
      list.splice(nextIndex, 0, moved);
      return { ...prev, channels: list };
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave(draft);
  };

  const featuredHasInvalidUrl =
    draft.featuredButton.url.trim().length > 0 &&
    !sanitizeExternalUrl(draft.featuredButton.url);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-drawer-title"
    >
      <button
        type="button"
        aria-label="Fechar painel de edição"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-neutral-950 text-neutral-100 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <h2 id="edit-drawer-title" className="text-base font-semibold text-white">
            Editar página
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1 border-b border-white/10 px-6 py-3">
          <button
            type="button"
            onClick={() => setActiveTab('links')}
            className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'links'
                ? 'bg-white text-neutral-950'
                : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Links
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'profile'
                ? 'bg-white text-neutral-950'
                : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Perfil
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'profile' ? (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-medium text-neutral-300"
                >
                  Nome exibido
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={draft.profile.displayName}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, displayName: e.target.value },
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/40 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-handle"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    Rodapé (@)
                  </label>
                  <input
                    id="profile-handle"
                    type="text"
                    value={draft.profile.handle}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, handle: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/40 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-year"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    Ano
                  </label>
                  <input
                    id="profile-year"
                    type="text"
                    value={draft.profile.footerYear}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, footerYear: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-neutral-400">
                Cole o endereço completo (com https://) de cada botão e banner.
                As alterações ficam salvas neste navegador.
              </p>

              {/* Botão azul principal */}
              <div
                className={`rounded-2xl border p-4 ${
                  focusTargetId === FEATURED_BUTTON_ID
                    ? 'border-[#2896cb] bg-neutral-900'
                    : 'border-white/10 bg-neutral-900/60'
                }`}
              >
                <div className="text-sm font-semibold text-white">
                  Botão principal
                </div>
                <div className="mt-3 space-y-3">
                  <div>
                    <label
                      htmlFor="featured-label"
                      className="block text-xs text-neutral-400"
                    >
                      Texto do botão
                    </label>
                    <input
                      id="featured-label"
                      type="text"
                      value={draft.featuredButton.label}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          featuredButton: {
                            ...prev.featuredButton,
                            label: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="featured-url"
                      className="block text-xs text-neutral-400"
                    >
                      Link de destino
                    </label>
                    <input
                      ref={(el) => {
                        urlInputRefs.current[FEATURED_BUTTON_ID] = el;
                      }}
                      id="featured-url"
                      type="url"
                      placeholder="https://t.me/..."
                      value={draft.featuredButton.url}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          featuredButton: {
                            ...prev.featuredButton,
                            url: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-neutral-950 px-3 py-2 text-sm text-white placeholder-neutral-600 focus:border-white/40 focus:outline-none"
                    />
                    {featuredHasInvalidUrl && (
                      <p className="mt-1 text-xs text-amber-300">
                        Informe um endereço válido iniciando com https:// ou
                        http://
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Banners */}
              {draft.channels.map((channel, index) => {
                const hasInvalidUrl =
                  channel.url.trim().length > 0 &&
                  !sanitizeExternalUrl(channel.url);

                return (
                  <div
                    key={channel.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      focusTargetId === channel.id
                        ? 'border-white/40 bg-neutral-900'
                        : 'border-white/10 bg-neutral-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-white">
                        {channel.title}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveChannel(index, -1)}
                          disabled={index === 0}
                          aria-label={`Mover ${channel.title} para cima`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveChannel(index, 1)}
                          disabled={index === draft.channels.length - 1}
                          aria-label={`Mover ${channel.title} para baixo`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateChannel(channel.id, {
                              visible: !channel.visible,
                            })
                          }
                          aria-label={
                            channel.visible
                              ? `Ocultar ${channel.title}`
                              : `Exibir ${channel.title}`
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          {channel.visible ? (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <label
                        htmlFor={`url-${channel.id}`}
                        className="block text-xs text-neutral-400"
                      >
                        Link de destino
                      </label>
                      <input
                        ref={(el) => {
                          urlInputRefs.current[channel.id] = el;
                        }}
                        id={`url-${channel.id}`}
                        type="url"
                        placeholder="https://..."
                        value={channel.url}
                        onChange={(e) =>
                          updateChannel(channel.id, { url: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-neutral-950 px-3 py-2 text-sm text-white placeholder-neutral-600 focus:border-white/40 focus:outline-none"
                      />
                      {hasInvalidUrl && (
                        <p className="mt-1 text-xs text-amber-300">
                          Informe um endereço válido iniciando com https:// ou
                          http://
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar padrão</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-xl bg-white px-5 py-2 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
            >
              Salvar
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
