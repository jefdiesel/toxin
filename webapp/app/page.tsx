import Link from "next/link";
import { getStats, getHighestRiskProducts, getToxinTypes } from "@/lib/data";
import ProductCard from "@/components/ProductCard";

export default function Home() {
  const stats = getStats();
  const highRiskProducts = getHighestRiskProducts(4);
  const toxinTypes = getToxinTypes();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl p-8 text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          Food Toxin Tracker
        </h1>
        <p className="text-slate-300 text-lg max-w-2xl">
          Discover which foods contain potentially harmful toxins. Browse
          products, compare toxin levels, and calculate safe consumption limits
          based on your body weight.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Products"
          value={stats.totalProducts}
          color="bg-blue-500"
        />
        <StatCard
          label="Bread Products"
          value={stats.breadProducts}
          color="bg-amber-500"
        />
        <StatCard
          label="Candy Products"
          value={stats.candyProducts}
          color="bg-pink-500"
        />
        <StatCard
          label="Toxins Detected"
          value={stats.detectedCount}
          color="bg-red-500"
        />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickLink
          href="/products"
          title="Browse Products"
          description="View all tested food products"
          icon="&#128269;"
        />
        <QuickLink
          href="/compare"
          title="Compare Toxins"
          description="Visual comparison of toxin levels"
          icon="&#128202;"
        />
        <QuickLink
          href="/calculator"
          title="Safe Consumption"
          description="Calculate safe limits for your weight"
          icon="&#128290;"
        />
        <QuickLink
          href="/scan"
          title="Scan Barcode"
          description="Look up products by barcode"
          icon="&#128247;"
        />
      </div>

      {/* Toxin Info */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          About the Toxins Tested
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {toxinTypes.map((toxin) => (
            <div key={toxin.id} className="border-l-4 border-slate-500 pl-4">
              <h3 className="font-semibold text-gray-900">{toxin.name}</h3>
              <p className="text-sm text-gray-500 mb-1">
                Measured in: {toxin.unit}
              </p>
              <p className="text-sm text-gray-600">{toxin.health_effects}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Highest Risk Products */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Highest Risk Products
          </h2>
          <Link
            href="/products"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highRiskProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Data Source */}
      <div className="bg-slate-100 rounded-lg p-4 text-sm text-slate-600">
        <p>
          Data sourced from{" "}
          <a
            href="https://exposingfoodtoxins.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Healthy Florida First
          </a>
          . This information is for educational purposes only.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center mb-3`}>
        <span className="text-white text-xl font-bold">{value}</span>
      </div>
      <p className="text-gray-600 text-sm">{label}</p>
    </div>
  );
}

function QuickLink({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow block"
    >
      <span className="text-3xl mb-2 block">{icon}</span>
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </Link>
  );
}
