import { Router, type IRouter } from "express";
import { openrouter } from "@workspace/integrations-openrouter-ai";
import {
  GetExchangeRatesResponse,
  RecommendHandbagsBody,
  RecommendHandbagsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const SUPPORTED_CURRENCIES = ["KWD", "USD", "EUR", "GBP", "SAR", "AED"] as const;
type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

interface CachedRates {
  base: string;
  rates: Record<CurrencyCode, number>;
  updatedAt: string;
  fetchedAtMs: number;
}

const RATES_CACHE_TTL_MS = 15 * 60 * 1000;
let ratesCache: CachedRates | null = null;

async function fetchLiveExchangeRates(): Promise<CachedRates> {
  if (ratesCache && Date.now() - ratesCache.fetchedAtMs < RATES_CACHE_TTL_MS) {
    return ratesCache;
  }

  const response = await fetch("https://open.er-api.com/v6/latest/KWD", {
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Exchange rate API returned HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    result?: string;
    base_code?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
  };

  if (json.result !== "success" || !json.rates) {
    throw new Error("Exchange rate API returned an invalid payload");
  }

  const rates: Record<CurrencyCode, number> = {
    KWD: 1,
    USD: Number(json.rates.USD),
    EUR: Number(json.rates.EUR),
    GBP: Number(json.rates.GBP),
    SAR: Number(json.rates.SAR),
    AED: Number(json.rates.AED),
  };

  for (const code of SUPPORTED_CURRENCIES) {
    if (!Number.isFinite(rates[code]) || rates[code] <= 0) {
      throw new Error(`Missing or invalid exchange rate for ${code}`);
    }
  }

  ratesCache = {
    base: "KWD",
    rates,
    updatedAt: json.time_last_update_utc ?? new Date().toUTCString(),
    fetchedAtMs: Date.now(),
  };

  return ratesCache;
}

router.get("/exchange-rates", async (req, res) => {
  try {
    const data = await fetchLiveExchangeRates();
    const payload = GetExchangeRatesResponse.parse({
      base: data.base,
      rates: data.rates,
      updatedAt: data.updatedAt,
    });
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch live exchange rates");
    res.status(502).json({
      error: "Unable to connect to the exchange rate service.",
      code: 502,
    });
  }
});

interface CatalogItem {
  id: number;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  priceKwd: number;
  color: string;
  material: string;
  size: string;
  occasions: string;
  styleNote: string;
}

const VERA_CATALOG: CatalogItem[] = [
  {
    id: 1,
    nameAr: "حقيبة إليان الكلاسيكية",
    nameEn: "Éliane Classic Bag",
    categoryAr: "كلاسيكية",
    categoryEn: "Classic",
    priceKwd: 189,
    color: "Cognac brown (بني كونياك)",
    material: "Genuine leather (جلد طبيعي)",
    size: "Medium structured",
    occasions: "Formal, work, refined daily wear, dinners",
    styleNote: "Bestseller, timeless European structured silhouette",
  },
  {
    id: 2,
    nameAr: "حقيبة لورين للكتف",
    nameEn: "Laurène Shoulder Bag",
    categoryAr: "كتف",
    categoryEn: "Shoulder",
    priceKwd: 164,
    color: "Warm taupe / beige (تاوب دافئ / بيج)",
    material: "Supple soft leather (جلد ناعم)",
    size: "Medium",
    occasions: "Daily wear, work, brunch, smart casual",
    styleNote: "Bestseller, effortless soft shoulder drape",
  },
  {
    id: 3,
    nameAr: "حقيبة ماريسا الكبيرة",
    nameEn: "Marisa Everyday Tote",
    categoryAr: "كبيرة",
    categoryEn: "Tote",
    priceKwd: 215,
    color: "Ivory (عاجي)",
    material: "Ivory leather (جلد عاجي)",
    size: "Large / spacious (كبيرة ورحبة)",
    occasions: "Work, university, travel, everyday essentials",
    styleNote: "New release, generous interior with clean minimalist lines",
  },
  {
    id: 4,
    nameAr: "حقيبة نوا كروس",
    nameEn: "Noa Crossbody",
    categoryAr: "كروس",
    categoryEn: "Crossbody",
    priceKwd: 142,
    color: "Black with soft gold hardware (أسود بلمسات ذهبية)",
    material: "Black leather (جلد أسود)",
    size: "Small-to-medium",
    occasions: "Daily wear, shopping, hands-free outings, casual-chic evenings",
    styleNote: "Bestseller, sleek versatile crossbody",
  },
  {
    id: 5,
    nameAr: "حقيبة سيلين للمساء",
    nameEn: "Céline Evening Clutch",
    categoryAr: "مناسبات",
    categoryEn: "Occasion",
    priceKwd: 128,
    color: "Champagne / soft gold (شامبانيا / ذهبي هادئ)",
    material: "Champagne satin (ساتان شامبانيا)",
    size: "Compact clutch",
    occasions: "Weddings, galas, formal evenings, special occasions",
    styleNote: "New limited edition, lowest-priced piece in the collection",
  },
  {
    id: 6,
    nameAr: "حقيبة أماليا السرجية",
    nameEn: "Amalia Saddle Bag",
    categoryAr: "كتف",
    categoryEn: "Shoulder",
    priceKwd: 176,
    color: "Dark chocolate brown (شوكولاتة داكن)",
    material: "Sculpted leather (جلد منحوت)",
    size: "Medium",
    occasions: "Daily wear, smart casual, city outings, work",
    styleNote: "New release, sculpted contemporary saddle silhouette",
  },
  {
    id: 7,
    nameAr: "حقيبة إيزابيل الصغيرة",
    nameEn: "Isabelle Mini Crossbody",
    categoryAr: "كروس",
    categoryEn: "Crossbody",
    priceKwd: 139,
    color: "Ivory (عاجي)",
    material: "Ivory leather (جلد عاجي)",
    size: "Mini / lightweight (صغيرة وخفيفة)",
    occasions: "Daily wear, light outings, coffee dates, travel",
    styleNote: "Light, practical, feminine mini crossbody",
  },
  {
    id: 8,
    nameAr: "حقيبة أودري للمناسبات",
    nameEn: "Audrey Evening Bag",
    categoryAr: "مناسبات",
    categoryEn: "Occasion",
    priceKwd: 151,
    color: "Black (أسود)",
    material: "Black velvet (مخمل أسود)",
    size: "Compact evening bag",
    occasions: "Formal events, weddings, evening dinners, parties",
    styleNote: "Refined velvet evening statement",
  },
];

const VALID_PRODUCT_IDS = new Set(VERA_CATALOG.map((p) => p.id));

function extractUpstreamStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null) {
    const e = err as { status?: unknown; statusCode?: unknown; code?: unknown };
    if (typeof e.status === "number") return e.status;
    if (typeof e.statusCode === "number") return e.statusCode;
  }
  return undefined;
}

