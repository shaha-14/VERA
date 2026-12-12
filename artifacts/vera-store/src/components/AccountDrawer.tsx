import { useState } from "react";
import { Loader2, LogOut, User as UserIcon, X } from "lucide-react";
import {
  useAuthLogin,
  useAuthLogout,
  useAuthSignup,
  type AuthUser,
} from "@workspace/api-client-react";

interface AccountDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lang: "ar" | "en";
  user: AuthUser | null;
  favoritesCount: number;
  onAuthChange: (user: AuthUser | null) => void;
  onOpenFavorites: () => void;
}

export function AccountDrawer({
  open,
  onOpenChange,
  lang,
  user,
  favoritesCount,
  onAuthChange,
  onOpenFavorites,
}: AccountDrawerProps) {
  const en = lang === "en";
  const t = (ar: string, english: string) => (en ? english : ar);

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const loginMutation = useAuthLogin();
  const signupMutation = useAuthSignup();
  const logoutMutation = useAuthLogout();

  const busy = loginMutation.isPending || signupMutation.isPending || logoutMutation.isPending;

  if (!open) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    try {
      if (mode === "login") {
        const res = await loginMutation.mutateAsync({
          data: { email: email.trim(), password },
        });
        if (res.user) {
          onAuthChange(res.user);
          setPassword("");
          onOpenChange(false);
        }
      } else {
        const res = await signupMutation.mutateAsync({
          data: {
            fullName: fullName.trim(),
            email: email.trim(),
            password,
          },
        });
        if (res.emailConfirmationRequired) {
          setInfoMsg(
            t(
              "تم إنشاء حسابكِ بنجاح. يرجى تأكيد بريدكِ الإلكتروني ثم تسجيل الدخول.",
              "Account created. Please confirm your email address, then sign in.",
            ),
          );
          setMode("login");
          setPassword("");
        } else if (res.user) {
          onAuthChange(res.user);
          setPassword("");
          onOpenChange(false);
        }
      }
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: string } };
      setErrorMsg(
        apiErr?.data?.error ||
          t(
            "تعذر إتمام العملية. يرجى التحقق من البيانات والمحاولة مرة أخرى.",
            "Could not complete the request. Please check your details and try again.",
          ),
      );
    }
  };

  const handleLogout = async () => {
    setErrorMsg("");
    try {
      await logoutMutation.mutateAsync();
      onAuthChange(null);
      onOpenChange(false);
    } catch {
      onAuthChange(null);
      onOpenChange(false);
    }
  };

  return (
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
        aria-label={t("حساب VÉRA", "VÉRA Account")}
      >
        <div className="v-assistant-head">
          <div className="v-assistant-head-title">
            <UserIcon size={18} strokeWidth={1.5} style={{ color: "var(--v-gold)" }} />
            <div>
              <h2>{user ? t("حسابكِ في VÉRA", "Your VÉRA account") : t("حساب VÉRA", "VÉRA Account")}</h2>
              <small>
                {user
                  ? t("مفضلتكِ محفوظة ومتزامنة في حسابكِ", "Your favourites are synced to your account")
                  : t("سجّلي الدخول لحفظ مفضلتكِ عبر أجهزتكِ", "Sign in to save your favourites across devices")}
              </small>
            </div>
          </div>
          <button
            type="button"
            className="v-close"
            onClick={() => onOpenChange(false)}
            aria-label={t("إغلاق", "Close")}
          >
            <X size={20} />
          </button>
        </div>

        <div className="v-assistant-body">
          {user ? (
            <div className="v-account-profile">
              <div className="v-account-card">
                <span className="v-eyebrow">{t("عضوية الدار", "HOUSE MEMBER")}</span>
                <h3>{user.fullName || user.email}</h3>
                <p>{user.email}</p>
                <div className="v-account-stat">
                  <span>{t("الحقائب المحفوظة في المفضلة", "Saved in favourites")}</span>
                  <strong>{favoritesCount}</strong>
                </div>
              </div>
              <button
                type="button"
                className="v-btn v-outline"
                style={{ width: "100%" }}
                onClick={() => {
                  onOpenChange(false);
                  onOpenFavorites();
                }}
              >
                {t("عرض قائمة المفضلة", "View saved favourites")}
              </button>
              <button
                type="button"
                className="v-btn"
                style={{ width: "100%" }}
                disabled={busy}
                onClick={() => void handleLogout()}
              >
                <LogOut size={14} />
                {t("تسجيل الخروج", "Sign out")}
              </button>
            </div>
          ) : (
            <>
              <div className="v-account-tabs">
                <button
                  type="button"
                  className={mode === "login" ? "active" : ""}
                  onClick={() => {
                    setMode("login");
                    setErrorMsg("");
                  }}
                >
                  {t("تسجيل الدخول", "Sign in")}
                </button>
                <button
                  type="button"
                  className={mode === "signup" ? "active" : ""}
                  onClick={() => {
                    setMode("signup");
                    setErrorMsg("");
                  }}
                >
                  {t("إنشاء حساب", "Create account")}
                </button>
              </div>

              {infoMsg && (
                <div className="v-msg-bubble" style={{ background: "var(--v-ivory)", border: "1px solid var(--v-line)" }} role="status">
                  {infoMsg}
                </div>
              )}

              {errorMsg && (
                <div className="v-assistant-error" role="alert">
                  <span>{errorMsg}</span>
                </div>
              )}

              <form className="v-form" onSubmit={handleSubmit}>
                {mode === "signup" && (
                  <label className="v-field">
                    {t("الاسم الكامل", "Full name")}
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t("اسمكِ", "Your name")}
                      required
                      minLength={2}
                      disabled={busy}
                    />
                  </label>
                )}
                <label className="v-field">
                  {t("البريد الإلكتروني", "Email address")}
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    disabled={busy}
                  />
                </label>
                <label className="v-field">
                  {t("كلمة المرور", "Password")}
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("6 أحرف على الأقل", "At least 6 characters")}
                    required
                    minLength={6}
                    disabled={busy}
                  />
                </label>
                <button
                  type="submit"
                  className="v-btn"
                  style={{ width: "100%", marginTop: 8 }}
                  disabled={busy}
                >
                  {busy && <Loader2 size={14} className="animate-spin" />}
                  {mode === "login"
                    ? t("تسجيل الدخول", "Sign in")
                    : t("إنشاء الحساب", "Create account")}
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
