/**
 * AMINZADA CARPETS — AI Design Studio (/studio)
 *
 * Two high-end server-backed Gemini capabilities:
 * 1. Room Photo Matcher — multimodal vision reads an uploaded room photograph,
 *    extracts palette hex swatches, recommends carpet dimensions in cm/ft,
 *    and matches live published catalog rugs.
 * 2. AI Carpet Advisor — multi-turn stylist chat grounded strictly in the live catalog.
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCatalog } from '../services/catalogService';
import { useUnitPreference } from '../context/UnitPreferenceContext';
import { useRouter, Link } from '../router/Router';
import {
  askCarpetAdvisor,
  buildCatalogPayload,
  checkAiHealth,
  matchRoomPhoto,
  resizeImageFileToBase64,
  type ConciergeTurn,
  type RoomMatchResult,
} from '../services/aiService';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { ProductCard } from '../components/ProductCard';
import {
  Sparkles,
  Camera,
  MessageSquare,
  Upload,
  Loader2,
  AlertCircle,
  Send,
  ArrowRight,
  RotateCcw,
  Ruler,
  MessageCircle,
  X,
} from 'lucide-react';

type StudioTab = 'matcher' | 'advisor';

const ROOM_TYPES = [
  'Living Room',
  'Dining Room',
  'Primary Bedroom',
  'Hallway / Entry',
  'Private Office',
  'Hospitality Lounge',
];

const STARTER_PROMPTS = [
  'Which rug size fits a three-seater sofa in a medium living room?',
  'Recommend a warm burgundy or terracotta rug from your collection.',
  'How should I care for a hand-knotted wool carpet?',
];

export function AiStudioPage() {
  const catalog = useCatalog();
  const { unit, setUnit, openSizeGuide } = useUnitPreference();
  const { search } = useRouter();
  const products = catalog.getPublishedProducts();

  const urlParams = new URLSearchParams(search);
  const initialTab: StudioTab = urlParams.get('tab') === 'advisor' ? 'advisor' : 'matcher';
  const focusRugName = urlParams.get('rug') || '';

  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  // Room Photo Matcher state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [roomType, setRoomType] = useState<string>('Living Room');
  const [roomNotes, setRoomNotes] = useState<string>(
    focusRugName ? `I am especially curious how ${focusRugName} would look in this space.` : ''
  );
  const [isDragging, setIsDragging] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<RoomMatchResult | null>(null);

  // Carpet Advisor chat state
  const [turns, setTurns] = useState<Array<ConciergeTurn & { recommendedIds?: string[]; followUps?: string[] }>>([
    {
      role: 'assistant',
      text: focusRugName
        ? `Welcome to the AMINZADA CARPETS Design Studio. Tell me about your room and I can advise whether ${focusRugName} or another piece suits your scale, lighting, and palette.`
        : 'Welcome to the AMINZADA CARPETS Design Studio. Ask about carpet sizing, color harmony, care, or request a tailored recommendation from our live collection.',
      followUps: STARTER_PROMPTS,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    checkAiHealth().then((health) => {
      if (active) setAiConfigured(health.ok ? health.aiConfigured : false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'advisor') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [turns, chatLoading, activeTab]);

  const handleSelectedFile = async (file: File | undefined) => {
    if (!file) return;
    setMatchError(null);
    setMatchResult(null);
    try {
      const processed = await resizeImageFileToBase64(file, 1280, 0.82);
      setPreviewDataUrl(processed.dataUrl);
      setImageBase64(processed.base64);
      setImageMime(processed.mimeType);
    } catch (err) {
      setMatchError(err instanceof Error ? err.message : 'Unable to read this image.');
    }
  };

  const handleClearPhoto = () => {
    setPreviewDataUrl(null);
    setImageBase64(null);
    setMatchResult(null);
    setMatchError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzeRoom = async () => {
    if (!imageBase64) {
      setMatchError('Please upload a room photograph first.');
      return;
    }
    setMatchLoading(true);
    setMatchError(null);
    try {
      const result = await matchRoomPhoto({
        imageBase64,
        mimeType: imageMime,
        roomType,
        notes: roomNotes.trim() || undefined,
        unit,
        catalog: buildCatalogPayload(products),
      });
      setMatchResult(result);
    } catch (err) {
      setMatchError(
        err instanceof Error ? err.message : 'Unable to analyze this room photo right now.'
      );
    } finally {
      setMatchLoading(false);
    }
  };

  const handleSendChat = async (overrideMessage?: string) => {
    const trimmed = (overrideMessage ?? chatInput).trim();
    if (!trimmed || chatLoading) return;

    setChatError(null);
    setChatInput('');
    const nextHistory: ConciergeTurn[] = turns.map((t) => ({ role: t.role, text: t.text }));
    setTurns((prev) => [...prev, { role: 'user', text: trimmed }]);
    setChatLoading(true);

    try {
      const res = await askCarpetAdvisor({
        message: trimmed,
        history: nextHistory,
        catalog: buildCatalogPayload(products),
        unit,
      });
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          recommendedIds: res.recommendedIds,
          followUps: res.suggestedFollowUps,
        },
      ]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Unable to reach the Carpet Advisor right now.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleResetChat = () => {
    setChatError(null);
    setTurns([
      {
        role: 'assistant',
        text: 'Welcome back. Share your room dimensions, palette, or motif preference and I will help narrow down the right piece.',
        followUps: STARTER_PROMPTS,
      },
    ]);
  };

  const matchedProducts = (matchResult?.matches || [])
    .map((m) => {
      const prod = products.find((p) => p.id === m.productId);
      return prod ? { product: prod, reason: m.reason } : null;
    })
    .filter((x): x is { product: (typeof products)[number]; reason: string } => x !== null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Studio Editorial Header */}
      <div className="border-b border-[#E6DDD0] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#5E0006]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Design Studio</span>
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#221F1D] font-medium leading-tight">
            Curated Rug Styling, Guided by Your Space
          </h1>
          <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed">
            Upload a photograph of your interior to inspect lighting harmony and catalog matches, or consult our Carpet Advisor for sizing and care guidance.
          </p>
        </div>

        {/* Unit toggle + Size Guide link */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Measurement unit"
            className="inline-flex border border-[#E6DDD0] bg-[#FFFFFF] rounded-xs overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setUnit('cm')}
              aria-pressed={unit === 'cm'}
              className={`px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                unit === 'cm' ? 'bg-[#5E0006] text-[#FAF8F3]' : 'text-[#221F1D] hover:text-[#5E0006]'
              }`}
            >
              cm
            </button>
            <button
              type="button"
              onClick={() => setUnit('ft')}
              aria-pressed={unit === 'ft'}
              className={`px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                unit === 'ft' ? 'bg-[#5E0006] text-[#FAF8F3]' : 'text-[#221F1D] hover:text-[#5E0006]'
              }`}
            >
              ft
            </button>
          </div>
          <button
            type="button"
            onClick={() => openSizeGuide('living')}
            className="inline-flex items-center gap-1.5 border border-[#E6DDD0] bg-[#FFFFFF] hover:border-[#5E0006] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#221F1D] hover:text-[#5E0006] rounded-xs transition-colors cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Size Guide</span>
          </button>
        </div>
      </div>

      {/* Clear setup banner only if health check reports AI server key is unavailable */}
      {aiConfigured === false && (
        <div className="bg-[#FFFFFF] border border-[#C24A22]/40 p-4 rounded-xs flex items-start gap-3 text-xs text-[#221F1D]">
          <AlertCircle className="w-4 h-4 text-[#C24A22] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            The AI Design Studio requires the server-side AI service to be configured (set <span className="font-mono font-medium">GEMINI_API_KEY</span> in Settings → Secrets when running on a Node host). You can still explore our live catalog, interactive size guide, and direct WhatsApp consultation anytime.
          </p>
        </div>
      )}

      {/* Segmented Mode Tabs */}
      <div
        role="tablist"
        aria-label="AI Design Studio tools"
        className="inline-flex border border-[#E6DDD0] bg-[#F4EFE6] p-1 rounded-xs"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'matcher'}
          onClick={() => setActiveTab('matcher')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-xs transition-colors cursor-pointer ${
            activeTab === 'matcher'
              ? 'bg-[#FFFFFF] text-[#5E0006] shadow-xs'
              : 'text-[#6F6861] hover:text-[#221F1D]'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Room Photo Matcher</span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'advisor'}
          onClick={() => setActiveTab('advisor')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-xs transition-colors cursor-pointer ${
            activeTab === 'advisor'
              ? 'bg-[#FFFFFF] text-[#5E0006] shadow-xs'
              : 'text-[#6F6861] hover:text-[#221F1D]'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>AI Carpet Advisor</span>
        </button>
      </div>

      {/* Panel Body */}
      <AnimatePresence mode="wait">
        {activeTab === 'matcher' ? (
          <motion.div
            key="matcher"
            role="tabpanel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
          >
            {/* Left Upload & Controls */}
            <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E6DDD0] p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl text-[#221F1D] font-medium">
                  Upload Your Interior
                </h2>
                <p className="text-xs text-[#6F6861]">
                  Clear daylight photos showing flooring and seating produce the most accurate harmony analysis.
                </p>
              </div>

              {/* Dropzone / Preview */}
              {previewDataUrl ? (
                <div className="relative border border-[#E6DDD0] bg-[#F4EFE6] overflow-hidden">
                  <img
                    src={previewDataUrl}
                    alt="Uploaded room preview"
                    className="w-full aspect-[4/3] object-cover object-center"
                  />
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    aria-label="Remove uploaded room photo"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#221F1D]/80 text-[#FAF8F3] hover:bg-[#5E0006] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleSelectedFile(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`aspect-[4/3] border border-dashed flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-[#5E0006] bg-[#5E0006]/5'
                      : 'border-[#C9BFA9] bg-[#FAF8F3] hover:border-[#5E0006]'
                  }`}
                >
                  <Upload className="w-7 h-7 text-[#5E0006] mb-3" />
                  <p className="font-editorial text-xl text-[#221F1D]">Drop a room photo here</p>
                  <p className="text-xs text-[#6F6861] mt-1">
                    or click to browse · JPG, PNG, or WebP
                  </p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                className="sr-only"
              />

              {/* Room Type */}
              <div className="space-y-2">
                <label
                  htmlFor="studio-room-type"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#6F6861] font-semibold"
                >
                  Space Type
                </label>
                <select
                  id="studio-room-type"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full border border-[#E6DDD0] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#221F1D] focus:outline-hidden focus:border-[#5E0006] rounded-xs"
                >
                  {ROOM_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Preferences */}
              <div className="space-y-2">
                <label
                  htmlFor="studio-notes"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#6F6861] font-semibold"
                >
                  Style Preferences (Optional)
                </label>
                <textarea
                  id="studio-notes"
                  rows={2}
                  value={roomNotes}
                  onChange={(e) => setRoomNotes(e.target.value)}
                  placeholder="e.g., Prefer muted terracotta tones, front legs of sofa resting on the rug."
                  className="w-full border border-[#E6DDD0] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#221F1D] placeholder:text-[#6F6861]/70 focus:outline-hidden focus:border-[#5E0006] rounded-xs resize-none"
                />
              </div>

              {matchError && (
                <div className="p-3 bg-[#9B0F06]/5 border border-[#9B0F06]/30 text-xs text-[#9B0F06] flex items-start gap-2 rounded-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{matchError}</span>
                </div>
              )}

              <button
                type="button"
                disabled={matchLoading || !imageBase64}
                onClick={handleAnalyzeRoom}
                className="w-full inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] disabled:bg-[#C9BFA9] disabled:cursor-not-allowed text-[#FAF8F3] py-3.5 px-6 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs cursor-pointer"
              >
                {matchLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    <span>Reading Your Space…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    <span>Analyze Room & Match Rugs</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Harmony Report */}
            <div className="lg:col-span-7 space-y-8">
              {matchResult ? (
                <div className="bg-[#FFFFFF] border border-[#E6DDD0] p-6 sm:p-8 space-y-8">
                  <div className="border-b border-[#E6DDD0] pb-5 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C24A22] font-semibold">
                      Interior Harmony Report
                    </p>
                    <h2 className="font-editorial text-3xl text-[#221F1D] font-medium">
                      {matchResult.roomStyle}
                    </h2>
                    <p className="text-sm text-[#6F6861] leading-relaxed">
                      {matchResult.lightingNote}
                    </p>
                  </div>

                  {/* Palette Swatches */}
                  {matchResult.palette.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#6F6861] font-semibold">
                        Detected Palette Harmony
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {matchResult.palette.map((swatch, idx) => (
                          <div key={idx} className="border border-[#E6DDD0] overflow-hidden">
                            <div
                              className="h-14 w-full"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <div className="p-2.5 bg-[#FAF8F3]">
                              <p className="text-xs font-medium text-[#221F1D] truncate">
                                {swatch.name}
                              </p>
                              <p className="text-[10px] font-mono text-[#6F6861] uppercase">
                                {swatch.hex}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Scale & Placement */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] border border-[#E6DDD0] p-5">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#5E0006] font-semibold">
                        Recommended Scale
                      </p>
                      <p className="font-editorial text-2xl text-[#221F1D] tabular-nums">
                        {matchResult.recommendedSize}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#5E0006] font-semibold">
                        Placement Guidance
                      </p>
                      <p className="text-xs text-[#6F6861] leading-relaxed">
                        {matchResult.placementTip}
                      </p>
                    </div>
                  </div>

                  {/* Ranked Catalog Matches */}
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-editorial text-2xl text-[#221F1D]">
                        Recommended From Our Live Catalog
                      </h3>
                      <Link
                        href="/products"
                        className="link-editorial text-[10px] uppercase tracking-[0.16em] font-semibold text-[#5E0006]"
                      >
                        Full Catalog →
                      </Link>
                    </div>

                    {matchedProducts.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {matchedProducts.map(({ product, reason }) => (
                          <div key={product.id} className="space-y-2.5">
                            <ProductCard product={product} />
                            <p className="text-xs text-[#6F6861] leading-relaxed border-t border-[#E6DDD0]/60 pt-2">
                              <span className="text-[#5E0006] font-semibold uppercase tracking-wider text-[10px] mr-1.5">
                                Why it fits:
                              </span>
                              {reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="border border-[#E6DDD0] bg-[#FAF8F3] p-5 text-xs text-[#6F6861] space-y-3">
                        <p>
                          Our current published catalog did not produce a close match for this palette. Share this room photo on WhatsApp and our sourcing team can present private vault options.
                        </p>
                        <a
                          href={buildGeneralWhatsAppUrl(
                            `Custom Rug Match Request — ${roomType} (${matchResult.recommendedSize})`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[#25D366] text-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] rounded-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Request Custom Sourcing</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="border border-[#E6DDD0] bg-[#F4EFE6]/60 p-8 sm:p-12 space-y-6">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C24A22] font-semibold">
                    How It Works
                  </p>
                  <h2 className="font-editorial text-3xl text-[#221F1D] font-medium leading-snug">
                    Personalized pairing grounded in our live archive
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-[#E6DDD0]">
                    <div className="space-y-1.5">
                      <span className="font-mono text-xs text-[#5E0006]">01</span>
                      <h3 className="font-editorial text-lg text-[#221F1D]">Read the Light</h3>
                      <p className="text-xs text-[#6F6861] leading-relaxed">
                        Identifies warm or cool daylight, flooring undertones, and room style.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <span className="font-mono text-xs text-[#5E0006]">02</span>
                      <h3 className="font-editorial text-lg text-[#221F1D]">Extract Palette</h3>
                      <p className="text-xs text-[#6F6861] leading-relaxed">
                        Maps four harmonious color swatches and ideal dimensions in {unit}.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <span className="font-mono text-xs text-[#5E0006]">03</span>
                      <h3 className="font-editorial text-lg text-[#221F1D]">Rank Live Rugs</h3>
                      <p className="text-xs text-[#6F6861] leading-relaxed">
                        Suggests pieces directly from AMINZADA CARPETS with clear styling reasons.
                      </p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('advisor')}
                      className="link-editorial inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E0006] cursor-pointer"
                    >
                      <span>Prefer to chat instead? Open Carpet Advisor</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="advisor"
            role="tabpanel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="max-w-4xl mx-auto bg-[#FFFFFF] border border-[#E6DDD0] flex flex-col min-h-[540px]"
          >
            {/* Advisor Header */}
            <div className="px-6 py-4 border-b border-[#E6DDD0] flex items-center justify-between gap-4 bg-[#FAF8F3]">
              <div>
                <h2 className="font-editorial text-2xl text-[#221F1D]">Senior Carpet Advisor</h2>
                <p className="text-[11px] text-[#6F6861]">
                  Grounded in our {products.length} published {products.length === 1 ? 'design' : 'designs'} · Measuring in {unit}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetChat}
                className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#6F6861] hover:text-[#5E0006] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
            </div>

            {/* Message Thread */}
            <div className="flex-1 p-5 sm:p-7 space-y-6 overflow-y-auto max-h-[520px]">
              {turns.map((turn, idx) => {
                const isUser = turn.role === 'user';
                const recs = (turn.recommendedIds || [])
                  .map((id) => products.find((p) => p.id === id))
                  .filter((p): p is (typeof products)[number] => Boolean(p));

                return (
                  <div key={idx} className={`space-y-3 ${isUser ? 'flex flex-col items-end' : ''}`}>
                    <div
                      className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed rounded-xs ${
                        isUser
                          ? 'bg-[#5E0006] text-[#FAF8F3]'
                          : 'bg-[#FAF8F3] border border-[#E6DDD0] text-[#221F1D]'
                      }`}
                    >
                      {turn.text}
                    </div>

                    {!isUser && recs.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                        {recs.map((prod) => (
                          <Link
                            key={prod.id}
                            href={`/products/${prod.slug}`}
                            className="flex items-center gap-3 p-2.5 border border-[#E6DDD0] hover:border-[#5E0006] bg-[#FFFFFF] transition-colors rounded-xs group"
                          >
                            <img
                              src={prod.images[0]?.url}
                              alt={prod.name}
                              referrerPolicy="no-referrer"
                              className="w-16 h-20 object-cover bg-[#F4EFE6] shrink-0"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6F6861] truncate">
                                {prod.collectionName}
                              </p>
                              <p className="font-editorial text-base text-[#221F1D] group-hover:text-[#5E0006] truncate">
                                {prod.name}
                              </p>
                              <p className="text-[10px] font-mono text-[#6F6861]">
                                SKU: {prod.sku}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {!isUser &&
                      idx === turns.length - 1 &&
                      turn.followUps &&
                      turn.followUps.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {turn.followUps.map((prompt, pIdx) => (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => handleSendChat(prompt)}
                              className="text-left text-[11px] px-3 py-1.5 bg-[#FFFFFF] border border-[#E6DDD0] hover:border-[#5E0006] text-[#221F1D] hover:text-[#5E0006] rounded-xs transition-colors cursor-pointer"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}

              {chatLoading && (
                <div className="inline-flex items-center gap-2 text-xs text-[#6F6861] bg-[#FAF8F3] border border-[#E6DDD0] px-4 py-2.5 rounded-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5E0006]" />
                  <span>Advisor is thinking…</span>
                </div>
              )}

              {chatError && (
                <div className="p-3 bg-[#9B0F06]/5 border border-[#9B0F06]/30 text-xs text-[#9B0F06] flex items-start gap-2 rounded-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{chatError}</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="p-4 border-t border-[#E6DDD0] bg-[#FAF8F3] flex items-center gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about rug sizes, room colors, or care…"
                className="flex-1 border border-[#E6DDD0] bg-[#FFFFFF] px-4 py-3 text-sm text-[#221F1D] placeholder:text-[#6F6861]/70 focus:outline-hidden focus:border-[#5E0006] rounded-xs"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Send message to Carpet Advisor"
                className="inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] disabled:bg-[#C9BFA9] text-[#FAF8F3] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-xs transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
