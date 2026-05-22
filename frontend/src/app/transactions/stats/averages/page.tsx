"use client";

import { useState } from "react";
import { getTransactionAverages } from "@/lib/api-client";
import { TransactionAverageResponse, Format } from "@/lib/types";

export default function TransactionAveragesPage() {
  const [averages, setAverages] = useState<TransactionAverageResponse | null>(
    null,
  );
  const [csvData, setCsvData] = useState<string | null>(null);

  const [displayFormat, setFormat] = useState("json");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    city: "",
    year: "",
    month: "",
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
      const city = formData.city;
      const year = parseInt(formData.year);
      const month = parseInt(formData.month);
      const format = formData.format;
      setFormat(format);

      const data = await getTransactionAverages(
        city,
        year,
        month,
        formData.format,
      );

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
        setAverages(null);
      } else {
        setAverages(data as TransactionAverageResponse);
        setCsvData(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch transaction averages",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Transaction Averages
        </h1>
        <p className="text-gray-600 mb-8">
          Average amount per processed transaction in a city per month and year,
          excluding online transactions.
        </p>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Harwood"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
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
                  required
                  min="1"
                  max="12"
                  placeholder="e.g., 1"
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
              {loading ? "Loading..." : "Get Averages"}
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
          {displayFormat === "json" && averages && (
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <dl className="space-y-2">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <dt className="font-medium text-gray-600">City:</dt>
                  <dd className="text-gray-900 font-semibold">
                    {averages.city}
                  </dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <dt className="font-medium text-gray-600">Year:</dt>
                  <dd className="text-gray-900">{averages.year}</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <dt className="font-medium text-gray-600">Month:</dt>
                  <dd className="text-gray-900">{averages.month}</dd>
                </div>
                <div className="flex justify-between items-center py-2">
                  <dt className="font-medium text-gray-600">Average Amount:</dt>
                  <dd className="text-gray-900 font-bold text-lg text-gray-600">
                    ${averages.average_amount.toFixed(2)}
                  </dd>
                </div>
              </dl>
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
      </div>
    </div>
  );
}
