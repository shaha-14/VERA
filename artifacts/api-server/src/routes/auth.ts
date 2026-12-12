import { Router, type IRouter, type Request, type Response } from "express";
import {
  AuthLoginBody,
  AuthLoginResponse,
  AuthLogoutResponse,
  AuthMeResponse,
  AuthSignupBody,
  AuthSignupResponse,
  UpdateUserFavoritesBody,
  UpdateUserFavoritesResponse,
} from "@workspace/api-zod";
import { getSupabaseClient, isSupabaseConfigured } from "../lib/supabase";

const router: IRouter = Router();
const COOKIE_NAME = "vera_sb_token";

function isHttpsRequest(req: Request): boolean {
  return (
    req.secure ||
    req.headers["x-forwarded-proto"] === "https" ||
    process.env.NODE_ENV === "production"
  );
}

function getCookieOptions(req: Request) {
  const https = isHttpsRequest(req);
  return {
    httpOnly: true,
    sameSite: (https ? "none" : "lax") as "none" | "lax",
    secure: https,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

function setSessionCookie(req: Request, res: Response, accessToken: string) {
  res.cookie(COOKIE_NAME, accessToken, getCookieOptions(req));
}

async function fetchUserFavoritesFromTable(
  accessToken: string,
  userId: string,
): Promise<number[]> {
  const supabase = getSupabaseClient(accessToken);
  const { data, error } = await supabase
    .from("favourites")
    .select("product_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error || !Array.isArray(data)) {
    return [];
  }

  return data
    .map((row: { product_id: unknown }) => Number(row.product_id))
    .filter((id: number) => Number.isInteger(id));
}

async function fetchUserProfile(
  accessToken: string,
  userId: string,
  fallbackEmail: string,
  fallbackName: string,
) {
  const supabase = getSupabaseClient(accessToken);
  const [{ data: profileData }, favorites] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", userId)
      .maybeSingle(),
    fetchUserFavoritesFromTable(accessToken, userId),
  ]);

  return {
    id: userId,
    email: profileData?.email || fallbackEmail,
    fullName: profileData?.full_name || fallbackName,
    favorites,
  };
}

router.post("/auth/signup", async (req, res) => {
  if (!isSupabaseConfigured()) {
    res.status(400).json({ error: "Supabase is not configured.", code: 400 });
    return;
  }

  const parsed = AuthSignupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Please provide a valid name, email, and password (at least 6 characters).",
      code: 400,
    });
    return;
  }

  const { fullName, email, password } = parsed.data;
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (error || !data.user) {
      res.status(400).json({ error: error?.message ?? "Could not create account.", code: 400 });
      return;
    }

    if (data.session?.access_token) {
      setSessionCookie(req, res, data.session.access_token);
      const authedClient = getSupabaseClient(data.session.access_token);
      const { error: upsertErr } = await authedClient.from("profiles").upsert(
        {
          id: data.user.id,
          email: data.user.email ?? email,
          full_name: fullName,
        },
        { onConflict: "id" },
      );

      if (upsertErr) {
        req.log.error({ upsertErr }, "Supabase profiles upsert failed on signup");
      }

      const profile = await fetchUserProfile(
        data.session.access_token,
        data.user.id,
        data.user.email ?? email,
        fullName,
      );

      res.json(
        AuthSignupResponse.parse({
          user: profile,
          emailConfirmationRequired: false,
        }),
      );
      return;
    }

    res.json(
      AuthSignupResponse.parse({
        user: {
          id: data.user.id,
          email: data.user.email ?? email,
          fullName,
          favorites: [],
        },
        emailConfirmationRequired: true,
      }),
    );
  } catch (err) {
    req.log.error({ err }, "Supabase signup failed");
    res.status(400).json({ error: "Could not create account right now.", code: 400 });
  }
});

