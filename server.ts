/**
 * AMINZADA CARPETS — Full-Stack Server & Gemini AI API Proxy
 *
 * Serves the Vite SPA in development (middlewareMode) or static dist/ in production,
 * and exposes server-side Gemini Interactions API routes under /api/ai/* so
 * GEMINI_API_KEY remains strictly on the server.
 */

import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import { isPagesDevHost } from './src/utils/hostGuard.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MODEL_NAME = 'gemini-helium';
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 7_500_000; // ~5.5MB binary

interface CatalogSummaryItem {
  id: string;
  name: string;
  slug: string;
  sku: string;
  collectionName: string;
  pattern: string;
  primaryColors: string[];
  dimensions: string | null;
  availableSizes: string[];
  shortDescription: string;
  materials: string | null;
  countryOfOrigin: string | null;
  availabilityStatus: string | null;
}

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeCatalog(raw: unknown): CatalogSummaryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 60).map((item) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      id: sanitizeString(obj.id, 80),
      name: sanitizeString(obj.name, 120),
      slug: sanitizeString(obj.slug, 120),
      sku: sanitizeString(obj.sku, 60),
      collectionName: sanitizeString(obj.collectionName, 80),
      pattern: sanitizeString(obj.pattern, 80),
      primaryColors: Array.isArray(obj.primaryColors)
        ? obj.primaryColors.slice(0, 8).map((c) => sanitizeString(c, 40)).filter(Boolean)
        : [],
      dimensions: obj.dimensions ? sanitizeString(obj.dimensions, 80) : null,
      availableSizes: Array.isArray(obj.availableSizes)
        ? obj.availableSizes.slice(0, 10).map((s) => sanitizeString(s, 40)).filter(Boolean)
        : [],
      shortDescription: sanitizeString(obj.shortDescription, 280),
      materials: obj.materials ? sanitizeString(obj.materials, 100) : null,
      countryOfOrigin: obj.countryOfOrigin ? sanitizeString(obj.countryOfOrigin, 60) : null,
      availabilityStatus: obj.availabilityStatus ? sanitizeString(obj.availabilityStatus, 40) : null,
    };
  }).filter((item) => item.id && item.name);
}

function formatCatalogContext(catalog: CatalogSummaryItem[]): string {
  if (catalog.length === 0) {
    return 'Currently no published rugs are provided in the catalog list.';
  }
  return catalog
    .map((p) => {
      const details = [
        `id="${p.id}"`,
        `name="${p.name}"`,
        `sku="${p.sku}"`,
        `collection="${p.collectionName}"`,
        p.pattern ? `pattern="${p.pattern}"` : '',
        p.primaryColors.length ? `colors=[${p.primaryColors.join(', ')}]` : '',
        p.dimensions ? `dimensions="${p.dimensions}"` : '',
        p.availableSizes.length ? `sizes=[${p.availableSizes.join(', ')}]` : '',
        p.materials ? `materials="${p.materials}"` : '',
        p.countryOfOrigin ? `origin="${p.countryOfOrigin}"` : '',
        p.availabilityStatus ? `status="${p.availabilityStatus}"` : '',
        p.shortDescription ? `summary="${p.shortDescription}"` : '',
      ].filter(Boolean);
      return `- ${details.join(' | ')}`;
    })
    .join('\n');
}

function validateImagePayload(
  rawBase64: unknown,
  rawMime: unknown
): { data: string; mimeType: string } | { error: string } | null {
  if (rawBase64 === undefined || rawBase64 === null || rawBase64 === '') {
    return null;
  }
  if (typeof rawBase64 !== 'string' || typeof rawMime !== 'string') {
    return { error: 'Invalid image payload format.' };
  }
  const mimeType = rawMime.trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIME.has(mimeType)) {
    return { error: 'Unsupported image format. Please upload a JPG, PNG, or WebP photo.' };
  }
  const cleaned = rawBase64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleaned || cleaned.length > MAX_BASE64_LENGTH) {
    return { error: 'Image is too large. Please upload a photo smaller than 5 MB.' };
  }
  return { data: cleaned, mimeType };
}

function handleAiError(res: Response, err: unknown, contextLabel: string) {
  const errObj = err as { status?: number; message?: string } | null;
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;
  const rawMessage = typeof errObj?.message === 'string' ? errObj.message : 'Unexpected error.';
  console.error(`[AI:${contextLabel}]`, status, rawMessage);

  if (status === 400 || status === 401 || status === 403) {
    if (/api.?key|permission|unauthenticated|forbidden/i.test(rawMessage)) {
      res.status(503).json({
        error: 'The AI service key is not active or lacks permission. Please verify GEMINI_API_KEY in Settings → Secrets.',
      });
      return;
    }
  }
  if (status === 429) {
    res.status(429).json({
      error: 'The AI concierge is receiving high demand right now. Please wait a moment and try again.',
    });
    return;
  }
  res.status(status >= 400 && status < 600 ? status : 502).json({
    error: 'Unable to complete the AI request right now. Please try again in a moment.',
  });
}

