import { NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function fetchFromBackend(
  url: string,
  options?: RequestInit,
): Promise<Response> {
  try {
    const response = await fetch(url, options);
    return response;
  } catch (error) {
    console.error("Backend connection error:", error);

    // Handle connection refused error.
    if (
      error instanceof Error &&
      "cause" in error &&
      error.cause?.code === "ECONNREFUSED"
    ) {
      throw new Error(
        JSON.stringify({
          error: "Cannot connect to backend service.",
          details: `Connection refused to ${BACKEND_API_URL}.`,
          status: 503,
        }),
      );
    }

    throw new Error(
      JSON.stringify({
        error: "Internal server error",
        status: 500,
      }),
    );
  }
}

export function handleBackendError(error: unknown): NextResponse {
  if (error instanceof Error) {
    try {
      const errorData = JSON.parse(error.message);
      return NextResponse.json(errorData, { status: errorData.status || 500 });
    } catch {
      // If it's not a JSON error, return generic error
      return NextResponse.json(
        { error: error.message || "Internal server error" },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export function handleBackendResponseError(
  response: Response,
  defaultError: string,
): NextResponse {
  if (!response.ok) {
    return response
      .json()
      .catch(() => ({}))
      .then((errorData) => {
        return NextResponse.json(
          { error: errorData.detail || defaultError },
          { status: response.status },
        );
      });
  }

  return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
}
