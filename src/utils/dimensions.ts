/**
 * AMINZADA CARPETS — Dimension Parsing, Unit Conversion (cm / ft), & Size Guide Data
 *
 * Pure utilities for formatting carpet dimensions across metric (cm) and imperial (ft)
 * preferences without losing custom descriptive text.
 */

export type DimensionUnit = 'cm' | 'ft';

const CM_PER_FOOT = 30.48;
const CM_PER_INCH = 2.54;

export interface ParsedPair {
  width: number;
  length: number;
}

/**
 * Formats a centimeter length into feet and inches (e.g. 200 -> 6'7").
 */
export function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  if (inches === 0) return `${feet}'`;
  return `${feet}'${inches}"`;
}

/**
 * Formats a decimal foot measurement to the nearest whole centimeter.
 */
export function ftToCm(ft: number): number {
  return Math.round(ft * CM_PER_FOOT);
}

/**
 * Formats a foot + inch measurement to the nearest whole centimeter.
 */
export function ftInToCm(ft: number, inches: number = 0): number {
  return Math.round((ft * 12 + inches) * CM_PER_INCH);
}

/**
 * Extracts a cm dimension pair if present in a string (e.g. "200 x 300 cm", "244 × 305 cm").
 */
export function extractCmPair(raw: string): ParsedPair | null {
  const match = raw.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*cm/i);
  if (!match) return null;
  const width = Number(match[1]);
  const length = Number(match[2]);
  if (!Number.isFinite(width) || !Number.isFinite(length) || width <= 0 || length <= 0) {
    return null;
  }
  return { width, length };
}

/**
 * Extracts an imperial dimension pair if present (e.g. "6'7\" x 9'10\"", "8 x 10 ft").
 */
export function extractImperialText(raw: string): string | null {
  const ftInMatch = raw.match(/(\d+'\s*(?:\d+"?)?\s*[x×]\s*\d+'\s*(?:\d+"?)?)/i);
  if (ftInMatch) {
    return ftInMatch[1].replace(/\s*×\s*/g, ' x ').replace(/\s+/g, ' ').trim();
  }
  const ftMatch = raw.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*ft/i);
  if (ftMatch) {
    return `${ftMatch[1]} x ${ftMatch[2]} ft`;
  }
  return null;
}

function extractFtNumericPair(raw: string): ParsedPair | null {
  const ftInMatch = raw.match(
    /(\d+)'\s*(\d+)?\s*"?\s*[x×]\s*(\d+)'\s*(\d+)?\s*"?/i
  );
  if (ftInMatch) {
    const w = Number(ftInMatch[1]) + Number(ftInMatch[2] || 0) / 12;
    const l = Number(ftInMatch[3]) + Number(ftInMatch[4] || 0) / 12;
    return { width: w, length: l };
  }
  const ftMatch = raw.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*ft/i);
  if (ftMatch) {
    return { width: Number(ftMatch[1]), length: Number(ftMatch[2]) };
  }
  return null;
}

/**
 * Returns a clean dimension string formatted in the buyer's chosen unit (`cm` or `ft`).
 * Preserves descriptive text (e.g. "Runner", "Custom Sizing Available Upon Inquiry").
 */
export function formatDimensionForUnit(
  raw: string | null | undefined,
  unit: DimensionUnit
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';

  // Non-numeric descriptive strings pass through untouched
  if (/upon inquiry|to be confirmed|contact us|custom sizing/i.test(trimmed)) {
    return trimmed;
  }

  // Detect optional suffix like "Runner" or prefix like "Hallway Runner:"
  const hasRunnerLabel = /\brunner\b/i.test(trimmed);
  const cmPair = extractCmPair(trimmed);
  const imperialText = extractImperialText(trimmed);

  if (unit === 'cm') {
    if (cmPair) {
      const base = `${Math.round(cmPair.width)} x ${Math.round(cmPair.length)} cm`;
      return hasRunnerLabel ? `${base} (Runner)` : base;
    }
    const ftPair = extractFtNumericPair(trimmed);
    if (ftPair) {
      const base = `${ftToCm(ftPair.width)} x ${ftToCm(ftPair.length)} cm`;
      return hasRunnerLabel ? `${base} (Runner)` : base;
    }
    return trimmed;
  }

  // Imperial ('ft')
  if (imperialText) {
    return hasRunnerLabel ? `${imperialText} (Runner)` : imperialText;
  }
  if (cmPair) {
    const base = `${cmToFeetInches(cmPair.width)} x ${cmToFeetInches(cmPair.length)}`;
    return hasRunnerLabel ? `${base} (Runner)` : base;
  }
  return trimmed;
}

/**
 * Returns a secondary conversion hint (the opposite unit) if both numbers can be resolved.
 */
export function getAlternateUnitDimension(
  raw: string | null | undefined,
  activeUnit: DimensionUnit
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/upon inquiry|to be confirmed|contact us|custom sizing/i.test(trimmed)) {
    return '';
  }
  const otherUnit: DimensionUnit = activeUnit === 'cm' ? 'ft' : 'cm';
  const primary = formatDimensionForUnit(trimmed, activeUnit);
  const other = formatDimensionForUnit(trimmed, otherUnit);
  return other && other !== primary ? other : '';
}

export type RoomGuideId = 'living' | 'dining' | 'bedroom' | 'runner';

export interface SizeGuideRecommendation {
  label: string;
  cm: string;
  ft: string;
  filterValue: string;
  note: string;
}

