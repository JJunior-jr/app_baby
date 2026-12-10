import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { KID_AVATARS, getAvatarVideo } from './kidAvatars';
import { AVATAR_CATALOG, getAvatarById, DEFAULT_AVATAR_ID } from '../services/avatars';

describe('avatares kid', () => {
  it('cada avatar da lista tem o arquivo na pasta public/avatars/kids', () => {
    for (const a of KID_AVATARS) {
      expect(existsSync(resolve(__dirname, '../../public/avatars/kids', a.file)), a.file).toBe(true);
    }
  });

  it('ids únicos e catálogo igual à lista', () => {
    expect(new Set(KID_AVATARS.map((a) => a.id)).size).toBe(KID_AVATARS.length);
    expect(AVATAR_CATALOG.map((a) => a.id)).toEqual(KID_AVATARS.map((a) => a.id));
    expect(DEFAULT_AVATAR_ID).toBe(KID_AVATARS[0].id);
  });

  it('quem tinha avatar antigo continua vendo o seu', () => {
    expect(getAvatarById('av_urso').id).toBe('av_urso');
    expect(getAvatarById('id-inexistente').id).toBe(DEFAULT_AVATAR_ID);
  });
});

describe('vídeos dos avatares', () => {
  it('todo vídeo configurado tem o arquivo (e a capa) em public/videos/kids', () => {
    for (const a of KID_AVATARS) {
      for (const v of Object.values(a.videos ?? {})) {
        if (!v) continue;
        expect(existsSync(resolve(__dirname, '../../public/videos/kids', v.src)), v.src).toBe(true);
        if (v.poster) expect(existsSync(resolve(__dirname, '../../public/videos/kids', v.poster)), v.poster).toBe(true);
      }
    }
  });

  it('quem não tem vídeo configurado recebe null e URLs seguem a pasta pública', () => {
    for (const a of KID_AVATARS) {
      if (!a.videos?.afterChoice) {
        expect(getAvatarVideo(a.id, 'afterChoice')).toBeNull();
      } else {
        expect(getAvatarVideo(a.id, 'afterChoice')?.src).toContain(a.videos.afterChoice.src);
      }
      if (!a.videos?.onboardingEnd) {
        expect(getAvatarVideo(a.id, 'onboardingEnd')).toBeNull();
      } else {
        expect(getAvatarVideo(a.id, 'onboardingEnd')?.src).toContain(a.videos.onboardingEnd.src);
      }
    }
    expect(getAvatarVideo('id-inexistente', 'afterChoice')).toBeNull();
  });
});
