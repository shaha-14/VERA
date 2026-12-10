export type Category = "كلاسيكية" | "كتف" | "كبيرة" | "كروس" | "مناسبات";
export type CurrencyCode = "KWD" | "USD" | "EUR" | "GBP" | "SAR" | "AED";

export const SUPPORTED_CURRENCIES: CurrencyCode[] = [
  "KWD",
  "USD",
  "EUR",
  "GBP",
  "SAR",
  "AED",
];

export type Product = {
  id: number;
  name: string;
  nameEn: string;
  category: Category;
  categoryEn: string;
  price: number;
  image: string;
  note: string;
  noteEn: string;
  description: string;
  descriptionEn: string;
  dimensions: string;
  dimensionsEn: string;
  label?: string;
  labelEn?: string;
  best?: boolean;
  newest?: boolean;
};

const img = (file: string) => `${import.meta.env.BASE_URL}images/${file}`;

export const products: Product[] = [
  {
    id: 1,
    name: "حقيبة إليان الكلاسيكية",
    nameEn: "Éliane Classic Bag",
    category: "كلاسيكية",
    categoryEn: "Classic",
    price: 189,
    image: img("vera-product-1.jpg"),
    note: "جلد طبيعي · بني كونياك",
    noteEn: "Genuine leather · cognac",
    description:
      "تصميم معماري خالد مستوحى من الأناقة الأوروبية الهادئة. مصنوعة من جلد طبيعي فاخر بدرجة البني الكونياك الدافئ مع قفل معدني بلمسة ذهبية ناعمة لترافقكِ في العمل والاجتماعات والمناسبات الراقية.",
    descriptionEn:
      "A timeless architectural silhouette inspired by quiet European craftsmanship. Made from genuine cognac leather with soft gold-tone hardware, suited for workdays, formal meetings, and refined dinners.",
    dimensions: "26 × 19 × 10 سم",
    dimensionsEn: "26 × 19 × 10 cm",
    label: "الأكثر طلباً",
    labelEn: "Bestseller",
    best: true,
  },
  {
    id: 2,
    name: "حقيبة لورين للكتف",
    nameEn: "Laurène Shoulder Bag",
    category: "كتف",
    categoryEn: "Shoulder",
    price: 164,
    image: img("vera-product-2.jpg"),
    note: "جلد ناعم · تاوب دافئ",
    noteEn: "Supple leather · warm taupe",
    description:
      "حقيبة كتف انسيابية بملمس جلد ناعم ولون تاوب محايد ينسجم بسهولة مع إطلالاتكِ اليومية والرسمية، بحزام مريح ومساحة داخلية مرتبة.",
    descriptionEn:
      "A fluid shoulder silhouette in supple warm-taupe leather that pairs effortlessly with daily and smart-casual attire, featuring a comfortable strap and organized interior.",
    dimensions: "28 × 17 × 9 سم",
    dimensionsEn: "28 × 17 × 9 cm",
    best: true,
  },
  {
    id: 3,
    name: "حقيبة ماريسا الكبيرة",
    nameEn: "Marisa Everyday Tote",
    category: "كبيرة",
    categoryEn: "Tote",
    price: 215,
    image: img("vera-product-3.jpg"),
    note: "جلد عاجي · مساحة رحبة",
    noteEn: "Ivory leather · generous interior",
    description:
      "رفيقة الأيام المزدحمة بأناقة لا تتنازل عن العملية. مصنوعة من جلد عاجي نقي بسعة رحبة تتسع لمستلزمات العمل والجامعة والسفر القصير.",
    descriptionEn:
      "An elevated everyday companion that balances minimalism with generous capacity. Crafted in clean ivory leather to carry work, university, and daily essentials with ease.",
    dimensions: "38 × 28 × 14 سم",
    dimensionsEn: "38 × 28 × 14 cm",
    label: "جديد",
    labelEn: "New",
    newest: true,
  },
  {
    id: 4,
    name: "حقيبة نوا كروس",
    nameEn: "Noa Crossbody",
    category: "كروس",
    categoryEn: "Crossbody",
    price: 142,
    image: img("vera-product-4.jpg"),
    note: "جلد أسود · لمسات ذهبية",
    noteEn: "Black leather · soft gold details",
    description:
      "حقيبة كروس أنيقة باللون الأسود الكلاسيكي وتفاصيل ذهبية هادئة، تمنحكِ حرية الحركة خلال اليوم وتنتقل معكِ بسلاسة إلى المساء.",
    descriptionEn:
      "A sleek black leather crossbody finished with understated soft-gold accents, offering hands-free ease from daytime errands to evening outings.",
    dimensions: "22 × 15 × 7 سم",
    dimensionsEn: "22 × 15 × 7 cm",
    best: true,
  },
  {
    id: 5,
    name: "حقيبة سيلين للمساء",
    nameEn: "Céline Evening Clutch",
    category: "مناسبات",
    categoryEn: "Occasion",
    price: 128,
    image: img("vera-product-5.jpg"),
    note: "ساتان شامبانيا · إصدار محدود",
    noteEn: "Champagne satin · limited edition",
    description:
      "قطعة مسائية حريرية بدرجة الشامبانيا الهادئة وإغلاق معدني رقيق، مصممة لتضفي إشراقة ناعمة على إطلالات السهرات والمناسبات الخاصة.",
    descriptionEn:
      "A refined evening clutch in luminous champagne satin with a delicate clasp, crafted to complement formal occasions and special evenings.",
    dimensions: "21 × 12 × 5 سم",
    dimensionsEn: "21 × 12 × 5 cm",
    label: "جديد",
    labelEn: "New",
    newest: true,
  },
  {
    id: 6,
    name: "حقيبة أماليا السرجية",
    nameEn: "Amalia Saddle Bag",
    category: "كتف",
    categoryEn: "Shoulder",
    price: 176,
    image: img("vera-product-6.jpg"),
    note: "جلد شوكولاتة · تصميم منحوت",
    noteEn: "Chocolate leather · sculpted silhouette",
    description:
      "حقيبة سرجية بخطوط منحوتة ولون شوكولاتة غني يعكس هوية VÉRA الدافئة، مثالية للإطلالات اليومية الراقية.",
    descriptionEn:
      "A sculpted saddle bag in rich dark chocolate leather reflecting VÉRA’s warm signature palette, designed for polished daily wear.",
    dimensions: "24 × 18 × 8 سم",
    dimensionsEn: "24 × 18 × 8 cm",
    newest: true,
  },
  {
    id: 7,
    name: "حقيبة إيزابيل الصغيرة",
    nameEn: "Isabelle Mini Crossbody",
    category: "كروس",
    categoryEn: "Crossbody",
    price: 139,
    image: img("vera-product-7.jpg"),
    note: "جلد عاجي · خفيفة وعملية",
    noteEn: "Ivory leather · light and considered",
    description:
      "حقيبة كروس صغيرة وخفيفة باللون العاجي، صُممت للخروجات السريعة واللقاءات النهارية بلمسة أنثوية ناعمة.",
    descriptionEn:
      "A lightweight mini crossbody in soft ivory leather, thoughtfully proportioned for effortless daytime outings and coffee dates.",
    dimensions: "19 × 13 × 6 سم",
    dimensionsEn: "19 × 13 × 6 cm",
  },
  {
    id: 8,
    name: "حقيبة أودري للمناسبات",
    nameEn: "Audrey Evening Bag",
    category: "مناسبات",
    categoryEn: "Occasion",
    price: 151,
    image: img("vera-product-8.jpg"),
    note: "مخمل أسود · لمسة مسائية",
    noteEn: "Black velvet · an evening finish",
    description:
      "حقيبة مناسبات فاخرة من المخمل الأسود العميق بتفاصيل دقيقة، تمنح إطلالتكِ المسائية حضوراً كلاسيكياً لافتاً.",
    descriptionEn:
      "An opulent evening bag in deep black velvet with refined detailing, bringing classic poise to formal dinners and celebrations.",
    dimensions: "20 × 13 × 6 سم",
    dimensionsEn: "20 × 13 × 6 cm",
  },
];

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbolEn: string; symbolAr: string; decimals: number; label: string }
> = {
  KWD: { symbolEn: "KWD", symbolAr: "د.ك", decimals: 3, label: "KWD" },
  USD: { symbolEn: "$", symbolAr: "$", decimals: 2, label: "USD" },
  EUR: { symbolEn: "€", symbolAr: "€", decimals: 2, label: "EUR" },
  GBP: { symbolEn: "£", symbolAr: "£", decimals: 2, label: "GBP" },
  SAR: { symbolEn: "SAR", symbolAr: "ر.س", decimals: 2, label: "SAR" },
  AED: { symbolEn: "AED", symbolAr: "د.إ", decimals: 2, label: "AED" },
};

export function formatPrice(
  kwdAmount: number,
  currency: CurrencyCode,
  rates: Record<CurrencyCode, number> | undefined,
  lang: "ar" | "en",
): string {
  const rate = currency === "KWD" ? 1 : rates?.[currency];
  const effectiveCurrency: CurrencyCode = rate && rate > 0 ? currency : "KWD";
  const effectiveRate = effectiveCurrency === "KWD" ? 1 : (rate as number);
  const meta = CURRENCY_META[effectiveCurrency];
  const converted = (kwdAmount * effectiveRate).toFixed(meta.decimals);

  if (effectiveCurrency === "USD" || effectiveCurrency === "EUR" || effectiveCurrency === "GBP") {
    return `${meta.symbolEn}${converted}`;
  }

  return lang === "ar"
    ? `${converted} ${meta.symbolAr}`
    : `${meta.symbolEn} ${converted}`;
}