function parseJsonOutput<T>(text: string | undefined): T | null {
  if (!text) return null;
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const SITE_CLOSED = true;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((req: Request, res: Response, next: NextFunction) => {
    const forwardedHost = String(req.headers['x-forwarded-host'] || '');
    const hostHeader = String(req.headers.host || '');
    if (isPagesDevHost(forwardedHost) || isPagesDevHost(hostHeader)) {
      res
        .status(404)
        .set('X-Robots-Tag', 'noindex, nofollow')
        .set('Content-Type', 'text/html; charset=utf-8')
        .send(
          '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>404 Not Found</title><style>html,body{margin:0;height:100%;background:#fff;color:#111;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}main{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px}h1{margin:0;font-size:64px;font-weight:700;line-height:1}p{margin:12px 0 0;font-size:16px;color:#555}</style></head><body><main><h1>404</h1><p>Not Found</p></main></body></html>'
        );
      return;
    }
    next();
  });
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const key = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      siteClosed: SITE_CLOSED,
      aiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
      model: MODEL_NAME,
    });
  });

  if (SITE_CLOSED) {
    app.use('/api/ai', (_req: Request, res: Response) => {
      res.status(503).json({
        error: 'This website is currently closed.',
      });
    });
  }

  app.post('/api/ai/concierge', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI Carpet Advisor is not configured yet. Please set GEMINI_API_KEY in Settings → Secrets.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const message = sanitizeString(body.message, 1500);
    if (!message) {
      res.status(400).json({ error: 'Please enter a question for the Carpet Advisor.' });
      return;
    }

    const catalog = sanitizeCatalog(body.catalog);
    const validIds = new Set(catalog.map((p) => p.id));
    const preferredUnit = body.unit === 'ft' ? 'feet (ft)' : 'centimeters (cm)';

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const history: ChatTurnInput[] = rawHistory
      .map((turn): ChatTurnInput | null => {
        if (!turn || typeof turn !== 'object') return null;
        const t = turn as Record<string, unknown>;
        const role = t.role === 'assistant' ? 'assistant' : t.role === 'user' ? 'user' : null;
        const text = sanitizeString(t.text, 1000);
        if (!role || !text) return null;
        return { role, text };
      })
      .filter((t): t is ChatTurnInput => t !== null);

    const transcript = history.length
      ? history.map((h) => `${h.role === 'user' ? 'Client' : 'Advisor'}: ${h.text}`).join('\n')
      : '';

    const systemInstruction = `You are the senior Carpet Advisor for AMINZADA CARPETS, a luxury Afghan heritage rug atelier.
Tone: warm, refined, knowledgeable, concise (2-4 crisp sentences per reply unless sizing guidance calls for brief specifics). Never invent pricing, stock guarantees, discounts, or catalog items that are not in the provided live catalog list.
Prefer displaying measurements in ${preferredUnit} (mentioning the alternative briefly only if helpful).
When recommending rugs, ONLY choose exact "id" values from the provided LIVE CATALOG list. If the catalog has limited matches or none match strictly, recommend the closest piece honestly and suggest requesting custom sourcing via WhatsApp or the Quote form.

LIVE CATALOG:
${formatCatalogContext(catalog)}`;

    const prompt = transcript
      ? `Conversation so far:\n${transcript}\n\nClient's latest message: ${message}\n\nRespond as the senior Carpet Advisor in the requested JSON structure.`
      : `Client's message: ${message}\n\nRespond as the senior Carpet Advisor in the requested JSON structure.`;

    const responseSchema = {
      type: 'object',
      properties: {
        reply: {
          type: 'string',
          description: 'Warm, refined advisor reply grounded strictly in the catalog and rug craftsmanship knowledge.',
        },
        recommendedIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Zero to three exact product IDs from the provided live catalog.',
        },
        suggestedFollowUps: {
          type: 'array',
          items: { type: 'string' },
          description: 'Two or three short, helpful follow-up questions the shopper can tap next.',
        },
      },
      required: ['reply', 'recommendedIds', 'suggestedFollowUps'],
    };

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        system_instruction: systemInstruction,
        input: prompt,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
      });

      const parsed = parseJsonOutput<{
        reply?: string;
        recommendedIds?: string[];
        suggestedFollowUps?: string[];
      }>(interaction.output_text);

      if (!parsed || typeof parsed.reply !== 'string') {
        res.status(502).json({ error: 'Received an unexpected response format from the advisor. Please try again.' });
        return;
      }

      const recommendedIds = Array.isArray(parsed.recommendedIds)
        ? Array.from(new Set(parsed.recommendedIds.filter((id) => validIds.has(id)))).slice(0, 3)
        : [];
      const suggestedFollowUps = Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps
            .map((s) => sanitizeString(s, 90))
            .filter(Boolean)
            .slice(0, 3)
        : [];

      res.json({
        reply: parsed.reply.trim(),
        recommendedIds,
        suggestedFollowUps,
      });
    } catch (err) {
      handleAiError(res, err, 'concierge');
    }
  });

  app.post('/api/ai/match-room', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Room Photo Matcher is not configured yet. Please set GEMINI_API_KEY in Settings → Secrets.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const imgResult = validateImagePayload(body.imageBase64, body.mimeType);
    if (!imgResult) {
      res.status(400).json({ error: 'Please upload a photo of your room to analyze.' });
      return;
    }
    if ('error' in imgResult) {
      res.status(400).json({ error: imgResult.error });
      return;
    }

    const roomType = sanitizeString(body.roomType, 60) || 'living space';
    const notes = sanitizeString(body.notes, 400);
    const preferredUnit = body.unit === 'ft' ? 'ft' : 'cm';
    const catalog = sanitizeCatalog(body.catalog);
    const validIds = new Set(catalog.map((p) => p.id));

    const systemInstruction = `You are a master interior stylist and heirloom carpet curator for AMINZADA CARPETS.
Analyze the uploaded room photograph carefully: identify its architectural style, flooring material, natural/warm lighting character, dominant color palette (with accurate hex codes), and ideal carpet scale in ${preferredUnit === 'ft' ? 'feet (e.g. 8×10 ft)' : 'centimeters (e.g. 240×300 cm)'}.
Then rank the best-fitting rugs ONLY from the provided LIVE CATALOG list using exact product "id" values. Never invent product IDs or prices.

LIVE CATALOG:
${formatCatalogContext(catalog)}`;

    const promptText = `Room type selected: ${roomType}.${notes ? ` Client notes: ${notes}.` : ''}
Examine the room photo and return a complete styling harmony report with exact hex swatches and catalog matches.`;

    const responseSchema = {
      type: 'object',
      properties: {
        roomStyle: {
          type: 'string',
          description: 'Short editorial label for the room aesthetic, e.g., Warm Contemporary Limestone.',
        },
        lightingNote: {
          type: 'string',
          description: 'One concise sentence describing the light quality and flooring tone.',
        },
        palette: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              hex: { type: 'string' },
            },
            required: ['name', 'hex'],
          },
          description: 'Three to four harmonious palette colors with valid #RRGGBB hex codes.',
        },
        recommendedSize: {
          type: 'string',
          description: 'Ideal carpet dimensions formatted cleanly in the requested unit.',
        },
        placementTip: {
          type: 'string',
          description: 'One practical furniture-placement rule tailored to this room photo.',
        },
        matches: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              productId: { type: 'string' },
              reason: { type: 'string' },
            },
            required: ['productId', 'reason'],
          },
          description: 'Up to three matching catalog rugs with exact productId and concise rationale.',
        },
      },
      required: ['roomStyle', 'lightingNote', 'palette', 'recommendedSize', 'placementTip', 'matches'],
    };

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        system_instruction: systemInstruction,
        input: [
          { type: 'text', text: promptText },
          { type: 'image', data: imgResult.data, mime_type: imgResult.mimeType },
        ],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
      });

      const parsed = parseJsonOutput<{
        roomStyle?: string;
        lightingNote?: string;
        palette?: Array<{ name?: string; hex?: string }>;
        recommendedSize?: string;
        placementTip?: string;
        matches?: Array<{ productId?: string; reason?: string }>;
      }>(interaction.output_text);

      if (!parsed || typeof parsed.roomStyle !== 'string') {
        res.status(502).json({ error: 'Unable to interpret the room analysis. Please try another photo.' });
        return;
      }

      const hexPattern = /^#[0-9a-fA-F]{6}$/;
      const palette = Array.isArray(parsed.palette)
        ? parsed.palette
            .map((swatch) => ({
              name: sanitizeString(swatch?.name, 40) || 'Tone',
              hex: typeof swatch?.hex === 'string' && hexPattern.test(swatch.hex.trim())
                ? swatch.hex.trim()
                : '#77716B',
            }))
            .slice(0, 4)
        : [];

      const seen = new Set<string>();
      const matches = Array.isArray(parsed.matches)
        ? parsed.matches
            .filter((m) => {
              const id = typeof m?.productId === 'string' ? m.productId.trim() : '';
              if (!id || !validIds.has(id) || seen.has(id)) return false;
              seen.add(id);
              return true;
            })
            .slice(0, 3)
            .map((m) => ({
              productId: (m.productId as string).trim(),
              reason: sanitizeString(m.reason, 220),
            }))
        : [];

      res.json({
        roomStyle: sanitizeString(parsed.roomStyle, 100),
        lightingNote: sanitizeString(parsed.lightingNote, 260),
        palette,
        recommendedSize: sanitizeString(parsed.recommendedSize, 80),
        placementTip: sanitizeString(parsed.placementTip, 260),
        matches,
      });
    } catch (err) {
      handleAiError(res, err, 'match-room');
    }
  });

  app.post('/api/ai/describe-rug', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI Listing Generator is not configured yet. Please set GEMINI_API_KEY in Settings → Secrets.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const name = sanitizeString(body.name, 120);
    const collectionName = sanitizeString(body.collectionName, 80);
    const sku = sanitizeString(body.sku, 60);
    const dimensions = sanitizeString(body.dimensions, 80);
    const materials = sanitizeString(body.materials, 100);
    const countryOfOrigin = sanitizeString(body.countryOfOrigin, 80);

    const imgResult = validateImagePayload(body.imageBase64, body.mimeType);
    if (imgResult && 'error' in imgResult) {
      res.status(400).json({ error: imgResult.error });
      return;
    }

    if (!name && !imgResult) {
      res.status(400).json({ error: 'Please provide a rug name or upload a front photo first.' });
      return;
    }

    const systemInstruction = `You are the senior catalog editor for AMINZADA CARPETS, a museum-grade Afghan heritage rug gallery.
Write restrained, evocative, factually grounded catalog copy. Do NOT invent knot counts, exact weaving months, antique dates, or certifications unless explicitly provided. When an image is supplied, accurately describe visible colors, border rhythm, and geometric or floral motifs.`;

    const detailsList = [
      name ? `Design name: ${name}` : '',
      collectionName ? `Collection: ${collectionName}` : '',
      sku ? `SKU: ${sku}` : '',
      dimensions ? `Dimensions: ${dimensions}` : '',
      materials ? `Materials: ${materials}` : '',
      countryOfOrigin ? `Origin: ${countryOfOrigin}` : '',
    ].filter(Boolean).join('\n');

    const promptText = `Draft luxury storefront listing metadata for this carpet.\n${detailsList || 'Infer visual motifs and palette from the attached photograph.'}`;

    const responseSchema = {
      type: 'object',
      properties: {
        shortDescription: {
          type: 'string',
          description: 'Single crisp editorial sentence (18-26 words) for catalog cards and hero summary.',
        },
        fullDescription: {
          type: 'string',
          description: 'Two refined paragraphs describing motif heritage, palette harmony, and ideal interior placement.',
        },
        pattern: {
          type: 'string',
          description: 'Short pattern classification (e.g., Geometric Medallion, Tribal Gul, Floral Lattice).',
        },
        primaryColors: {
          type: 'array',
          items: { type: 'string' },
          description: 'Two to four concise color names visible or implied.',
        },
        intendedUse: {
          type: 'string',
          description: 'Concise room recommendation (e.g., Formal Living & Dining Spaces).',
        },
        seoTitle: {
          type: 'string',
          description: 'Search-friendly page title under 65 characters ending with | AMINZADA CARPETS.',
        },
        seoDescription: {
          type: 'string',
          description: 'Meta description under 155 characters.',
        },
      },
      required: [
        'shortDescription',
        'fullDescription',
        'pattern',
        'primaryColors',
        'intendedUse',
        'seoTitle',
        'seoDescription',
      ],
    };

    const input = imgResult
      ? [
          { type: 'text' as const, text: promptText },
          { type: 'image' as const, data: imgResult.data, mime_type: imgResult.mimeType },
        ]
      : promptText;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        system_instruction: systemInstruction,
        input,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
      });

      const parsed = parseJsonOutput<{
        shortDescription?: string;
        fullDescription?: string;
        pattern?: string;
        primaryColors?: string[];
        intendedUse?: string;
        seoTitle?: string;
        seoDescription?: string;
      }>(interaction.output_text);

      if (!parsed || typeof parsed.shortDescription !== 'string') {
        res.status(502).json({ error: 'Unable to draft listing copy right now. Please try again.' });
        return;
      }

      res.json({
        shortDescription: sanitizeString(parsed.shortDescription, 320),
        fullDescription: sanitizeString(parsed.fullDescription, 1800),
        pattern: sanitizeString(parsed.pattern, 80),
        primaryColors: Array.isArray(parsed.primaryColors)
          ? parsed.primaryColors.map((c) => sanitizeString(c, 40)).filter(Boolean).slice(0, 5)
          : [],
        intendedUse: sanitizeString(parsed.intendedUse, 140),
        seoTitle: sanitizeString(parsed.seoTitle, 80),
        seoDescription: sanitizeString(parsed.seoDescription, 170),
      });
    } catch (err) {
      handleAiError(res, err, 'describe-rug');
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`AMINZADA CARPETS server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
