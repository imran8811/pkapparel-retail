import { NextResponse } from "next/server";
import { apiWithMeta, ApiError } from "@/lib/api";
import { sessionToken } from "@/lib/account/session";

/** The logged-in customer's saved slugs, for the hearts on the shop's static pages (an empty list for guests). */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const token = await sessionToken();
  if (!token) return NextResponse.json({ slugs: [] }, { headers });
  try {
    const { data } = await apiWithMeta<{ slugs: string[] }>("/v1/account/wishlist/slugs", { token });
    return NextResponse.json({ slugs: data.slugs }, { headers });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return NextResponse.json({ slugs: [] }, { status: 401, headers });
    throw error;
  }
}
