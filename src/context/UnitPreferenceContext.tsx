/**
 * AMINZADA CARPETS — Dimension Unit Preference & Size Guide Context
 *
 * Persists the shopper's preferred unit (`cm` or `ft`) in localStorage
 * and coordinates the Interactive Rug Size Guide modal across pages.
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DimensionUnit, RoomGuideId } from '../utils/dimensions';

const STORAGE_KEY = 'aminzada_dimension_unit';

interface UnitPreferenceContextValue {
  unit: DimensionUnit;
  setUnit: (next: DimensionUnit) => void;
  toggleUnit: () => void;
  isSizeGuideOpen: boolean;
  initialRoom: RoomGuideId;
  openSizeGuide: (room?: RoomGuideId) => void;
  closeSizeGuide: () => void;
}

const UnitPreferenceContext = createContext<UnitPreferenceContextValue>({
  unit: 'cm',
  setUnit: () => {},
  toggleUnit: () => {},
  isSizeGuideOpen: false,
  initialRoom: 'living',
  openSizeGuide: () => {},
  closeSizeGuide: () => {},
});

function readStoredUnit(): DimensionUnit {
  if (typeof window === 'undefined') return 'cm';
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'ft' ? 'ft' : 'cm';
  } catch {
    return 'cm';
  }
}

export function UnitPreferenceProvider({ children }: { children: React.ReactNode }) {
  const [unit, setUnitState] = useState<DimensionUnit>(() => readStoredUnit());
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [initialRoom, setInitialRoom] = useState<RoomGuideId>('living');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, unit);
    } catch {
      // ignore storage errors
    }
  }, [unit]);

  const setUnit = useCallback((next: DimensionUnit) => {
    setUnitState(next);
  }, []);

  const toggleUnit = useCallback(() => {
    setUnitState((prev) => (prev === 'cm' ? 'ft' : 'cm'));
  }, []);

  const openSizeGuide = useCallback((room: RoomGuideId = 'living') => {
    setInitialRoom(room);
    setIsSizeGuideOpen(true);
  }, []);

  const closeSizeGuide = useCallback(() => {
    setIsSizeGuideOpen(false);
  }, []);

  return (
    <UnitPreferenceContext.Provider
      value={{
        unit,
        setUnit,
        toggleUnit,
        isSizeGuideOpen,
        initialRoom,
        openSizeGuide,
        closeSizeGuide,
      }}
    >
      {children}
    </UnitPreferenceContext.Provider>
  );
}

export function useUnitPreference() {
  return useContext(UnitPreferenceContext);
}
