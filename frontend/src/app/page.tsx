import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">
        Welcome to Our Website
      </h1>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Transactions
        </h2>
        <div className="space-y-2">
          <Link
            href="/transactions/get"
            className="block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            Get Transactions
          </Link>
          <Link
            href="/transactions/post"
            className="block px-4 py-2 bg-green-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            Create Transaction
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Transactions by ID
        </h2>
        <div className="space-y-2">
          <Link
            href="/transactions/id/get"
            className="block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            Get Transaction by ID
          </Link>
          <Link
            href="/transactions/id/patch"
            className="block px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600 transition-colors w-fit"
          >
            Patch Transaction by ID
          </Link>
          <Link
            href="/transactions/id/delete"
            className="block px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors w-fit"
          >
            Delete Transaction by ID
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Transaction Stats
        </h2>
        <div className="space-y-2">
          <Link
            href="/transactions/stats/averages"
            className="block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            View Averages
          </Link>
          <Link
            href="/transactions/stats/totals"
            className="block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            View Totals
          </Link>
          <Link
            href="/transactions/stats/extremes"
            className="block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            View Extremes
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Clients</h2>
        <div className="space-y-2">
          <Link
            href="/clients/id/get"
            className="block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors w-fit"
          >
            Get Transactions by Client ID
          </Link>
          <Link
            href="/clients/id/delete"
            className="block px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors w-fit"
          >
            Delete Transactions by Client ID
          </Link>
        </div>
      </section>
    </div>
  );
}
