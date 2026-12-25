/**
 * AMINZADA CARPETS — Interactive Rug Size Guide Modal
 *
 * Helps buyers visualize standard carpet proportions in Living Rooms,
 * Dining Rooms, Bedrooms, and Hallways, toggle between cm / ft, and jump
 * straight to matching rugs in the catalog.
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Ruler, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useUnitPreference } from '../context/UnitPreferenceContext';
import { ROOM_SIZE_GUIDES, RoomGuideId } from '../utils/dimensions';
import { useRouter } from '../router/Router';

function RoomFloorPlanSvg({ roomId, activeLabel }: { roomId: RoomGuideId; activeLabel: string }) {
  return (
    <div className="bg-[#FAF8F3] border border-[#EED9B9] p-4 sm:p-5 rounded-xs flex flex-col items-center justify-center gap-2.5">
      <svg
        viewBox="0 0 320 200"
        className="w-full max-w-[300px] h-auto"
        role="img"
        aria-label={`${roomId} floor plan showing carpet placement proportion`}
      >
        {/* Room outline */}
        <rect x="8" y="8" width="304" height="184" fill="#FFFFFF" stroke="#EED9B9" strokeWidth="2" />

        {roomId === 'living' && (
          <>
            {/* Rug */}
            <rect x="52" y="54" width="216" height="114" fill="#5E0006" fillOpacity="0.12" stroke="#5E0006" strokeWidth="2" />
            <rect x="60" y="62" width="200" height="98" fill="none" stroke="#5E0006" strokeWidth="0.75" strokeDasharray="3 3" />
            {/* Sofa (front legs on rug) */}
            <rect x="86" y="34" width="148" height="42" rx="3" fill="#252321" />
            <rect x="86" y="34" width="148" height="11" rx="2" fill="#3D3835" />
            {/* Coffee Table */}
            <rect x="118" y="96" width="84" height="36" rx="2" fill="#EED9B9" stroke="#252321" strokeWidth="1" />
            {/* Side Armchairs */}
            <rect x="34" y="94" width="36" height="38" rx="3" fill="#77716B" />
            <rect x="250" y="94" width="36" height="38" rx="3" fill="#77716B" />
            <text x="160" y="156" textAnchor="middle" fontSize="9" fill="#5E0006" fontWeight="600" letterSpacing="1">
              {activeLabel}
            </text>
          </>
        )}

        {roomId === 'dining' && (
          <>
            {/* Rug */}
            <rect x="48" y="34" width="224" height="132" fill="#5E0006" fillOpacity="0.12" stroke="#5E0006" strokeWidth="2" />
            <rect x="56" y="42" width="208" height="116" fill="none" stroke="#5E0006" strokeWidth="0.75" strokeDasharray="3 3" />
            {/* Chairs top & bottom */}
            {[94, 146, 198].map((cx) => (
              <React.Fragment key={cx}>
                <rect x={cx} y="46" width="26" height="18" rx="2" fill="#77716B" />
                <rect x={cx} y="136" width="26" height="18" rx="2" fill="#77716B" />
              </React.Fragment>
            ))}
            {/* Chairs left & right */}
            <rect x="64" y="88" width="18" height="24" rx="2" fill="#77716B" />
            <rect x="238" y="88" width="18" height="24" rx="2" fill="#77716B" />
            {/* Table */}
            <rect x="86" y="68" width="148" height="64" rx="2" fill="#252321" />
            <text x="160" y="103" textAnchor="middle" fontSize="9" fill="#FAF8F3" fontWeight="600" letterSpacing="1">
              {activeLabel}
            </text>
          </>
        )}

        {roomId === 'bedroom' && (
          <>
            {/* Rug horizontally under lower 2/3 of bed */}
            <rect x="46" y="66" width="228" height="106" fill="#5E0006" fillOpacity="0.12" stroke="#5E0006" strokeWidth="2" />
            <rect x="54" y="74" width="212" height="90" fill="none" stroke="#5E0006" strokeWidth="0.75" strokeDasharray="3 3" />
            {/* Nightstands */}
            <rect x="64" y="28" width="28" height="26" rx="1" fill="#EED9B9" stroke="#77716B" strokeWidth="1" />
            <rect x="228" y="28" width="28" height="26" rx="1" fill="#EED9B9" stroke="#77716B" strokeWidth="1" />
            {/* Bed */}
            <rect x="102" y="24" width="116" height="122" rx="2" fill="#252321" />
            <rect x="110" y="32" width="46" height="22" rx="2" fill="#FAF8F3" />
            <rect x="164" y="32" width="46" height="22" rx="2" fill="#FAF8F3" />
            <rect x="102" y="62" width="116" height="84" fill="#3D3835" />
            <text x="160" y="164" textAnchor="middle" fontSize="9" fill="#5E0006" fontWeight="600" letterSpacing="1">
              {activeLabel}
            </text>
          </>
        )}

        {roomId === 'runner' && (
          <>
            {/* Corridor walls */}
            <line x1="8" y1="54" x2="312" y2="54" stroke="#252321" strokeWidth="3" />
            <line x1="8" y1="146" x2="312" y2="146" stroke="#252321" strokeWidth="3" />
            {/* Runner centered */}
            <rect x="28" y="70" width="264" height="60" fill="#5E0006" fillOpacity="0.16" stroke="#5E0006" strokeWidth="2" />
            <rect x="36" y="78" width="248" height="44" fill="none" stroke="#5E0006" strokeWidth="0.8" strokeDasharray="4 3" />
            {/* Center diamond motifs */}
            {[80, 120, 160, 200, 240].map((mx) => (
              <polygon
                key={mx}
                points={`${mx},90 ${mx + 10},100 ${mx},110 ${mx - 10},100`}
                fill="#5E0006"
                fillOpacity="0.35"
              />
            ))}
            <text x="160" y="168" textAnchor="middle" fontSize="9" fill="#5E0006" fontWeight="600" letterSpacing="1">
              {activeLabel}
            </text>
          </>
        )}
      </svg>
      <p className="text-[10px] uppercase tracking-[0.16em] text-[#77716B]">
        Illustrative placement diagram
      </p>
    </div>
  );
}

