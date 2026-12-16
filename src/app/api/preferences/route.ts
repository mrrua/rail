import { cookies } from "next/headers";
import { cleanPreference, PREFERENCE_MAX_AGE } from "@/lib/preferences";

export async function POST(request: Request) {
  // Other sites cannot send JSON here without a CORS preflight, which is never granted.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }
  const body = (await request.json().catch(() => null)) as
    | { name?: unknown; value?: unknown }
    | null;
  const preference = cleanPreference(body?.name, body?.value);
  if (!preference) return new Response(null, { status: 400 });

  (await cookies()).set(preference.name, preference.value, {
    path: "/",
    maxAge: PREFERENCE_MAX_AGE,
    sameSite: "lax",
  });
  return new Response(null, { status: 204 });
}
