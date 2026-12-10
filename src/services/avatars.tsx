import React, { useState } from 'react';
import { KID_AVATARS, KID_AVATARS_BASE } from '../config/kidAvatars';

export interface AvatarOption {
  id: string;
  label: string;
  /** URL vinda do banco de dados quando disponível */
  imageUrl?: string;
  bgTone: string;
  fgTone: string;
  accentTone: string;
}

/**
 * Catálogo extensível de avatares.
 * Quando as imagens estiverem no banco de dados, basta popular/mesclar `imageUrl`
 * mantendo o mesmo `id` ou novos IDs — o componente <AvatarDisplay /> prioriza `imageUrl`
 * e usa a ilustração SVG como fallback automático.
 */
/** Avatares antigos (ilustrações SVG). Não aparecem para escolha, mas continuam
 * sendo exibidos para quem já tinha um deles salvo no perfil. */
export const LEGACY_AVATARS: AvatarOption[] = [
  {
    id: 'av_urso',
    label: 'Ursinho',
    bgTone: 'rgba(245, 158, 11, 0.16)',
    fgTone: '#f59e0b',
    accentTone: '#fde68a',
  },
  {
    id: 'av_lua',
    label: 'Lua Sereno',
    bgTone: 'rgba(99, 102, 241, 0.18)',
    fgTone: '#818cf8',
    accentTone: '#c7d2fe',
  },
  {
    id: 'av_sol',
    label: 'Sol Alegre',
    bgTone: 'rgba(251, 146, 60, 0.18)',
    fgTone: '#fb923c',
    accentTone: '#fed7aa',
  },
  {
    id: 'av_coracao',
    label: 'Afeto',
    bgTone: 'rgba(244, 63, 94, 0.16)',
    fgTone: '#fb7185',
    accentTone: '#fecdd3',
  },
  {
    id: 'av_nuvem',
    label: 'Nuvem Doce',
    bgTone: 'rgba(56, 189, 248, 0.18)',
    fgTone: '#38bdf8',
    accentTone: '#bae6fd',
  },
  {
    id: 'av_folha',
    label: 'Natureza',
    bgTone: 'rgba(16, 185, 129, 0.16)',
    fgTone: '#34d399',
    accentTone: '#a7f3d0',
  },
  {
    id: 'av_estrela',
    label: 'Estrelinha',
    bgTone: 'rgba(168, 85, 247, 0.18)',
    fgTone: '#c084fc',
    accentTone: '#e9d5ff',
  },
  {
    id: 'av_bebe',
    label: 'Bebê',
    bgTone: 'rgba(20, 184, 166, 0.18)',
    fgTone: '#2dd4bf',
    accentTone: '#99f6e4',
  },
];

/** Avatares disponíveis para escolha: as imagens "kid" (ver src/config/kidAvatars.ts). */
export const AVATAR_CATALOG: AvatarOption[] = KID_AVATARS.map((k) => ({
  id: k.id,
  label: k.label,
  imageUrl: `${KID_AVATARS_BASE}${k.file}`,
  bgTone: 'var(--color-secondary-elevated)',
  fgTone: 'var(--color-card-text)',
  accentTone: 'var(--color-accent)',
}));

/** Avatar usado quando o usuário ainda não escolheu. */
export const DEFAULT_AVATAR_ID = AVATAR_CATALOG[0].id;

export function getAvatarById(avatarId?: string): AvatarOption {
  return (
    AVATAR_CATALOG.find((a) => a.id === avatarId) ||
    LEGACY_AVATARS.find((a) => a.id === avatarId) ||
    AVATAR_CATALOG[0]
  );
}

