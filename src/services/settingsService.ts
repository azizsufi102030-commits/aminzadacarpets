/**
 * AMINZADA CARPETS — Live Store Settings & Hero Banner Adapter
 *
 * Reads/caches editable business contact info and homepage hero settings from
 * Firestore `/settings/storefront`, falling back cleanly to `BUSINESS_CONFIG`.
 */

import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { BUSINESS_CONFIG } from '../config/business';
import { StoreSettings } from '../types';

export const DEFAULT_HERO_SETTINGS = {
  heroEyebrow: BUSINESS_CONFIG.brandPositioning,
  heroHeading: 'Timeless Carpets.',
  heroHeadingAccent: 'Enduring Heritage.',
  heroSubheading:
    'Discover the patterns, colors, and textures that bring character to extraordinary spaces. Explore a curated presentation of rugs and carpets inspired by the richness of traditional design and the art of living well.',
  heroImageUrl: '/assets/aistudio/homepage_hero_showcase_image_b47979ab.webp',
  heroPrimaryCtaLabel: 'Explore Our Collections',
  heroSecondaryCtaLabel: 'Wholesale Inquiries',
};

export interface EffectiveStoreSettings extends Required<Omit<StoreSettings, 'updatedAt'>> {
  whatsappBaseUrl: string;
  updatedAt?: string;
}

const CACHE_KEY = 'aminzada_cached_settings';

function normalizeSettings(partial?: Partial<StoreSettings> | null): EffectiveStoreSettings {
  const whatsappDisplay = partial?.whatsappDisplay?.trim() || BUSINESS_CONFIG.whatsappDisplay;
  const whatsappDigits =
    (partial?.whatsappDigits || whatsappDisplay).replace(/[^\d]/g, '') ||
    BUSINESS_CONFIG.whatsappDigits;
  const telephoneDisplay = partial?.telephoneDisplay?.trim() || BUSINESS_CONFIG.telephoneDisplay;
  const telephoneDial =
    partial?.telephoneDial?.trim() ||
    telephoneDisplay.replace(/[^+\d]/g, '') ||
    BUSINESS_CONFIG.telephoneDial;
  const email = partial?.email?.trim() || BUSINESS_CONFIG.email;
  const instagramUrl = partial?.instagramUrl?.trim() || BUSINESS_CONFIG.instagramUrl;
  const facebookUrl = partial?.facebookUrl?.trim() || BUSINESS_CONFIG.facebookUrl;

  return {
    whatsappDisplay,
    whatsappDigits,
    whatsappBaseUrl: `https://wa.me/${whatsappDigits}`,
    telephoneDisplay,
    telephoneDial,
    email,
    instagramUrl,
    facebookUrl,
    heroEyebrow: partial?.heroEyebrow?.trim() || DEFAULT_HERO_SETTINGS.heroEyebrow,
    heroHeading: partial?.heroHeading?.trim() || DEFAULT_HERO_SETTINGS.heroHeading,
    heroHeadingAccent:
      partial?.heroHeadingAccent?.trim() || DEFAULT_HERO_SETTINGS.heroHeadingAccent,
    heroSubheading: partial?.heroSubheading?.trim() || DEFAULT_HERO_SETTINGS.heroSubheading,
    heroImageUrl: partial?.heroImageUrl?.trim() || DEFAULT_HERO_SETTINGS.heroImageUrl,
    heroPrimaryCtaLabel:
      partial?.heroPrimaryCtaLabel?.trim() || DEFAULT_HERO_SETTINGS.heroPrimaryCtaLabel,
    heroSecondaryCtaLabel:
      partial?.heroSecondaryCtaLabel?.trim() || DEFAULT_HERO_SETTINGS.heroSecondaryCtaLabel,
    updatedAt: partial?.updatedAt,
  };
}

class StoreSettingsRepository {
  private settings: EffectiveStoreSettings;
  private listeners: Set<() => void> = new Set();
  private initialized = false;

  constructor() {
    let cached: Partial<StoreSettings> | null = null;
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(CACHE_KEY);
        if (raw) cached = JSON.parse(raw);
      } catch {
        // ignore cache parse errors
      }
    }
    this.settings = normalizeSettings(cached);

    if (typeof window !== 'undefined') {
      this.initFirestoreListener();
    }
  }

  private initFirestoreListener() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      const ref = doc(db, 'settings', 'storefront');
      onSnapshot(
        ref,
        (snap) => {
          const data = snap.exists() ? (snap.data() as Partial<StoreSettings>) : null;
          this.settings = normalizeSettings(data);
          try {
            window.localStorage.setItem(CACHE_KEY, JSON.stringify(data || {}));
          } catch {
            // ignore quota errors
          }
          this.notify();
        },
        (error) => {
          console.warn('Firestore settings listener:', error.message);
        }
      );
    } catch (err) {
      console.warn('Could not attach settings listener:', err);
    }
  }

  private notify() {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch (e) {
        console.error('Error in settings listener:', e);
      }
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getEffective(): EffectiveStoreSettings {
    return this.settings;
  }

  public async save(next: StoreSettings): Promise<EffectiveStoreSettings> {
    const cleanDigits = (next.whatsappDigits || next.whatsappDisplay).replace(/[^\d]/g, '');
    const cleanDial = (next.telephoneDial || next.telephoneDisplay).replace(/[^+\d]/g, '');
    const payload: StoreSettings = {
      whatsappDisplay: next.whatsappDisplay.trim(),
      whatsappDigits: cleanDigits,
      telephoneDisplay: next.telephoneDisplay.trim(),
      telephoneDial: cleanDial,
      email: next.email.trim(),
      instagramUrl: (next.instagramUrl || '').trim(),
      facebookUrl: (next.facebookUrl || '').trim(),
      heroEyebrow: (next.heroEyebrow || '').trim(),
      heroHeading: (next.heroHeading || '').trim(),
      heroHeadingAccent: (next.heroHeadingAccent || '').trim(),
      heroSubheading: (next.heroSubheading || '').trim(),
      heroImageUrl: (next.heroImageUrl || '').trim(),
      heroPrimaryCtaLabel: (next.heroPrimaryCtaLabel || '').trim(),
      heroSecondaryCtaLabel: (next.heroSecondaryCtaLabel || '').trim(),
      updatedAt: new Date().toISOString(),
    };

    this.settings = normalizeSettings(payload);
    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    this.notify();

    try {
      await setDoc(doc(db, 'settings', 'storefront'), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/storefront');
    }

    return this.settings;
  }
}

export const storeSettingsService = new StoreSettingsRepository();

export function getEffectiveStoreSettings(): EffectiveStoreSettings {
  return storeSettingsService.getEffective();
}

export function useStoreSettings(): EffectiveStoreSettings {
  const [settings, setSettings] = useState<EffectiveStoreSettings>(() =>
    storeSettingsService.getEffective()
  );

  useEffect(() => {
    setSettings(storeSettingsService.getEffective());
    return storeSettingsService.subscribe(() => {
      setSettings(storeSettingsService.getEffective());
    });
  }, []);

  return settings;
}
