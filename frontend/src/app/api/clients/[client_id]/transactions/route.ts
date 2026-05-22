import { NextResponse } from "next/server";
import { Format } from "@/lib/types";
import {
  fetchFromBackend,
  handleBackendError,
  handleBackendResponseError,
} from "@/lib/backend-utils";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ client_id: string }> },
) {
  const { searchParams } = new URL(request.url);

  // Extract query parameters
  const backendParams = new URLSearchParams();

  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");
  const offset = searchParams.get("offset");
  const format = searchParams.get("format") as Format | null;

  if (year) backendParams.append("year", year);
  if (month) backendParams.append("month", month);
  if (page) backendParams.append("page", page);
  if (limit) backendParams.append("limit", limit);
  if (offset) backendParams.append("offset", offset);
  if (format) backendParams.append("format", format);

  // Ensure format is set.
  if (!format) backendParams.append("format", "json");

  try {
    const resolvedParams = await params;
    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/clients/${resolvedParams.client_id}/transactions/?${backendParams.toString()}`,
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to fetch client transactions",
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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ client_id: string }> },
) {
  const { searchParams } = new URL(request.url);

  // Extract query parameters
  const backendParams = new URLSearchParams();

  const year = searchParams.get("year");
  const month = searchParams.get("month");

  if (year) backendParams.append("year", year);
  if (month) backendParams.append("month", month);

  try {
    const resolvedParams = await params;
    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/clients/${resolvedParams.client_id}/transactions/?${backendParams.toString()}`,
      {
        method: "DELETE",
      },
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to delete client transactions",
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleBackendError(error);
  }
}
