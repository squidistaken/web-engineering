import {
  Format,
  TransactionCreate,
  TransactionUpdate,
  TransactionResponse,
  TransactionWithMerchantResponse,
  TransactionAverageResponse,
  TransactionTotalResponse,
} from "./types";

// Base URL for Next.js API routes
const API_BASE_URL = "/api";

export async function fetchTransactions(
  params: {
    year?: number;
    month?: number;
    state?: string;
    city?: string;
    page?: number;
    limit?: number;
    offset?: number;
    format?: Format;
  } = {},
): Promise<TransactionWithMerchantResponse[] | string> {
  const searchParams = new URLSearchParams();

  if (params.year !== undefined)
    searchParams.append("year", params.year.toString());
  if (params.month !== undefined)
    searchParams.append("month", params.month.toString());
  if (params.state !== undefined) searchParams.append("state", params.state);
  if (params.city !== undefined) searchParams.append("city", params.city);
  if (params.page !== undefined)
    searchParams.append("page", params.page.toString());
  if (params.limit !== undefined)
    searchParams.append("limit", params.limit.toString());
  if (params.offset !== undefined)
    searchParams.append("offset", params.offset.toString());
  if (params.format !== undefined) searchParams.append("format", params.format);

  const response = await fetch(
    `${API_BASE_URL}/transactions/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch transactions");
  }

  if (params.format && params.format === "csv") {
    return response.text();
  }

  return response.json();
}

export async function createTransaction(
  transaction: TransactionCreate,
): Promise<TransactionResponse> {
  const response = await fetch(`${API_BASE_URL}/transactions/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(transaction),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to create transaction");
  }

  return response.json();
}

export async function getTransactionById(
  id: number,
  format?: Format,
): Promise<TransactionWithMerchantResponse | string> {
  const searchParams = new URLSearchParams();
  if (format !== undefined) searchParams.append("format", format);
  const response = await fetch(
    `${API_BASE_URL}/transactions/${id}?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch transaction");
  }

  if (format === "csv") {
    return response.text();
  }
  return response.json();
}

export async function updateTransaction(
  id: number,
  update: TransactionUpdate,
): Promise<TransactionWithMerchantResponse> {
  const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(update),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to update transaction");
  }

  const transactionResponse = await response.json();
  
  // The backend returns TransactionResponse directly, but we need to wrap it
  // in TransactionWithMerchantResponse format for consistency with other endpoints
  // We'll fetch the merchant data separately to create a complete response
  const merchantResponse = await getTransactionById(id);
  if (typeof merchantResponse === 'string') {
    // If we get a string (CSV), we'll create a minimal merchant object
    return {
      transaction: transactionResponse,
      merchant: {
        merchant_id: transactionResponse.merchant_id || 0,
        merchant_city: null,
        merchant_state: null,
        zip_code: null,
        mcc: 0,
        online: false,
      },
    };
  }
  
  return merchantResponse;
}

export async function deleteTransaction(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to delete transaction");
  }
}

export async function getClientTransactions(
  clientId: number,
  params: {
    year?: number;
    month?: number;
    page?: number;
    limit?: number;
    offset?: number;
    format?: Format;
  } = {},
): Promise<TransactionWithMerchantResponse[] | string> {
  const searchParams = new URLSearchParams();

  if (params.year !== undefined)
    searchParams.append("year", params.year.toString());
  if (params.month !== undefined)
    searchParams.append("month", params.month.toString());
  if (params.page !== undefined)
    searchParams.append("page", params.page.toString());
  if (params.limit !== undefined)
    searchParams.append("limit", params.limit.toString());
  if (params.offset !== undefined)
    searchParams.append("offset", params.offset.toString());
  if (params.format !== undefined) searchParams.append("format", params.format);

  const response = await fetch(
    `${API_BASE_URL}/clients/${clientId}/transactions/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch client transactions");
  }
  if (params.format && params.format === "csv") {
    return response.text();
  }
  return response.json();
}

export async function deleteClientTransactions(
  clientId: number,
  params: {
    year?: number;
    month?: number;
  } = {},
): Promise<void> {
  const searchParams = new URLSearchParams();

  if (params.year !== undefined)
    searchParams.append("year", params.year.toString());
  if (params.month !== undefined)
    searchParams.append("month", params.month.toString());

  const response = await fetch(
    `${API_BASE_URL}/clients/${clientId}/transactions/?${searchParams.toString()}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to delete client transactions");
  }
}

export async function getTransactionAverages(
  city: string,
  year: number,
  month: number,
  format?: Format,
): Promise<TransactionAverageResponse | string> {
  const searchParams = new URLSearchParams();
  searchParams.append("city", city);
  searchParams.append("year", year.toString());
  searchParams.append("month", month.toString());
  if (format !== undefined) searchParams.append("format", format);

  const response = await fetch(
    `${API_BASE_URL}/transactions/stats/averages/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch transaction averages");
  }

  if (format === "csv") {
    return response.text();
  }

  return response.json();
}

export async function getTransactionTotals(
  state: string,
  month: number,
  params: {
    format?: Format;
    batch_size?: number;
  } = {},
): Promise<TransactionTotalResponse[] | string> {
  const searchParams = new URLSearchParams();
  searchParams.append("state", state);
  searchParams.append("month", month.toString());
  if (params.format !== undefined) searchParams.append("format", params.format);
  if (params.batch_size !== undefined)
    searchParams.append("batch_size", params.batch_size.toString());

  const response = await fetch(
    `${API_BASE_URL}/transactions/stats/totals/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch transaction totals");
  }
  if (params.format && params.format === "csv") {
    return response.text();
  }
  return response.json();
}

export async function getExtremeTransactions(
  type: string,
  n: number,
  params: {
    year?: number;
    m_years?: number;
    format?: Format;
  } = {},
): Promise<TransactionWithMerchantResponse[] | string> {
  const searchParams = new URLSearchParams();
  searchParams.append("type", type);
  searchParams.append("n", n.toString());
  if (params.year !== undefined)
    searchParams.append("year", params.year.toString());
  if (params.m_years !== undefined)
    searchParams.append("m_years", params.m_years.toString());
  if (params.format !== undefined) searchParams.append("format", params.format);

  const response = await fetch(
    `${API_BASE_URL}/transactions/stats/extremes/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch extreme transactions");
  }
  if (params.format && params.format === "csv") {
    return response.text();
  }
  return response.json();
}