router.post("/auth/login", async (req, res) => {
  if (!isSupabaseConfigured()) {
    res.status(401).json({ error: "Supabase is not configured.", code: 401 });
    return;
  }

  const parsed = AuthLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(401).json({ error: "Please enter a valid email and password.", code: 401 });
    return;
  }

  const { email, password } = parsed.data;
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.session || !data.user) {
      const msg =
        error?.message === "Email not confirmed"
          ? "البريد الإلكتروني غير مؤكد بعد. يرجى تأكيد البريد الإلكتروني أو تعطيل خيار Confirm email في إعدادات Supabase Auth."
          : error?.message ?? "Invalid email or password.";
      res.status(401).json({ error: msg, code: 401 });
      return;
    }

    setSessionCookie(req, res, data.session.access_token);
    const metaName =
      typeof data.user.user_metadata?.full_name === "string"
        ? data.user.user_metadata.full_name
        : "";
    const profile = await fetchUserProfile(
      data.session.access_token,
      data.user.id,
      data.user.email ?? email,
      metaName,
    );

    res.json(
      AuthLoginResponse.parse({
        user: profile,
        emailConfirmationRequired: false,
      }),
    );
  } catch (err) {
    req.log.error({ err }, "Supabase login failed");
    res.status(401).json({ error: "Sign in failed. Please check your credentials.", code: 401 });
  }
});

router.post("/auth/logout", (req, res) => {
  const opts = getCookieOptions(req);
  res.clearCookie(COOKIE_NAME, {
    path: opts.path,
    sameSite: opts.sameSite,
    secure: opts.secure,
    httpOnly: opts.httpOnly,
  });
  res.json(AuthLogoutResponse.parse({ status: "ok" }));
});

router.get("/auth/me", async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || !isSupabaseConfigured()) {
    res.json(AuthMeResponse.parse({ user: null }));
    return;
  }

  try {
    const supabase = getSupabaseClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      const opts = getCookieOptions(req);
      res.clearCookie(COOKIE_NAME, {
        path: opts.path,
        sameSite: opts.sameSite,
        secure: opts.secure,
        httpOnly: opts.httpOnly,
      });
      res.json(AuthMeResponse.parse({ user: null }));
      return;
    }

    const metaName =
      typeof data.user.user_metadata?.full_name === "string"
        ? data.user.user_metadata.full_name
        : "";
    const profile = await fetchUserProfile(
      token,
      data.user.id,
      data.user.email ?? "",
      metaName,
    );

    res.json(AuthMeResponse.parse({ user: profile }));
  } catch (err) {
    req.log.error({ err }, "Failed to load Supabase session");
    res.json(AuthMeResponse.parse({ user: null }));
  }
});

router.put("/auth/favorites", async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || !isSupabaseConfigured()) {
    res.status(401).json({ error: "Authentication required.", code: 401 });
    return;
  }

  const parsed = UpdateUserFavoritesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(401).json({ error: "Invalid favorites payload.", code: 401 });
    return;
  }

  try {
    const supabase = getSupabaseClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({ error: "Session expired.", code: 401 });
      return;
    }

    const userId = data.user.id;
    const desiredIds = Array.from(
      new Set(parsed.data.favorites.filter((id) => Number.isInteger(id) && id > 0)),
    );

    const { data: existingRows, error: selectErr } = await supabase
      .from("favourites")
      .select("product_id")
      .eq("user_id", userId);

    if (selectErr) {
      req.log.error({ selectErr }, "Failed to read favourites table in Supabase");
      res.status(401).json({ error: selectErr.message, code: 401 });
      return;
    }

    const existingIds = new Set(
      (existingRows ?? []).map((r: { product_id: unknown }) => Number(r.product_id)),
    );
    const desiredSet = new Set(desiredIds);

    const toInsert = desiredIds
      .filter((id) => !existingIds.has(id))
      .map((product_id) => ({ user_id: userId, product_id }));

    const toDelete = Array.from(existingIds).filter((id) => !desiredSet.has(id));

    if (toInsert.length > 0) {
      const { error: insertErr } = await supabase
        .from("favourites")
        .upsert(toInsert, { onConflict: "user_id,product_id" });

      if (insertErr) {
        req.log.error({ insertErr }, "Failed to insert favourites in Supabase");
        res.status(401).json({ error: insertErr.message, code: 401 });
        return;
      }
    }

    if (toDelete.length > 0) {
      const { error: deleteErr } = await supabase
        .from("favourites")
        .delete()
        .eq("user_id", userId)
        .in("product_id", toDelete);

      if (deleteErr) {
        req.log.error({ deleteErr }, "Failed to delete favourites in Supabase");
        res.status(401).json({ error: deleteErr.message, code: 401 });
        return;
      }
    }

    const saved = await fetchUserFavoritesFromTable(token, userId);
    res.json(UpdateUserFavoritesResponse.parse({ favorites: saved }));
  } catch (err) {
    req.log.error({ err }, "Failed to save favorites in Supabase favourites table");
    res.status(401).json({ error: "Could not save favorites.", code: 401 });
  }
});

export default router;
