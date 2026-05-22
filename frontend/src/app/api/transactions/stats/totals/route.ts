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

  const state = searchParams.get("state");
  const month = searchParams.get("month");
  const batch_size = searchParams.get("batch_size");
  const format = searchParams.get("format") as Format | null;

  if (!state || !month) {
    return NextResponse.json(
      { error: "Missing required parameters: state and month are required" },
      { status: 400 },
    );
  }

  try {
    const params = new URLSearchParams();
    params.append("state", state);
    params.append("month", month);
    if (batch_size) params.append("batch_size", batch_size);
    if (format) params.append("format", format);
    else params.append("format", "json");

    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/transactions/stats/totals/?${params.toString()}`,
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to fetch transaction totals",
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
