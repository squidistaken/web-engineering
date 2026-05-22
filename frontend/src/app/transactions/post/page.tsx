"use client";

import { useState } from "react";
import { createTransaction } from "@/lib/api-client";
import { TransactionResponse, UseChip } from "@/lib/types";

export default function CreateTransactionPage() {
  const [transaction, setTransaction] =
    useState<TransactionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    client_id: "",
    card_id: "",
    amount: "",
    use_chip: "Chip Transaction" as UseChip,
    merchant_id: "",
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
      const transactionData = {
        client_id: parseInt(formData.client_id),
        card_id: parseInt(formData.card_id),
        amount: parseFloat(formData.amount),
        use_chip: formData.use_chip,
        merchant_id: parseInt(formData.merchant_id),
      };

      const createdTransaction = await createTransaction(transactionData);
      setTransaction(createdTransaction);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create transaction",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Create Transaction
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-md rounded-lg p-6 space-y-6"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Client ID
            </label>
            <input
              type="number"
              name="client_id"
              value={formData.client_id}
              onChange={handleChange}
              required
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Card ID
            </label>
            <input
              type="number"
              name="card_id"
              value={formData.card_id}
              onChange={handleChange}
              required
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              required
              min="0.01"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Use Chip
            </label>
            <select
              name="use_chip"
              value={formData.use_chip}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Online Transaction">Online Transaction</option>
              <option value="Swipe Transaction">Swipe Transaction</option>
              <option value="Chip Transaction">Chip Transaction</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Merchant ID
            </label>
            <input
              type="number"
              name="merchant_id"
              value={formData.merchant_id}
              onChange={handleChange}
              required
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? "Creating..." : "Create Transaction"}
          </button>
        </form>

        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {transaction && (
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Created Transaction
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
                        {transaction.id}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Date:</dt>
                      <dd className="text-gray-900">
                        {new Date(
                          transaction.date,
                        ).toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Client ID:</dt>
                      <dd className="text-gray-900">
                        {transaction.client_id}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Card ID:</dt>
                      <dd className="text-gray-900">
                        {transaction.card_id}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Amount:</dt>
                      <dd className="text-gray-900 font-semibold">
                        ${transaction.amount.toFixed(2)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Use Chip:</dt>
                      <dd className="text-gray-900">
                        {transaction.use_chip}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Additional Info
                  </h3>
                  <dl className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">
                        Merchant ID:
                      </dt>
                      <dd className="text-gray-900">
                        {transaction.merchant_id}
                      </dd>
                    </div>
                    {transaction.errors &&
                      transaction.errors.length > 0 &&
                      transaction.errors[0] !== "" && (
                        <div className="flex justify-between">
                          <dt className="font-medium text-gray-600">Errors:</dt>
                          <dd className="text-red-600">
                            {transaction.errors.join(", ")}
                          </dd>
                        </div>
                      )}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
