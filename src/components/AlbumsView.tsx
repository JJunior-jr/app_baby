import React, { useState, useRef } from 'react';
import {
  Images,
  Plus,
  Share2,
  Trash2,
  ChevronLeft,
  X,
  Camera,
  ImageOff,
  Lock,
} from 'lucide-react';
import { AlbumPhoto, PhotoAlbum } from '../types';
import { ConfirmFromRequest, ConfirmRequest } from './modals/ConfirmDialog';
import { Button } from './ui';

interface AlbumsViewProps {
  albums: PhotoAlbum[];
  readOnly?: boolean;
  babyName?: string;
  maxAlbums?: number | null;
  onCreateAlbum?: (title: string, description: string) => { album?: PhotoAlbum; error?: string };
  onDeleteAlbum?: (albumId: string) => void;
  onAddPhoto?: (albumId: string, photo: Omit<AlbumPhoto, 'id' | 'albumId'>) => void;
  onDeletePhoto?: (albumId: string, photoId: string) => void;
  onShareSpecificAlbum?: (albumId: string) => void;
  onRequireUpgrade?: () => void;
  authorName?: string;
}

export const AlbumsView: React.FC<AlbumsViewProps> = ({
  albums,
  readOnly = false,
  babyName = 'bebê',
  maxAlbums = null,
  onCreateAlbum,
  onDeleteAlbum,
  onAddPhoto,
  onDeletePhoto,
  onShareSpecificAlbum,
  onRequireUpgrade,
  authorName = 'Papai & Mamãe',
}) => {
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(
    albums.length === 1 && readOnly ? albums[0].id : null
  );
  const [isCreatingAlbum, setIsCreatingAlbum] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [albumError, setAlbumError] = useState<string | null>(null);

  const [lightboxPhoto, setLightboxPhoto] = useState<AlbumPhoto | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [photoCaption, setPhotoCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId) || null;
  const isAtLimit = maxAlbums !== null && albums.length >= maxAlbums;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateAlbum || !newTitle.trim()) return;
    const res = onCreateAlbum(newTitle, newDesc);
    if (res.error) {
      setAlbumError(res.error);
      return;
    }
    setAlbumError(null);
    setNewTitle('');
    setNewDesc('');
    setIsCreatingAlbum(false);
    if (res.album) {
      setSelectedAlbumId(res.album.id);
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedAlbum || !onAddPhoto) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      onAddPhoto(selectedAlbum.id, {
        imageUrl: result,
        caption:
          photoCaption.trim() ||
          `Momento especial ${babyName.toLowerCase() === 'bebê' ? 'do bebê' : `de ${babyName}`}`,
        takenAt: new Date().toISOString().slice(0, 10),
        createdBy: authorName,
      });
      setPhotoCaption('');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  // Detail View of a single Album
  if (selectedAlbum) {
    return (
      <>
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-4 pt-2 pb-6 space-y-4 no-scrollbar">
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedAlbumId(null)}
            className="min-h-[44px] px-3 rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Álbuns</span>
          </button>

          {!readOnly && onShareSpecificAlbum && (
            <button
              type="button"
              onClick={() => onShareSpecificAlbum(selectedAlbum.id)}
              className="min-h-[44px] px-3.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartilhar álbum</span>
            </button>
          )}
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[var(--color-text-primary)] tracking-tight">{selectedAlbum.title}</h2>
          <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{selectedAlbum.description}</p>
          <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] tabular-nums pt-0.5">
            <span>{selectedAlbum.photos.length} {selectedAlbum.photos.length === 1 ? 'foto' : 'fotos'}</span>
            <span aria-hidden="true">·</span>
            <span>{readOnly ? 'Acesso compartilhado' : 'Álbum do bebê'}</span>
          </div>
        </div>

        {!readOnly && onAddPhoto && (
          <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3.5 space-y-2.5 text-[var(--color-card-text)]">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelected}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                placeholder="Legenda opcional para a próxima foto..."
                className="flex-1 min-w-0 bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-3.5 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4 text-[var(--color-accent-fg)]" />
                <span>Adicionar foto</span>
              </button>
            </div>
          </div>
        )}

        {selectedAlbum.photos.length === 0 ? (
          <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-8 text-center space-y-2 text-[var(--color-card-text)]">
            <Images className="w-8 h-8 text-[var(--color-card-text)]/60 mx-auto" />
            <p className="text-sm font-semibold text-[var(--color-card-text)]">Nenhuma foto neste álbum ainda</p>
            <p className="text-xs text-[var(--color-card-text)]/70">
              {readOnly
                ? 'Os pais ainda não adicionaram fotos neste álbum.'
                : 'Toque em "Adicionar foto" acima para guardar a primeira lembrança.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {selectedAlbum.photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] overflow-hidden flex flex-col text-[var(--color-card-text)]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="relative aspect-[4/3] w-full bg-[var(--color-dominant)] overflow-hidden cursor-pointer focus:outline-none"
                >
                  {failedImages[photo.id] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-3 text-[var(--color-text-secondary)] bg-[var(--color-dominant)]">
                      <ImageOff className="w-6 h-6 mb-1" />
                      <span className="text-xs text-center line-clamp-2">{photo.caption}</span>
                    </div>
                  ) : (
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(photo.id)}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  )}
                </button>
                <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                  <p className="text-xs font-medium text-[var(--color-card-text)] line-clamp-2 leading-snug">
                    {photo.caption}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[var(--color-card-text)]/70 tabular-nums pt-1">
                    <span>{photo.takenAt} · {photo.createdBy}</span>
                    {!readOnly && onDeletePhoto && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmRequest({
                            title: 'Remover foto?',
                            message: 'A foto será removida do álbum. Esta ação não pode ser desfeita.',
                            confirmLabel: 'Remover',
                            onConfirm: () => onDeletePhoto(selectedAlbum.id, photo.id),
                          })
                        }
                        aria-label="Remover foto"
                        className="p-1 text-[var(--color-card-text)]/70 hover:text-[var(--color-danger-fg)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lightbox */}
        {lightboxPhoto && (
          <div className="fixed inset-0 z-[70] bg-[var(--color-dominant)]/90 backdrop-blur-sm flex flex-col items-center justify-center p-4">
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Fechar foto"
              className="self-end mb-3 w-11 h-11 rounded-full bg-[var(--color-secondary)]/10 hover:bg-[var(--color-secondary)]/20 text-[var(--color-card-text)] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full max-w-md bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] overflow-hidden shadow-2xl text-[var(--color-card-text)]">
              <img
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.caption}
                referrerPolicy="no-referrer"
                className="w-full max-h-[60vh] object-contain bg-[var(--color-dominant)]"
              />
              <div className="p-4 space-y-1">
                <p className="text-sm font-semibold text-[var(--color-card-text)]">{lightboxPhoto.caption}</p>
                <p className="text-xs text-[var(--color-card-text)]/70 tabular-nums">
                  {lightboxPhoto.takenAt} · Enviada por {lightboxPhoto.createdBy}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
        <ConfirmFromRequest request={confirmRequest} onClose={() => setConfirmRequest(null)} />
      </>
    );
  }

  // Albums Grid View
  return (
    <>
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-4 pt-2 pb-6 space-y-4 no-scrollbar">
      <div className="flex items-center justify-between gap-2 pt-1">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-text-primary)] tracking-tight">
            {readOnly
              ? `Álbuns ${babyName.toLowerCase() === 'bebê' ? 'do bebê' : `de ${babyName}`}`
              : 'Álbuns de Fotos'}
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
            {albums.length} {albums.length === 1 ? 'álbum disponível' : 'álbuns disponíveis'}
            {maxAlbums !== null && !readOnly ? ` · Limite do pacote: ${maxAlbums}` : ''}
          </p>
        </div>

        {!readOnly && onCreateAlbum && (
          <button
            type="button"
            onClick={() => {
              if (isAtLimit && onRequireUpgrade) {
                onRequireUpgrade();
                return;
              }
              setIsCreatingAlbum((v) => !v);
            }}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition ${
              isAtLimit
                ? 'bg-[var(--color-warning)]/15 border border-[var(--color-warning)]/40 text-[var(--color-warning-fg)] hover:bg-[var(--color-warning)]/25'
                : 'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] shadow-sm'
            }`}
          >
            {isAtLimit ? <Lock className="w-3.5 h-3.5" /> : <Plus className="w-4 h-4" />}
            <span>{isAtLimit ? 'Limite atingido' : 'Novo álbum'}</span>
          </button>
        )}
      </div>

      {isCreatingAlbum && !readOnly && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-4 space-y-3 text-[var(--color-card-text)]"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--color-card-text)]/85 block">Nome do álbum</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex: Mesversário de 5 meses"
              className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--color-card-text)]/85 block">Descrição</label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Ex: Fotos com os avós no domingo"
              className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>
          {albumError && <p className="text-xs text-[var(--color-danger-fg)] font-medium">{albumError}</p>}
          <div className="flex items-center gap-2 pt-1">
            <Button variant="primary" size="sm"
              type="submit" className="flex-1"
            >
              Criar álbum
            </Button>
            <button
              type="button"
              onClick={() => {
                setIsCreatingAlbum(false);
                setAlbumError(null);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 border border-[var(--color-border)] text-[var(--color-card-text)] text-xs font-semibold cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {albums.length === 0 ? (
        <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-8 text-center space-y-2 text-[var(--color-card-text)]">
          <Images className="w-9 h-9 text-[var(--color-card-text)]/60 mx-auto" />
          <p className="text-sm font-bold text-[var(--color-card-text)]">Nenhum álbum liberado para este acesso</p>
          <p className="text-xs text-[var(--color-card-text)]/70">
            Solicite aos pais a liberação de um álbum no token de acesso.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {albums.map((album) => {
            const cover = album.coverUrl || album.photos[0]?.imageUrl;
            const totalPhotos = album.photos.length;
            return (
              <div
                key={album.id}
                className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] overflow-hidden flex flex-col shadow-sm text-[var(--color-card-text)]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedAlbumId(album.id)}
                  className="text-left cursor-pointer group focus:outline-none"
                >
                  <div className="relative aspect-[16/10] w-full bg-[var(--color-dominant)] overflow-hidden">
                    {cover && !failedImages[album.id] ? (
                      <img
                        src={cover}
                        alt={album.title}
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(album.id)}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[var(--color-text-secondary)]">
                        <Images className="w-8 h-8 mb-1" />
                        <span className="text-xs">Sem capa</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
                      <span className="text-sm font-bold text-[var(--color-card-text)] leading-tight line-clamp-1">
                        {album.title}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[var(--color-card-text)]/80 line-clamp-2">{album.description}</p>
                    <p className="text-xs text-[var(--color-card-text)]/65 mt-1 tabular-nums">
                      {totalPhotos} {totalPhotos === 1 ? 'foto' : 'fotos'} · Criado em {album.createdAt.slice(0, 10)}
                    </p>
                  </div>

                  {!readOnly && (
                    <div className="flex items-center gap-2 pt-1 border-t border-[var(--color-border)]">
                      {onShareSpecificAlbum && (
                        <button
                          type="button"
                          onClick={() => onShareSpecificAlbum(album.id)}
                          className="flex-1 min-h-[40px] px-3 rounded-xl bg-[var(--color-accent)]/15 hover:bg-[var(--color-accent)]/25 border border-[var(--color-accent)]/30 text-[var(--color-card-text)] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Compartilhar</span>
                        </button>
                      )}
                      {onDeleteAlbum && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmRequest({
                              title: 'Excluir álbum?',
                              message: `O álbum "${album.title}" e todas as fotos serão excluídos. Esta ação não pode ser desfeita.`,
                              confirmLabel: 'Excluir',
                              onConfirm: () => onDeleteAlbum(album.id),
                            })
                          }
                          aria-label="Excluir álbum"
                          className="min-h-[40px] px-3 rounded-xl bg-[var(--color-secondary-elevated)] hover:bg-[var(--color-danger)]/60 border border-[var(--color-border)] hover:border-[var(--color-danger)]/40 text-[var(--color-card-text)]/70 hover:text-[var(--color-danger-fg)] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
      <ConfirmFromRequest request={confirmRequest} onClose={() => setConfirmRequest(null)} />
    </>
  );
};
