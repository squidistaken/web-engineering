"use client";

import { useState } from "react";
import { getTransactionById } from "@/lib/api-client";
import { TransactionWithMerchantResponse, Format } from "@/lib/types";

export default function GetTransactionByIdPage() {
  const [transaction, setTransaction] =
    useState<TransactionWithMerchantResponse | null>(null);
  const [transactions, setTransactions] = useState<
    TransactionWithMerchantResponse[] | null
  >(null);
  const [csvData, setCsvData] = useState<string | null>(null);

  const [displayFormat, setFormat] = useState("json");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    id: "",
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
      const format = formData.format;
      setFormat(format);

      const id = parseInt(formData.id);
      const data = await getTransactionById(id, formData.format);

      if (format === "csv") {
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
        setTransaction(null);
        setTransactions(null);
      } else {
        setTransaction(data as TransactionWithMerchantResponse);
        setTransactions(null);
        setCsvData(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch transaction",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Get Transaction by ID
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-lg p-6 mb-6"
      >
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transaction ID:
            <input
              type="number"
              name="id"
              value={formData.id}
              onChange={handleChange}
              required
              min="1"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </label>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Format:
            <select
              name="format"
              value={formData.format}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Loading..." : "Get Transaction"}
        </button>
      </form>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {displayFormat === "json" && transaction && (
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Transaction Details
          </h2>
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Transaction
                </h3>
                <dl className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">ID:</dt>
                    <dd className="text-gray-900">
                      {transaction.transaction.transaction_id}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Date:</dt>
                    <dd className="text-gray-900">
                      {new Date(transaction.transaction.date).toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Client ID:</dt>
                    <dd className="text-gray-900">
                      {transaction.transaction.client_id}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Card ID:</dt>
                    <dd className="text-gray-900">
                      {transaction.transaction.card_id}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Amount:</dt>
                    <dd className="text-gray-900 font-semibold">
                      ${transaction.transaction.amount.toFixed(2)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Use Chip:</dt>
                    <dd className="text-gray-900">
                      {transaction.transaction.use_chip}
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
                      {transaction.merchant.merchant_id}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">City:</dt>
                    <dd className="text-gray-900">
                      {transaction.merchant.merchant_city}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">State:</dt>
                    <dd className="text-gray-900">
                      {transaction.merchant.merchant_state}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Zip Code:</dt>
                    <dd className="text-gray-900">
                      {transaction.merchant.zip_code}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">MCC:</dt>
                    <dd className="text-gray-900">
                      {transaction.merchant.mcc}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Online:</dt>
                    <dd className="text-gray-900">
                      {transaction.merchant.online ? "Yes" : "No"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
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
      {displayFormat === "csv" && csvData === null && (
        <p className="text-gray-600">No CSV data available.</p>
      )}
    </div>
  );
}
