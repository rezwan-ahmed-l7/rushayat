import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const DEFAULT_NEXT = "/";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return DEFAULT_NEXT;
  }
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));

  if (!code) return NextResponse.redirect(new URL(DEFAULT_NEXT, url.origin));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) return NextResponse.redirect(new URL("/?auth=error", url.origin));

  return NextResponse.redirect(new URL(next, url.origin));
}
