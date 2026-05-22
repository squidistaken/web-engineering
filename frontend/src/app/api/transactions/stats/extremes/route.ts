import { NextResponse } from "next/server";
import { Format } from "@/lib/types";
import {
  fetchFromBackend,
  handleBackendError,
  handleBackendResponseError,
} from "@/lib/backend-utils";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const type = searchParams.get("type");
  const n = searchParams.get("n");
  const year = searchParams.get("year");
  const m_years = searchParams.get("m_years");
  const format = searchParams.get("format") as Format | null;

  if (!type || !n) {
    return NextResponse.json(
      { error: "Missing required parameters: type and n are required" },
      { status: 400 },
    );
  }

  try {
    const params = new URLSearchParams();
    params.append("type", type);
    params.append("n", n);
    if (year) params.append("year", year);
    if (m_years) params.append("m_years", m_years);
    if (format) params.append("format", format);
    else params.append("format", "json");

    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/transactions/stats/extremes/?${params.toString()}`,
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to fetch extreme transactions",
      );
    }

    if (format === "csv") {
      const text = await response.text();
      return new Response(text, {
        headers: { "Content-Type": "text/csv" },
      });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return handleBackendError(error);
  }
}
