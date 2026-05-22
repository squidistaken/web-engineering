"use client";

import { useState } from "react";
import { getClientTransactions } from "@/lib/api-client";
import { TransactionWithMerchantResponse, Format } from "@/lib/types";

export default function GetClientTransactionsPage() {
  const [transactions, setTransactions] = useState<
    TransactionWithMerchantResponse[]
  >([]);
  const [csvData, setCsvData] = useState<string | null>(null);

  const [displayFormat, setFormat] = useState("json");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    client_id: "",
    year: "",
    month: "",
    page: "0",
    limit: "25",
    offset: "0",
    format: "json" as Format,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, any> = {};
      const format = formData.format;

      if (formData.year) params.year = parseInt(formData.year);
      if (formData.month) params.month = parseInt(formData.month);
      params.page = parseInt(formData.page);
      params.limit = parseInt(formData.limit);
      params.offset = parseInt(formData.offset);
      params.format = formData.format;

      const clientId = parseInt(formData.client_id);
      const data = await getClientTransactions(clientId, params);
      setTransactions(data);
      setFormat(format);

      if (params.format === "csv") {
        const rows = (data as string)
          .trim()
          .split("\n")
          .map((r) => r.split(","));
        const errorColIndex = rows[0].findIndex(
          (h) => h.toLowerCase() === "errors",
        );
        if (errorColIndex !== -1 && rows.length > 1) {
          const cleanedRows = rows.map((row) =>
            row.filter((_, i) => i !== errorColIndex),
          );
          const cleanedCsv = cleanedRows.map((r) => r.join(",")).join("\n");
          setCsvData(cleanedCsv);
        } else {
          setCsvData(data as string);
        }
        setTransactions([]);
      } else {
        setTransactions(data as TransactionWithMerchantResponse[]);
        setCsvData(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch client transactions",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Get Transactions by Client ID
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-md p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client ID
                <input
                  type="number"
                  name="client_id"
                  value={formData.client_id}
                  onChange={handleChange}
                  required
                  min="1"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  min="2000"
                  max="2100"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month (1-12)
                <input
                  type="number"
                  name="month"
                  value={formData.month}
                  onChange={handleChange}
                  min="1"
                  max="12"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Page
                <input
                  type="number"
                  name="page"
                  value={formData.page}
                  onChange={handleChange}
                  min="0"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Limit
                <input
                  type="number"
                  name="limit"
                  value={formData.limit}
                  onChange={handleChange}
                  min="1"
                  max="100"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offset
                <input
                  type="number"
                  name="offset"
                  value={formData.offset}
                  onChange={handleChange}
                  min="0"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Format
                <select
                  name="format"
                  value={formData.format}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                >
                  <option value="json">JSON</option>
                  <option value="csv">CSV</option>
                </select>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? "Loading..." : "Get Client Transactions"}
          </button>
        </form>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Results {transactions.length > 0 && `(${transactions.length})`}
          </h2>
          {displayFormat === "json" && transactions.length > 0 && (
            <div className="space-y-4">
              {transactions.map((item) => (
                <div
                  key={item.transaction.transaction_id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Transaction
                      </h3>
                      <dl className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">ID:</dt>
                          <dd className="text-gray-900">
                            {item.transaction.transaction_id}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">Date:</dt>
                          <dd className="text-gray-900">
                            {new Date(item.transaction.date).toLocaleString()}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">
                            Client ID:
                          </dt>
                          <dd className="text-gray-900">
                            {item.transaction.client_id}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">
                            Card ID:
                          </dt>
                          <dd className="text-gray-900">
                            {item.transaction.card_id}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">Amount:</dt>
                          <dd
                            className={`font-semibold ${item.transaction.amount < 0 ? "text-red-600" : "text-gray-900"}`}
                          >
                            ${item.transaction.amount.toFixed(2)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">
                            Use Chip:
                          </dt>
                          <dd className="text-gray-900">
                            {item.transaction.use_chip}
                          </dd>
                        </div>
                        {item.transaction.errors && (
                          <div className="flex justify-between">
                            <dt className="font-medium text-gray-600">
                              Errors:
                            </dt>
                            <dd className="text-red-600 font-semibold">
                              {item.transaction.errors}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Merchant
                      </h3>
                      <dl className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">ID:</dt>
                          <dd className="text-gray-900">
                            {item.merchant.merchant_id}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">City:</dt>
                          <dd className="text-gray-900">
                            {item.merchant.merchant_city}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">State:</dt>
                          <dd className="text-gray-900">
                            {item.merchant.merchant_state}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">
                            Zip Code:
                          </dt>
                          <dd className="text-gray-900">
                            {item.merchant.zip_code}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">MCC:</dt>
                          <dd className="text-gray-900">{item.merchant.mcc}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">Online:</dt>
                          <dd className="text-gray-900">
                            {item.merchant.online ? "Yes" : "No"}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {displayFormat === "csv" &&
            csvData &&
            (() => {
              const rows = csvData
                .trim()
                .split("\n")
                .map((r) => r.split(","));
              const headers = rows[0];
              const body = rows.slice(1);

              return (
                <table className="min-w-full border-collapse border">
                  <thead>
                    <tr>
                      {headers.map((h, i) => (
                        <th
                          key={i}
                          className="border px-2 py-1 text-left bg-gray-100"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {body.map((row, ri) => (
                      <tr key={ri} className="even:bg-gray-50">
                        {row.map((cell, ci) => (
                          <td key={ci} className="border px-2 py-1">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })()}
          {displayFormat === "json" && transactions.length === 0 && (
            <p className="text-gray-600">No transactions found.</p>
          )}
          {displayFormat === "csv" && csvData === null && (
            <p className="text-gray-600">No CSV data available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
