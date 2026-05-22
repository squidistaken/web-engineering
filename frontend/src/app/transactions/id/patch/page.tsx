"use client";

import { useState } from "react";
import { updateTransaction, getTransactionById } from "@/lib/api-client";
import {
  TransactionWithMerchantResponse,
  TransactionUpdate,
  UseChip,
} from "@/lib/types";

export default function UpdateTransactionPage() {
  const [transaction, setTransaction] =
    useState<TransactionWithMerchantResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    amount: "",
    use_chip: "" as UseChip,
    client_id: "",
    card_id: "",
    merchant_id: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFetchTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const id = parseInt(formData.id);
      const data = await getTransactionById(id, "json");
      setTransaction(data);
      // Populate form with current values
      setFormData((prev) => ({
        ...prev,
        amount: data.transaction.amount.toString(),
        use_chip: data.transaction.use_chip,
        client_id: data.transaction.client_id.toString(),
        card_id: data.transaction.card_id.toString(),
        merchant_id: data.transaction.merchant_id.toString(),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch transaction",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const id = parseInt(formData.id);
      const update: TransactionUpdate = {};

      // Only include fields that have been changed.
      if (formData.amount !== "") {
        update.amount = parseFloat(formData.amount);
      }
      if (formData.use_chip !== "") {
        update.use_chip = formData.use_chip;
      }
      if (formData.client_id !== "") {
        update.client_id = parseInt(formData.client_id);
      }
      if (formData.card_id !== "") {
        update.card_id = parseInt(formData.card_id);
      }
      if (formData.merchant_id !== "") {
        update.merchant_id = parseInt(formData.merchant_id);
      }

      // Check if at least one field is being updated
      if (Object.keys(update).length === 0) {
        setError("Please modify at least one field to update the transaction.");
        setLoading(false);
        return;
      }

      const updatedTransaction = await updateTransaction(id, update);
      setTransaction(updatedTransaction);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update transaction",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Update Transaction
        </h1>

        {!transaction ? (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Fetch Transaction to Update
            </h2>
            <form onSubmit={handleFetchTransaction} className="space-y-4">
              <div>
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

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? "Loading..." : "Fetch Transaction"}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Update Transaction
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client ID:
                  <input
                    type="number"
                    name="client_id"
                    value={formData.client_id}
                    onChange={handleChange}
                    min="1"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Card ID:
                  <input
                    type="number"
                    name="card_id"
                    value={formData.card_id}
                    onChange={handleChange}
                    min="1"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Merchant ID:
                  <input
                    type="number"
                    name="merchant_id"
                    value={formData.merchant_id}
                    onChange={handleChange}
                    min="1"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount:
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Use Chip:
                  <select
                    name="use_chip"
                    value={formData.use_chip}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Online Transaction">
                      Online Transaction
                    </option>
                    <option value="Swipe Transaction">Swipe Transaction</option>
                    <option value="Chip Transaction">Chip Transaction</option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? "Updating..." : "Update Transaction"}
              </button>
            </form>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Update Error
                </h3>
                <div className="mt-2 text-sm text-red-700 whitespace-pre-wrap">
                  {error}
                </div>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  Transaction updated successfully!
                </p>
              </div>
            </div>
          </div>
        )}

        {transaction && transaction.transaction && transaction.merchant && (
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Current Transaction Details
            </h3>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    Transaction
                  </h4>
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
                        {new Date(
                          transaction.transaction.date,
                        ).toLocaleString()}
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
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    Merchant
                  </h4>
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
      </div>
    </div>
  );
}