function parseAssistantJson(raw: string): { reply: string; recommendedProductIds: number[] } {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as {
      reply?: unknown;
      recommendedProductIds?: unknown;
    };
    const reply = typeof parsed.reply === "string" ? parsed.reply.trim() : "";
    const ids = Array.isArray(parsed.recommendedProductIds)
      ? Array.from(
          new Set(
            parsed.recommendedProductIds
              .map((v) => Number(v))
              .filter((id) => Number.isInteger(id) && VALID_PRODUCT_IDS.has(id)),
          ),
        ).slice(0, 4)
      : [];

    if (reply) {
      return { reply, recommendedProductIds: ids };
    }
  } catch {
    // Fall through to plain text fallback if the model did not return JSON
  }

  return {
    reply: cleaned || "يسعدني مساعدتكِ في اختيار الحقيبة المناسبة من مجموعة VÉRA.",
    recommendedProductIds: [],
  };
}

router.post("/assistant/recommend", async (req, res) => {
  const parsedBody = RecommendHandbagsBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({
      error: "Invalid assistant request payload.",
      code: 400,
    });
    return;
  }

  const { messages, lang, currency } = parsedBody.data;

  let conversionNote = "Active store currency: KWD (1 KWD = 1 KWD).";
  if (currency !== "KWD") {
    try {
      const liveRates = await fetchLiveExchangeRates();
      const rate = liveRates.rates[currency as CurrencyCode];
      conversionNote = `Active store currency: ${currency} (live rate: 1 KWD = ${rate.toFixed(4)} ${currency}). Convert budgets or prices accurately when communicating in ${currency}.`;
    } catch {
      conversionNote = `Active store currency: ${currency} (live rate temporarily unavailable; base prices are in KWD).`;
    }
  }

  const catalogLines = VERA_CATALOG.map(
    (p) =>
      `- ID ${p.id}: ${p.nameAr} | ${p.nameEn} | Category: ${p.categoryAr} (${p.categoryEn}) | Price: ${p.priceKwd} KWD | Color: ${p.color} | Material: ${p.material} | Size: ${p.size} | Occasions: ${p.occasions} | Notes: ${p.styleNote}`,
  ).join("\n");

  const systemPrompt = `You are the personal luxury handbag stylist and AI Shopping Assistant for VÉRA (Kuwait).
Brand personality: refined, warm, attentive, European luxury minimalism. Never use emojis.

${conversionNote}

AUTHORITATIVE VÉRA CATALOG (ONLY THESE 8 HANDBAGS EXIST):
${catalogLines}

STRICT RULES:
1. Language: Reply in the same language the customer wrote in (Arabic if they write in Arabic, English if they write in English; default to ${lang === "en" ? "English" : "Arabic"} if unclear).
2. Catalog-only: You may ONLY recommend handbags from the 8 items above. NEVER invent products, colors, discounts, or prices that are not listed above.
3. Budget discipline:
   - Carefully read any budget the customer mentions (in KWD or another currency).
   - ONLY put a handbag's ID in "recommendedProductIds" if its price fits within the customer's stated budget.
   - If NO handbag fits their stated budget (our collection starts at 128 KWD — Céline Evening Clutch / حقيبة سيلين للمساء), set "recommendedProductIds" to [] and politely explain that our prices start at 128 KWD, mention the closest option(s) without pushing, and ask whether they would like to see those closest options above their budget.
   - ONLY include over-budget IDs in "recommendedProductIds" if the customer explicitly agrees in a subsequent message.
4. Personalization: Match color, size, style, and occasion (daily, work/formal, evening/events) to the best 1-3 bags and explain briefly why each suits them.
5. Output format: Respond ONLY with a valid JSON object (no markdown fences, no extra text outside JSON):
{
  "reply": "Warm, concise recommendation text in the customer's language",
  "recommendedProductIds": [1, 4]
}`;

  try {
    const completion = await openrouter.chat.completions.create({
      model: "google/gemini-2.5-flash-lite",
      max_tokens: 8192,
      temperature: 0.35,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
    });

    const rawContent = completion.choices[0]?.message?.content ?? "";
    const result = parseAssistantJson(rawContent);
    const validated = RecommendHandbagsResponse.parse(result);
    res.json(validated);
  } catch (err) {
    const status = extractUpstreamStatus(err);
    req.log.error({ err, status }, "OpenRouter assistant recommendation failed");

    if (status === 401) {
      res.status(401).json({
        error:
          lang === "en"
            ? "Assistant authentication failed (401). Please try again later."
            : "تعذر التحقق من صلاحية خدمة المساعد الذكي (401). يرجى المحاولة لاحقاً.",
        code: 401,
      });
      return;
    }

    if (status === 429) {
      res.status(429).json({
        error:
          lang === "en"
            ? "The assistant is receiving too many requests right now (429). Please wait a moment and try again."
            : "تم تجاوز الحد المسموح من الطلبات مؤقتاً (429). يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.",
        code: 429,
      });
      return;
    }

    res.status(502).json({
      error:
        lang === "en"
          ? "Could not reach the shopping assistant right now. Please try again."
          : "تعذر الاتصال بمساعد التسوق حالياً. يرجى المحاولة مرة أخرى.",
      code: 502,
    });
  }
});

export default router;
