"use client";

import { useState } from "react";
import { getTransactionTotals } from "@/lib/api-client";
import { TransactionTotalResponse, Format } from "@/lib/types";

export default function TransactionTotalsPage() {
  const [totals, setTotals] = useState<TransactionTotalResponse[]>([]);
  const [csvData, setCsvData] = useState<string | null>(null);

  const [displayFormat, setFormat] = useState("json");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    state: "",
    month: "",
    batch_size: "10",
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
      const state = formData.state;
      const month = parseInt(formData.month);
      const params = {
        batch_size: parseInt(formData.batch_size),
        format: formData.format,
      };
      const format = formData.format;
      setFormat(format);

      const data = await getTransactionTotals(state, month, params);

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
        setTotals([]);
      } else {
        setTotals(data as TransactionTotalResponse[]);
        setCsvData(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch transaction totals",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Transaction Totals
        </h1>
        <p className="text-gray-600 mb-8">
          Total amount in process transactions per day for a given state and
          month.
        </p>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State (2 letters)
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  maxLength={2}
                  pattern="[A-Z]{2}"
                  placeholder="e.g., CA"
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
                  required
                  min="1"
                  max="12"
                  placeholder="e.g., 1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Batch Size
                </label>
                <select
                  name="batch_size"
                  value={formData.batch_size}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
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
              {loading ? "Loading..." : "Get Totals"}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Results</h2>
          {displayFormat === "json" && totals.length > 0 && (
            <div className="overflow-auto max-h-[500px]">
              <table className="min-w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Total Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {totals.map((total, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {total.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${total.total_amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
          {displayFormat === "json" && totals.length === 0 && (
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
