import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export interface StoreProductRecord {
  id: number;
  name: string;
  nameEn: string;
  category: string;
  categoryEn: string;
  price: number;
  image: string;
  note: string;
  noteEn: string;
  description: string;
  descriptionEn: string;
  dimensions: string;
  dimensionsEn: string;
  label: string | null;
  labelEn: string | null;
  best: boolean;
  newest: boolean;
}

export const FALLBACK_PRODUCTS: StoreProductRecord[] = [
  {
    id: 1,
    name: "حقيبة إليان الكلاسيكية",
    nameEn: "Éliane Classic Bag",
    category: "كلاسيكية",
    categoryEn: "Classic",
    price: 189,
    image: "vera-product-1.jpg",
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
    newest: false,
  },
  {
    id: 2,
    name: "حقيبة لورين للكتف",
    nameEn: "Laurène Shoulder Bag",
    category: "كتف",
    categoryEn: "Shoulder",
    price: 164,
    image: "vera-product-2.jpg",
    note: "جلد ناعم · تاوب دافئ",
    noteEn: "Supple leather · warm taupe",
    description:
      "حقيبة كتف انسيابية بملمس جلد ناعم ولون تاوب محايد ينسجم بسهولة مع إطلالاتكِ اليومية والرسمية، بحزام مريح ومساحة داخلية مرتبة.",
    descriptionEn:
      "A fluid shoulder silhouette in supple warm-taupe leather that pairs effortlessly with daily and smart-casual attire, featuring a comfortable strap and organized interior.",
    dimensions: "28 × 17 × 9 سم",
    dimensionsEn: "28 × 17 × 9 cm",
    label: null,
    labelEn: null,
    best: true,
    newest: false,
  },
  {
    id: 3,
    name: "حقيبة ماريسا الكبيرة",
    nameEn: "Marisa Everyday Tote",
    category: "كبيرة",
    categoryEn: "Tote",
    price: 215,
    image: "vera-product-3.jpg",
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
    best: false,
    newest: true,
  },
  {
    id: 4,
    name: "حقيبة نوا كروس",
    nameEn: "Noa Crossbody",
    category: "كروس",
    categoryEn: "Crossbody",
    price: 142,
    image: "vera-product-4.jpg",
    note: "جلد أسود · لمسات ذهبية",
    noteEn: "Black leather · soft gold details",
    description:
      "حقيبة كروس أنيقة باللون الأسود الكلاسيكي وتفاصيل ذهبية هادئة، تمنحكِ حرية الحركة خلال اليوم وتنتقل معكِ بسلاسة إلى المساء.",
    descriptionEn:
      "A sleek black leather crossbody finished with understated soft-gold accents, offering hands-free ease from daytime errands to evening outings.",
    dimensions: "22 × 15 × 7 سم",
    dimensionsEn: "22 × 15 × 7 cm",
    label: null,
    labelEn: null,
    best: true,
    newest: false,
  },
  {
    id: 5,
    name: "حقيبة سيلين للمساء",
    nameEn: "Céline Evening Clutch",
    category: "مناسبات",
    categoryEn: "Occasion",
    price: 128,
    image: "vera-product-5.jpg",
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
    best: false,
    newest: true,
  },
  {
    id: 6,
    name: "حقيبة أماليا السرجية",
    nameEn: "Amalia Saddle Bag",
    category: "كتف",
    categoryEn: "Shoulder",
    price: 176,
    image: "vera-product-6.jpg",
    note: "جلد شوكولاتة · تصميم منحوت",
    noteEn: "Chocolate leather · sculpted silhouette",
    description:
      "حقيبة سرجية بخطوط منحوتة ولون شوكولاتة غني يعكس هوية VÉRA الدافئة، مثالية للإطلالات اليومية الراقية.",
    descriptionEn:
      "A sculpted saddle bag in rich dark chocolate leather reflecting VÉRA’s warm signature palette, designed for polished daily wear.",
    dimensions: "24 × 18 × 8 سم",
    dimensionsEn: "24 × 18 × 8 cm",
    label: null,
    labelEn: null,
    best: false,
    newest: true,
  },
  {
    id: 7,
    name: "حقيبة إيزابيل الصغيرة",
    nameEn: "Isabelle Mini Crossbody",
    category: "كروس",
    categoryEn: "Crossbody",
    price: 139,
    image: "vera-product-7.jpg",
    note: "جلد عاجي · خفيفة وعملية",
    noteEn: "Ivory leather · light and considered",
    description:
      "حقيبة كروس صغيرة وخفيفة باللون العاجي، صُممت للخروجات السريعة واللقاءات النهارية بلمسة أنثوية ناعمة.",
    descriptionEn:
      "A lightweight mini crossbody in soft ivory leather, thoughtfully proportioned for effortless daytime outings and coffee dates.",
    dimensions: "19 × 13 × 6 سم",
    dimensionsEn: "19 × 13 × 6 cm",
    label: null,
    labelEn: null,
    best: false,
    newest: false,
  },
  {
    id: 8,
    name: "حقيبة أودري للمناسبات",
    nameEn: "Audrey Evening Bag",
    category: "مناسبات",
    categoryEn: "Occasion",
    price: 151,
    image: "vera-product-8.jpg",
    note: "مخمل أسود · لمسة مسائية",
    noteEn: "Black velvet · an evening finish",
    description:
      "حقيبة مناسبات فاخرة من المخمل الأسود العميق بتفاصيل دقيقة، تمنح إطلالتكِ المسائية حضوراً كلاسيكياً لافتاً.",
    descriptionEn:
      "An opulent evening bag in deep black velvet with refined detailing, bringing classic poise to formal dinners and celebrations.",
    dimensions: "20 × 13 × 6 سم",
    dimensionsEn: "20 × 13 × 6 cm",
    label: null,
    labelEn: null,
    best: false,
    newest: false,
  },
];

interface SupabaseProductRow {
  id: number;
  name: string;
  name_en: string;
  category: string;
  category_en: string;
  price: number | string;
  image: string;
  note: string;
  note_en: string;
  description: string;
  description_en: string;
  dimensions: string;
  dimensions_en: string;
  label: string | null;
  label_en: string | null;
  best: boolean;
  newest: boolean;
}

export async function loadStoreProducts(): Promise<{
  products: StoreProductRecord[];
  source: "supabase" | "fallback";
  setupRequired: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { products: FALLBACK_PRODUCTS, source: "fallback", setupRequired: true };
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error || !data || data.length === 0) {
      return {
        products: FALLBACK_PRODUCTS,
        source: "fallback",
        setupRequired: Boolean(error?.code === "PGRST205" || !data?.length),
      };
    }

    const mapped: StoreProductRecord[] = (data as SupabaseProductRow[]).map((row) => ({
      id: Number(row.id),
      name: row.name,
      nameEn: row.name_en,
      category: row.category,
      categoryEn: row.category_en,
      price: Number(row.price),
      image: row.image,
      note: row.note,
      noteEn: row.note_en,
      description: row.description,
      descriptionEn: row.description_en,
      dimensions: row.dimensions,
      dimensionsEn: row.dimensions_en,
      label: row.label ?? null,
      labelEn: row.label_en ?? null,
      best: Boolean(row.best),
      newest: Boolean(row.newest),
    }));

    return { products: mapped, source: "supabase", setupRequired: false };
  } catch {
    return { products: FALLBACK_PRODUCTS, source: "fallback", setupRequired: true };
  }
}