export interface RoomGuide {
  id: RoomGuideId;
  title: string;
  subtitle: string;
  placementTip: string;
  measuringTip: string;
  sizes: SizeGuideRecommendation[];
}

export const ROOM_SIZE_GUIDES: RoomGuide[] = [
  {
    id: 'living',
    title: 'Living Room',
    subtitle: 'Anchor your sofa and lounge seating cleanly.',
    placementTip:
      'Aim for at least the front legs of the sofa and armchairs to rest on the carpet, or choose a generous format so all legs sit inside the border with 30–45 cm (12–18 in) of floor framing the room.',
    measuringTip:
      'Measure the full seating footprint first, then extend 15–25 cm (6–10 in) beyond each side of the sofa.',
    sizes: [
      {
        label: 'Compact Seating',
        cm: '150 x 240 cm',
        ft: "5 x 8 ft",
        filterValue: '5 x 8',
        note: 'Ideal under a coffee table in smaller apartments or reading nooks.',
      },
      {
        label: 'Classic Lounge',
        cm: '200 x 300 cm',
        ft: "6'7\" x 9'10\"",
        filterValue: '200 x 300',
        note: 'Our most versatile living room format — fits a 3-seat sofa front-legs-on.',
      },
      {
        label: 'Spacious Living',
        cm: '244 x 305 cm',
        ft: '8 x 10 ft',
        filterValue: '8 x 10',
        note: 'Unifies sofa, armchairs, and coffee table into a balanced conversation zone.',
      },
      {
        label: 'Grand Salon',
        cm: '274 x 366 cm',
        ft: '9 x 12 ft',
        filterValue: '9 x 12',
        note: 'All furniture sits comfortably inside the rug field in open-plan spaces.',
      },
      {
        label: 'Oversized / Hall',
        cm: '300 x 400 cm',
        ft: "9'10\" x 13'1\"",
        filterValue: '300 x 400',
        note: 'Statement proportions for reception rooms, villas, and wide architectural halls.',
      },
    ],
  },
  {
    id: 'dining',
    title: 'Dining Room',
    subtitle: 'Keep every chair comfortably on the rug when pulled out.',
    placementTip:
      'Allow at least 60–75 cm (24–30 in) of carpet extending past every edge of your dining table so chair legs stay smoothly on the weave when seated or sliding back.',
    measuringTip:
      'Take your table width and length, then add 120–150 cm (4–5 ft) to both dimensions.',
    sizes: [
      {
        label: '4–6 Seat Table',
        cm: '200 x 300 cm',
        ft: "6'7\" x 9'10\"",
        filterValue: '200 x 300',
        note: 'Suits tables up to 160–180 cm (5\'3"–6 ft) long with chairs tucked or pulled.',
      },
      {
        label: '6–8 Seat Table',
        cm: '244 x 305 cm',
        ft: '8 x 10 ft',
        filterValue: '8 x 10',
        note: 'Balanced frame around standard rectangular 6–8 person dining sets.',
      },
      {
        label: '8–10 Seat Table',
        cm: '274 x 366 cm',
        ft: '9 x 12 ft',
        filterValue: '9 x 12',
        note: 'Generous clearance for formal hosting and upholstered dining chairs.',
      },
    ],
  },
  {
    id: 'bedroom',
    title: 'Bedroom',
    subtitle: 'Warm, soft footing on both sides and at the foot of the bed.',
    placementTip:
      'Place the rug horizontally under the lower two-thirds of the bed, stopping just in front of your nightstands so the pattern shines evenly on each side.',
    measuringTip:
      'Ensure at least 50–70 cm (20–28 in) extends past each side and the foot of the bed frame.',
    sizes: [
      {
        label: 'Twin / Double Bed',
        cm: '183 x 274 cm',
        ft: '6 x 9 ft',
        filterValue: '6 x 9',
        note: 'Frames the sides and foot of smaller beds neatly without crowding doors.',
      },
      {
        label: 'Queen Bed',
        cm: '244 x 305 cm',
        ft: '8 x 10 ft',
        filterValue: '8 x 10',
        note: 'Classic balanced proportion extending generously past both sides of a Queen.',
      },
      {
        label: 'King / Super King',
        cm: '274 x 366 cm',
        ft: '9 x 12 ft',
        filterValue: '9 x 12',
        note: 'Hotel-grade grounding beneath wide beds, benches, and side tables.',
      },
    ],
  },
  {
    id: 'runner',
    title: 'Hallway & Runner',
    subtitle: 'Lead the eye gracefully through corridors, galleries, and entries.',
    placementTip:
      'Leave 10–15 cm (4–6 in) of exposed flooring along both long walls and at each doorway threshold so the runner sits centered like a textile pathway.',
    measuringTip:
      'Verify door swing clearances before ordering; low-pile hand-knotted runners glide best.',
    sizes: [
      {
        label: 'Standard Hall Runner',
        cm: '80 x 300 cm',
        ft: "2'7\" x 9'10\"",
        filterValue: 'runner',
        note: 'Tailored for entryways, kitchen galleys, and long gallery corridors.',
      },
      {
        label: 'Compact Entry Rug',
        cm: '150 x 240 cm',
        ft: '5 x 8 ft',
        filterValue: '5 x 8',
        note: 'Strong welcome statement in square foyers and stairwell landings.',
      },
    ],
  },
];
