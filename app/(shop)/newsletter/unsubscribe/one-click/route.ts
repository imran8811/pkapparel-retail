import { NextResponse, type NextRequest } from "next/server";
import { api } from "@/lib/api";

/**
 * One-click unsubscribe from a mail app's own button (the List-Unsubscribe-Post header of every newsletter): the app
 * posts to this address, with the token in it.
 */
export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (!/^[a-f0-9]{32}$/.test(token)) return new NextResponse(null, { status: 400 });
  const done = await api("/v1/newsletter/unsubscribe", { method: "POST", body: { token } })
    .then(() => true)
    .catch(() => false);
  return new NextResponse(null, { status: done ? 200 : 404 });
}
