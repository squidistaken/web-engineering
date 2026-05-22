"use client";

import { useState } from "react";
import { fetchTransactions } from "@/lib/api-client";
import { TransactionWithMerchantResponse } from "@/lib/types";

export default function GetTransactionsPage() {
  const [transactions, setTransactions] = useState<
    TransactionWithMerchantResponse[]
  >([]);
  const [csvData, setCsvData] = useState<string | null>(null);

  const [displayFormat, setFormat] = useState("json");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    year: "",
    month: "",
    state: "",
    city: "",
    page: "0",
    limit: "25",
    offset: "0",
    format: "json" as const,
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

      if (formData.year) params.year = parseInt(formData.year);
      if (formData.month) params.month = parseInt(formData.month);
      if (formData.state) params.state = formData.state;
      if (formData.city) params.city = formData.city;
      params.page = parseInt(formData.page);
      params.limit = parseInt(formData.limit);
      params.offset = parseInt(formData.offset);
      params.format = formData.format;

      const data = await fetchTransactions(params);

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
      setFormat(params.format);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch transactions",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Get Transactions
        </h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  min="2000"
                  max="2100"
                  placeholder="e.g., 2015"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Month (1-12)
                </label>
                <input
                  type="number"
                  name="month"
                  value={formData.month}
                  onChange={handleChange}
                  min="1"
                  max="12"
                  placeholder="e.g., 1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State (2 letters)
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  maxLength={2}
                  pattern="[A-Z]{2}"
                  placeholder="e.g., TX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g., Giddings"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Page
                </label>
                <input
                  type="number"
                  name="page"
                  value={formData.page}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Limit
                </label>
                <input
                  type="number"
                  name="limit"
                  value={formData.limit}
                  onChange={handleChange}
                  min="1"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Offset
                </label>
                <input
                  type="number"
                  name="offset"
                  value={formData.offset}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Format
                </label>
                <select
                  name="format"
                  value={formData.format}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="json">JSON</option>
                  <option value="csv">CSV</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Loading..." : "Get Transactions"}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Results {transactions.length > 0 && `(${transactions.length})`}
          </h2>
          {displayFormat === "json" && transactions.length > 0 && (
            <div className="space-y-4">
              {transactions.map((item, index) => (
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
                          <dd className="text-gray-900 font-semibold">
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
