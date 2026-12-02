import { NextResponse, type NextRequest } from "next/server";
import { api } from "@/lib/api";

/** The link in the newsletter's confirmation email: confirms the subscription, then shows the result. */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  let status = "invalid";
  if (/^[a-f0-9]{32}$/.test(token)) {
    status = await api<{ status: string }>("/v1/newsletter/confirm", { method: "POST", body: { token } })
      .then((result) => result.status)
      .catch(() => "invalid");
  }
  return NextResponse.redirect(new URL(`/newsletter?status=${status === "confirmed" ? "confirmed" : "invalid"}`, request.url), 303);
}
