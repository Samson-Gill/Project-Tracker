import { create } from 'zustand';

interface BreadcrumbState {
  overrides: Record<string, string>;
  setOverride: (segment: string, label: string) => void;
  clearOverride: (segment: string) => void;
}

export const useBreadcrumbStore = create<BreadcrumbState>((set) => ({
  overrides: {},
  setOverride: (segment, label) =>
    set((state) => ({
      overrides: { ...state.overrides, [segment]: label },
    })),
  clearOverride: (segment) =>
    set((state) => {
      const nextOverrides = { ...state.overrides };
      delete nextOverrides[segment];
      return { overrides: nextOverrides };
    }),
}));
