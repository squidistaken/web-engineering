import {
  Format,
  TransactionCreate,
  TransactionUpdate,
  TransactionWithMerchantResponse,
  TransactionAverageResponse,
  TransactionTotalResponse,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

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
): Promise<TransactionWithMerchantResponse[]> {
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
    `${API_BASE_URL}/api/transactions/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch transactions: ${response.statusText}`);
  }

  return response.json();
}

export async function createTransaction(
  transaction: TransactionCreate,
): Promise<TransactionWithMerchantResponse> {
  const response = await fetch(`${API_BASE_URL}/api/transactions/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(transaction),
  });

  if (!response.ok) {
    throw new Error(`Failed to create transaction: ${response.statusText}`);
  }

  return response.json();
}

export async function getTransactionById(
  id: number,
  format?: Format,
): Promise<TransactionWithMerchantResponse> {
  const searchParams = new URLSearchParams();
  if (format !== undefined) searchParams.append("format", format);

  const response = await fetch(
    `${API_BASE_URL}/api/transactions/${id}?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch transaction: ${response.statusText}`);
  }

  return response.json();
}

export async function updateTransaction(
  id: number,
  update: TransactionUpdate,
): Promise<TransactionWithMerchantResponse> {
  const response = await fetch(`${API_BASE_URL}/api/transactions/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(update),
  });

  if (!response.ok) {
    throw new Error(`Failed to update transaction: ${response.statusText}`);
  }

  return response.json();
}

export async function deleteTransaction(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/transactions/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete transaction: ${response.statusText}`);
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
): Promise<TransactionWithMerchantResponse[]> {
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
    `${API_BASE_URL}/api/clients/${clientId}/transactions/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch client transactions: ${response.statusText}`,
    );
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
    `${API_BASE_URL}/api/clients/${clientId}/transactions/?${searchParams.toString()}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to delete client transactions: ${response.statusText}`,
    );
  }
}

export async function getTransactionAverages(
  city: string,
  year: number,
  month: number,
  format?: Format,
): Promise<TransactionAverageResponse> {
  const searchParams = new URLSearchParams();
  searchParams.append("city", city);
  searchParams.append("year", year.toString());
  searchParams.append("month", month.toString());
  if (format !== undefined) searchParams.append("format", format);

  const response = await fetch(
    `${API_BASE_URL}/api/transactions/stats/averages/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch transaction averages: ${response.statusText}`,
    );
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
): Promise<TransactionTotalResponse[]> {
  const searchParams = new URLSearchParams();
  searchParams.append("state", state);
  searchParams.append("month", month.toString());
  if (params.format !== undefined) searchParams.append("format", params.format);
  if (params.batch_size !== undefined)
    searchParams.append("batch_size", params.batch_size.toString());

  const response = await fetch(
    `${API_BASE_URL}/api/transactions/stats/totals/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch transaction totals: ${response.statusText}`,
    );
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
): Promise<TransactionWithMerchantResponse[]> {
  const searchParams = new URLSearchParams();
  searchParams.append("type", type);
  searchParams.append("n", n.toString());
  if (params.year !== undefined)
    searchParams.append("year", params.year.toString());
  if (params.m_years !== undefined)
    searchParams.append("m_years", params.m_years.toString());
  if (params.format !== undefined) searchParams.append("format", params.format);

  const response = await fetch(
    `${API_BASE_URL}/api/transactions/stats/extremes/?${searchParams.toString()}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch extreme transactions: ${response.statusText}`,
    );
  }

  return response.json();
}
