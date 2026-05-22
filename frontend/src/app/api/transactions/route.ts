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

  // Extract query parameters
  const params = new URLSearchParams();

  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const state = searchParams.get("state");
  const city = searchParams.get("city");
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");
  const offset = searchParams.get("offset");
  const format = searchParams.get("format") as Format | null;

  if (year) params.append("year", year);
  if (month) params.append("month", month);
  if (state) params.append("state", state);
  if (city) params.append("city", city);
  if (page) params.append("page", page);
  if (limit) params.append("limit", limit);
  if (offset) params.append("offset", offset);
  if (format) params.append("format", format);

  // Ensure format is set (required by backend)
  if (!format) params.append("format", "json");

  try {
    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/transactions/?${params.toString()}`,
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to fetch transactions",
      );
    }

    if (params.get("format") && params.get("format") === "csv") {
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

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/transactions/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to create transaction",
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return handleBackendError(error);
  }
}
