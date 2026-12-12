import { Router, type IRouter, type Response } from "express";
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

function setSessionCookie(res: Response, accessToken: string) {
  res.cookie(COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

async function fetchUserProfile(accessToken: string, userId: string, fallbackEmail: string, fallbackName: string) {
  const supabase = getSupabaseClient(accessToken);
  const { data } = await supabase
    .from("profiles")
    .select("full_name, email, favorites")
    .eq("id", userId)
    .maybeSingle();

  return {
    id: userId,
    email: data?.email || fallbackEmail,
    fullName: data?.full_name || fallbackName,
    favorites: Array.isArray(data?.favorites)
      ? data.favorites.map((v: unknown) => Number(v)).filter((n: number) => Number.isInteger(n))
      : [],
  };
}

router.post("/auth/signup", async (req, res) => {
  if (!isSupabaseConfigured()) {
    res.status(400).json({ error: "Supabase is not configured.", code: 400 });
    return;
  }

  const parsed = AuthSignupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide a valid name, email, and password (at least 6 characters).", code: 400 });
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
      setSessionCookie(res, data.session.access_token);
      const authedClient = getSupabaseClient(data.session.access_token);
      await authedClient.from("profiles").upsert(
        {
          id: data.user.id,
          email: data.user.email ?? email,
          full_name: fullName,
        },
        { onConflict: "id" },
      );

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
      res.status(401).json({ error: error?.message ?? "Invalid email or password.", code: 401 });
      return;
    }

    setSessionCookie(res, data.session.access_token);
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

router.post("/auth/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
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
      res.clearCookie(COOKIE_NAME, { path: "/" });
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

    const uniqueFavs = Array.from(new Set(parsed.data.favorites));
    const metaName =
      typeof data.user.user_metadata?.full_name === "string"
        ? data.user.user_metadata.full_name
        : "";

    await supabase.from("profiles").upsert(
      {
        id: data.user.id,
        email: data.user.email ?? "",
        full_name: metaName,
        favorites: uniqueFavs,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    res.json(UpdateUserFavoritesResponse.parse({ favorites: uniqueFavs }));
  } catch (err) {
    req.log.error({ err }, "Failed to save favorites in Supabase");
    res.status(401).json({ error: "Could not save favorites.", code: 401 });
  }
});

export default router;
