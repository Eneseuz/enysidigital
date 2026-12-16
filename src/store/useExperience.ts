'use client';

import { create } from 'zustand';
import type { ServiceId } from '@/data/services';

export type Tier = 'high' | 'low';

type ExperienceState = {
  /** service under the pointer (or first-tapped on touch) */
  hovered: ServiceId | null;
  /** service whose info panel is open */
  active: ServiceId | null;
  /** service pre-selected in the contact form */
  formService: ServiceId | null;
  tier: Tier;
  sceneReady: boolean;
  webgl: boolean;
  /** true while a full-screen external experience is open — the globe stops rendering */
  paused: boolean;
  setPaused: (paused: boolean) => void;
  setHovered: (id: ServiceId | null) => void;
  open: (id: ServiceId) => void;
  close: () => void;
  setFormService: (id: ServiceId | null) => void;
  setTier: (tier: Tier) => void;
  setSceneReady: () => void;
  setWebgl: (ok: boolean) => void;
};

export const useExperience = create<ExperienceState>((set) => ({
  hovered: null,
  active: null,
  formService: null,
  tier: 'high',
  sceneReady: false,
  webgl: true,
  paused: false,
  setPaused: (paused) => set({ paused }),
  setHovered: (hovered) => set({ hovered }),
  open: (active) => set({ active, hovered: active }),
  close: () => set({ active: null, hovered: null }),
  setFormService: (formService) => set({ formService }),
  setTier: (tier) => set({ tier }),
  setSceneReady: () => set({ sceneReady: true }),
  setWebgl: (webgl) => set({ webgl }),
}));
