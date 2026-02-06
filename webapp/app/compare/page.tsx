"use client";

import { useState } from "react";
import ToxinChart from "@/components/ToxinChart";
import { Product } from "@/lib/types";
import toxinData from "@/db/food_toxins.json";

const breadProducts: Product[] = toxinData.products.bread as Product[];
const candyProducts: Product[] = toxinData.products.candy as Product[];

type CategoryTab = "bread" | "candy";

export default function ComparePage() {
  const [activeTab, setActiveTab] = useState<CategoryTab>("candy");

  const products = activeTab === "bread" ? breadProducts : candyProducts;
  const toxinName = activeTab === "bread" ? "Glyphosate" : "Arsenic";
  const detectedCount = products.filter((p) => p.detected).length;
  const safeCount = products.length - detectedCount;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Compare Toxin Levels</h1>
        <p className="text-gray-600 mt-1">
          Visual comparison of toxin levels across different products
        </p>
      </div>

      {/* Category Tabs */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab("candy")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === "candy"
                ? "bg-pink-50 text-pink-700 border-b-2 border-pink-500"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <span className="text-lg mr-2">&#127852;</span>
            Candy (Arsenic)
          </button>
          <button
            onClick={() => setActiveTab("bread")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === "bread"
                ? "bg-amber-50 text-amber-700 border-b-2 border-amber-500"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <span className="text-lg mr-2">&#127838;</span>
            Bread (Glyphosate)
          </button>
        </div>

        {/* Stats Summary */}
        <div className="p-4 bg-gray-50 border-b">
          <div className="flex flex-wrap gap-4 justify-center">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="text-sm text-gray-600">
                High Risk (&gt;300 ppb)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500"></span>
              <span className="text-sm text-gray-600">
                Medium Risk (100-300 ppb)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
              <span className="text-sm text-gray-600">
                Low Risk (&lt;100 ppb)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span className="text-sm text-gray-600">Not Detected</span>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 p-4 border-b">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{products.length}</p>
            <p className="text-sm text-gray-500">Total Products</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{detectedCount}</p>
            <p className="text-sm text-gray-500">Toxin Detected</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{safeCount}</p>
            <p className="text-sm text-gray-500">No Toxin Detected</p>
          </div>
        </div>

        {/* Chart */}
        <div className="p-4">
          <ToxinChart products={products} toxinName={toxinName} />
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">
          About {toxinName}
        </h3>
        <p className="text-sm text-blue-700">
          {activeTab === "bread"
            ? "Glyphosate is a widely used herbicide. The EPA has set an advisory level of 700 ppb for drinking water. Some studies suggest potential health concerns at lower levels."
            : "Arsenic is a naturally occurring element that can be toxic. The FDA has set a limit of 10 ppb for arsenic in bottled water. Exposure should be minimized, especially for children."}
        </p>
      </div>
    </div>
  );
}