const AvatarVectorIllustration: React.FC<{ option: AvatarOption; className?: string }> = ({
  option,
  className = 'w-3/5 h-3/5',
}) => {
  switch (option.id) {
    case 'av_urso':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="14" cy="15" r="6" fill={option.fgTone} />
          <circle cx="34" cy="15" r="6" fill={option.fgTone} />
          <circle cx="24" cy="26" r="14" fill={option.fgTone} />
          <ellipse cx="24" cy="30" rx="6.5" ry="5" fill={option.accentTone} />
          <circle cx="19" cy="23" r="1.8" fill="#0f172a" />
          <circle cx="29" cy="23" r="1.8" fill="#0f172a" />
          <ellipse cx="24" cy="28.5" rx="2.3" ry="1.6" fill="#0f172a" />
        </svg>
      );
    case 'av_lua':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M31.5 34.5C23.5 34.5 17 28 17 20C17 15.8 18.8 12 21.7 9.4C14.7 10.6 9.5 16.7 9.5 24C9.5 32.3 16.2 39 24.5 39C30.4 39 35.5 35.6 38 30.6C36.1 33 33.9 34.5 31.5 34.5Z"
            fill={option.fgTone}
          />
          <circle cx="33" cy="15" r="2.2" fill={option.accentTone} />
          <circle cx="38" cy="21" r="1.5" fill={option.accentTone} />
        </svg>
      );
    case 'av_sol':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="10" fill={option.fgTone} />
          <path
            d="M24 7V11M24 37V41M7 24H11M37 24H41M12 12L14.8 14.8M33.2 33.2L36 36M36 12L33.2 14.8M14.8 33.2L12 36"
            stroke={option.accentTone}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'av_coracao':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 39.5C24 39.5 9 30.2 9 19.3C9 14.2 13 10.5 17.8 10.5C20.7 10.5 22.8 12 24 14C25.2 12 27.3 10.5 30.2 10.5C35 10.5 39 14.2 39 19.3C39 30.2 24 39.5 24 39.5Z"
            fill={option.fgTone}
          />
          <circle cx="17.5" cy="17.5" r="2.5" fill={option.accentTone} opacity="0.8" />
        </svg>
      );
    case 'av_nuvem':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M15 34H34C37.9 34 41 30.9 41 27C41 23.4 38.3 20.5 34.8 20.1C33.6 14.9 29 11 23.5 11C17.1 11 12 16.1 12 22.5C12 22.9 12 23.3 12.1 23.7C9.2 24.6 7 27.3 7 30.5C7 32.4 8.6 34 10.5 34H15Z"
            fill={option.fgTone}
          />
          <circle cx="19" cy="25" r="1.5" fill="#0f172a" />
          <circle cx="29" cy="25" r="1.5" fill="#0f172a" />
          <path d="M21.5 28.5C22.8 29.8 25.2 29.8 26.5 28.5" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'av_folha':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M36 12C22 12 12 20.5 12 33.5C12 34.5 12.1 35.4 12.3 36.2C25 36 36 27 36 12Z"
            fill={option.fgTone}
          />
          <path d="M12 36C18 29 24 23 32 16" stroke={option.accentTone} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'av_estrela':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 8L28.6 17.5L39 19L31.5 26.3L33.3 36.7L24 31.8L14.7 36.7L16.5 26.3L9 19L19.4 17.5L24 8Z"
            fill={option.fgTone}
          />
          <circle cx="24" cy="22.5" r="3" fill={option.accentTone} />
        </svg>
      );
    case 'av_bebe':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="13.5" fill={option.fgTone} />
          <path
            d="M24 11.5C24 8.8 26.2 7 28.5 7.5C26.7 9 26.2 10.5 26.5 12"
            stroke={option.accentTone}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="19" cy="24" r="1.8" fill="#0f172a" />
          <circle cx="29" cy="24" r="1.8" fill="#0f172a" />
          <path d="M20.5 29C22.2 31 25.8 31 27.5 29" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};

interface AvatarDisplayProps {
  avatarId?: string;
  avatarUrl?: string;
  alt?: string;
  sizeClassName?: string;
  className?: string;
}

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  avatarId,
  avatarUrl,
  alt = 'Avatar do perfil',
  sizeClassName = 'w-11 h-11',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const option = getAvatarById(avatarId);
  // Avatar do catálogo: usa sempre o arquivo atual (a imagem pode ser trocada na pasta).
  // URL salva só vale para avatares fora do catálogo (ex.: foto vinda do servidor).
  const isCatalog = option.id === avatarId && !!option.imageUrl;
  const resolvedUrl = isCatalog ? option.imageUrl : avatarUrl || option.imageUrl;

  if (resolvedUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClassName} rounded-full overflow-hidden flex items-center justify-center shrink-0 ${className}`}
        style={{ backgroundColor: option.bgTone }}
      >
        <img
          src={resolvedUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClassName} rounded-full flex items-center justify-center shrink-0 ${className}`}
      style={{ backgroundColor: option.bgTone }}
      aria-label={alt}
    >
      <AvatarVectorIllustration option={option} />
    </div>
  );
};
