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
  { params }: { params: Promise<{ id: string }> },
) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") as Format | null;

  try {
    const resolvedParams = await params;
    const url = new URL(
      `${BACKEND_API_URL}/api/transactions/${resolvedParams.id}`,
    );
    if (format) url.searchParams.append("format", format);
    else url.searchParams.append("format", "json");

    const response = await fetchFromBackend(url.toString());

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to fetch transaction",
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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const body = await request.json();

    const resolvedParams = await params;
    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/transactions/${resolvedParams.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to update transaction",
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return handleBackendError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const response = await fetchFromBackend(
      `${BACKEND_API_URL}/api/transactions/${resolvedParams.id}`,
      {
        method: "DELETE",
      },
    );

    if (!response.ok) {
      return handleBackendResponseError(
        response,
        "Failed to delete transaction",
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleBackendError(error);
  }
}
