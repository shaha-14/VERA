import { useEffect, useRef, useState } from "react";
import { Loader2, Send, Sparkles, X, ArrowUpRight, ShoppingBag } from "lucide-react";
import { useRecommendHandbags } from "@workspace/api-client-react";
import {
  products as defaultProducts,
  formatPrice,
  type CurrencyCode,
  type Product,
} from "../data/products";

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedProductIds?: number[];
}

interface ShoppingAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lang: "ar" | "en";
  currency: CurrencyCode;
  rates?: Record<CurrencyCode, number>;
  catalog?: Product[];
  onAddToCart: (productId: number) => void;
  onSelectProduct: (productId: number) => void;
}

const QUICK_PROMPTS = {
  ar: [
    "أبحث عن حقيبة يومية بميزانية أقل من 150 د.ك",
    "أريد حقيبة سهرة فاخرة للمناسبات",
    "أحتاج حقيبة كبيرة وأنيقة للعمل أو الجامعة",
  ],
  en: [
    "Daily handbag under 150 KWD",
    "An elegant evening bag for a formal event",
    "A spacious luxury tote for work",
  ],
};

export function ShoppingAssistant({
  open,
  onOpenChange,
  lang,
  currency,
  rates,
  catalog,
  onAddToCart,
  onSelectProduct,
}: ShoppingAssistantProps) {
  const products = catalog && catalog.length > 0 ? catalog : defaultProducts;
  const en = lang === "en";
  const t = (ar: string, english: string) => (en ? english : ar);

  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [lastFailedText, setLastFailedText] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const recommendMutation = useRecommendHandbags();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, recommendMutation.isPending, errorMsg, open]);

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || recommendMutation.isPending) return;

    setErrorMsg("");
    setLastFailedText("");

    const userEntry: ChatEntry = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userEntry];
    setMessages(nextHistory);
    setInput("");

    try {
      const apiMessages = nextHistory.slice(-12).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const data = await recommendMutation.mutateAsync({
        data: {
          messages: apiMessages,
          lang,
          currency,
        },
      });

      const assistantEntry: ChatEntry = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        recommendedProductIds: data.recommendedProductIds,
      };
      setMessages((prev) => [...prev, assistantEntry]);
    } catch (err: unknown) {
      const apiErr = err as { status?: number; data?: { error?: string } };
      const status = apiErr?.status;
      let friendly = apiErr?.data?.error;

      if (!friendly) {
        if (status === 401) {
          friendly = t(
            "تعذر التحقق من صلاحية خدمة المساعد الذكي (401). يرجى المحاولة لاحقاً.",
            "Assistant authentication error (401). Please try again later.",
          );
        } else if (status === 429) {
          friendly = t(
            "تم تجاوز الحد المسموح من الطلبات مؤقتاً (429). يرجى الانتظار قليلاً ثم المحاولة.",
            "Rate limit reached (429). Please wait a moment and try again.",
          );
        } else {
          friendly = t(
            "تعذر الاتصال بمساعد التسوق حالياً. يرجى المحاولة مرة أخرى.",
            "Could not reach the shopping assistant right now. Please try again.",
          );
        }
      }

      setErrorMsg(friendly);
      setLastFailedText(trimmed);
      setMessages((prev) => prev.filter((m) => m.id !== userEntry.id));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendText(input);
  };

  const handleReset = () => {
    setMessages([]);
    setErrorMsg("");
    setLastFailedText("");
    setInput("");
  };

  return (
    <>
      <button
        type="button"
        className="v-assistant-fab"
        onClick={() => onOpenChange(true)}
        aria-label={t("فتح مساعد التسوق الذكي", "Open AI Shopping Assistant")}
      >
        <Sparkles size={15} strokeWidth={1.6} />
        <span>{t("مساعد التسوق الذكي", "AI Stylist")}</span>
      </button>

      {open && (
        <div
          className="v-assistant-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) onOpenChange(false);
          }}
        >
          <aside
            className="v-assistant-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t("مساعد التسوق الذكي من VÉRA", "VÉRA AI Shopping Assistant")}
          >
            <div className="v-assistant-head">
              <div className="v-assistant-head-title">
                <Sparkles size={18} strokeWidth={1.5} style={{ color: "var(--v-gold)" }} />
                <div>
                  <h2>{t("مستشارة VÉRA", "VÉRA Stylist")}</h2>
                  <small>
                    {t(
                      "نساعدكِ في اختيار الحقيبة الأنسب لذوقكِ وميزانيتكِ",
                      "Personal handbag recommendations for your style and budget",
                    )}
                  </small>
                </div>
              </div>
              <div className="v-assistant-head-actions">
                {messages.length > 0 && (
                  <button
                    type="button"
                    className="v-assistant-reset"
                    onClick={handleReset}
                  >
                    {t("محادثة جديدة", "New chat")}
                  </button>
                )}
                <button
                  type="button"
                  className="v-close"
                  onClick={() => onOpenChange(false)}
                  aria-label={t("إغلاق", "Close")}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="v-assistant-body" ref={scrollRef}>
              <div className="v-msg v-msg-assistant">
                <div className="v-msg-bubble">
                  {t(
                    "أهلاً بكِ في دار VÉRA. أخبريني بميزانيتكِ، اللون المفضل، الحجم، أو المناسبة، وسأقترح لكِ أنسب الحقائب من مجموعتنا.",
                    "Welcome to VÉRA. Tell me your budget, preferred colour, size, or occasion, and I will curate the best handbags from our collection.",
                  )}
                </div>
                {messages.length === 0 && (
                  <div className="v-assistant-prompts">
                    {QUICK_PROMPTS[lang].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="v-assistant-chip"
                        onClick={() => void sendText(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`v-msg ${msg.role === "user" ? "v-msg-user" : "v-msg-assistant"}`}
                >
                  <div className="v-msg-bubble">{msg.content}</div>
                  {msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                    <div className="v-rec-list">
                      {msg.recommendedProductIds.map((id) => {
                        const product = products.find((p) => p.id === id);
                        if (!product) return null;
                        const productName = en ? product.nameEn : product.name;
                        return (
                          <div className="v-rec-card" key={product.id}>
                            <img src={product.image} alt={productName} />
                            <div className="v-rec-meta">
                              <h4>{productName}</h4>
                              <span className="v-rec-price">
                                {formatPrice(product.price, currency, rates, lang)}
                              </span>
                              <div className="v-rec-actions">
                                <a
                                  href={`${import.meta.env.BASE_URL}product/${product.id}`}
                                  className="v-rec-link"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    onSelectProduct(product.id);
                                    onOpenChange(false);
                                  }}
                                >
                                  {t("عرض الحقيبة", "View bag")}
                                  <ArrowUpRight size={12} />
                                </a>
                                <button
                                  type="button"
                                  className="v-rec-add"
                                  onClick={() => onAddToCart(product.id)}
                                >
                                  <ShoppingBag size={12} />
                                  {t("أضيفي للسلة", "Add to bag")}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {recommendMutation.isPending && (
                <div className="v-assistant-loading" role="status">
                  <Loader2 size={14} className="animate-spin" />
                  <span>
                    {t("جاري اختيار أنسب الحقائب لكِ...", "Curating recommendations for you...")}
                  </span>
                </div>
              )}

              {errorMsg && (
                <div className="v-assistant-error" role="alert">
                  <span>{errorMsg}</span>
                  {lastFailedText && (
                    <button
                      type="button"
                      onClick={() => void sendText(lastFailedText)}
                    >
                      {t("إعادة المحاولة", "Try again")}
                    </button>
                  )}
                </div>
              )}
            </div>

            <form className="v-assistant-form" onSubmit={handleSubmit}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t(
                  "صفي الحقيبة أو الميزانية التي تبحثين عنها...",
                  "Describe the handbag or budget you have in mind...",
                )}
                aria-label={t("اكتبي رسالتك لمساعد التسوق", "Message the shopping assistant")}
                disabled={recommendMutation.isPending}
              />
              <button
                type="submit"
                className="v-assistant-send"
                disabled={!input.trim() || recommendMutation.isPending}
                aria-label={t("إرسال", "Send")}
              >
                <Send size={15} />
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