export function SizeGuideModal() {
  const { unit, setUnit, isSizeGuideOpen, initialRoom, closeSizeGuide } = useUnitPreference();
  const { navigate } = useRouter();
  const [activeRoomId, setActiveRoomId] = useState<RoomGuideId>(initialRoom);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(1);

  useEffect(() => {
    if (isSizeGuideOpen) {
      setActiveRoomId(initialRoom);
      setSelectedSizeIdx(0);
    }
  }, [isSizeGuideOpen, initialRoom]);

  useEffect(() => {
    if (!isSizeGuideOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSizeGuide();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isSizeGuideOpen, closeSizeGuide]);

  if (!isSizeGuideOpen || typeof document === 'undefined') return null;

  const activeRoom = ROOM_SIZE_GUIDES.find((r) => r.id === activeRoomId) || ROOM_SIZE_GUIDES[0];
  const activeSize = activeRoom.sizes[selectedSizeIdx] || activeRoom.sizes[0];
  const activeLabel = unit === 'cm' ? activeSize.cm : activeSize.ft;

  const handleBrowseSize = (filterValue: string) => {
    closeSizeGuide();
    navigate(`/products?size=${encodeURIComponent(filterValue)}`);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Rug Size Guide"
      className="fixed inset-0 z-[10000] bg-[#252321]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={closeSizeGuide}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-[#FAF8F3] border-2 border-[#5E0006] shadow-2xl rounded-xs flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 bg-[#FFFFFF] border-b border-[#EED9B9] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#FAF8F3] border border-[#EED9B9] flex items-center justify-center text-[#5E0006] shrink-0">
              <Ruler className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#D53E0F] font-semibold">
                Sizing Reference
              </p>
              <h2 className="font-editorial text-xl sm:text-2xl text-[#252321] font-medium truncate">
                Rug Size & Placement Guide
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Unit Toggle */}
            <div
              role="group"
              aria-label="Measurement unit"
              className="inline-flex border border-[#EED9B9] bg-[#FAF8F3] rounded-xs overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setUnit('cm')}
                aria-pressed={unit === 'cm'}
                className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                  unit === 'cm'
                    ? 'bg-[#5E0006] text-[#FAF8F3]'
                    : 'text-[#252321] hover:text-[#5E0006]'
                }`}
              >
                cm
              </button>
              <button
                type="button"
                onClick={() => setUnit('ft')}
                aria-pressed={unit === 'ft'}
                className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                  unit === 'ft'
                    ? 'bg-[#5E0006] text-[#FAF8F3]'
                    : 'text-[#252321] hover:text-[#5E0006]'
                }`}
              >
                ft
              </button>
            </div>

            <button
              type="button"
              onClick={closeSizeGuide}
              aria-label="Close size guide"
              className="p-1.5 text-[#252321] hover:text-[#5E0006] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Room Tabs */}
        <div className="px-5 sm:px-7 pt-4 bg-[#FFFFFF] border-b border-[#EED9B9] flex gap-1.5 overflow-x-auto">
          {ROOM_SIZE_GUIDES.map((room) => {
            const isActive = room.id === activeRoomId;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  setActiveRoomId(room.id);
                  setSelectedSizeIdx(0);
                }}
                className={`px-3.5 py-2 text-xs uppercase tracking-wider font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#5E0006] text-[#5E0006] font-semibold'
                    : 'border-transparent text-[#77716B] hover:text-[#252321]'
                }`}
              >
                {room.title}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-6">
              <RoomFloorPlanSvg roomId={activeRoom.id} activeLabel={activeLabel} />
            </div>

            <div className="md:col-span-6 space-y-3">
              <h3 className="font-editorial text-2xl text-[#252321] font-medium">
                {activeRoom.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#77716B] leading-relaxed">
                {activeRoom.subtitle}
              </p>
              <div className="bg-[#FFFFFF] border border-[#EED9B9] p-3.5 rounded-xs space-y-2 text-xs text-[#252321]">
                <p className="leading-relaxed">
                  <strong className="text-[#5E0006] uppercase tracking-wider text-[10px] block mb-0.5">
                    Placement Rule
                  </strong>
                  {activeRoom.placementTip}
                </p>
                <p className="leading-relaxed pt-2 border-t border-[#EED9B9]/60">
                  <strong className="text-[#5E0006] uppercase tracking-wider text-[10px] block mb-0.5">
                    How to Measure
                  </strong>
                  {activeRoom.measuringTip}
                </p>
              </div>
            </div>
          </div>

          {/* Recommended Sizes Table */}
          <div className="space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#77716B] font-semibold">
              Recommended {activeRoom.title} Sizes ({unit === 'cm' ? 'Centimeters' : 'Feet & Inches'})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeRoom.sizes.map((size, idx) => {
                const isSelected = idx === selectedSizeIdx;
                const primary = unit === 'cm' ? size.cm : size.ft;
                const secondary = unit === 'cm' ? size.ft : size.cm;

                return (
                  <div
                    key={size.label}
                    onClick={() => setSelectedSizeIdx(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSizeIdx(idx);
                      }
                    }}
                    className={`p-3.5 border rounded-xs cursor-pointer transition-colors flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#5E0006] shadow-xs'
                        : 'bg-[#FFFFFF]/80 border-[#EED9B9] hover:border-[#D53E0F]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-editorial text-lg font-medium text-[#252321] leading-tight">
                          {primary}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-[#5E0006] shrink-0 mt-0.5" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#77716B]">
                        {size.label} · Approx. {secondary}
                      </p>
                      <p className="text-xs text-[#77716B] leading-relaxed pt-0.5">
                        {size.note}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBrowseSize(size.filterValue);
                      }}
                      className="inline-flex items-center text-[10px] font-semibold uppercase tracking-widest text-[#5E0006] hover:text-[#9B0F06] self-start cursor-pointer"
                    >
                      <span>Browse Matching Rugs</span>
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
