"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { Product, getRiskLevel, getRiskColor } from "@/lib/types";

interface CalculatorProps {
  products: Product[];
}

type WeightUnit = "lbs" | "kg";

// Safe daily intake limits (rough estimates based on regulatory guidelines)
// Arsenic: EPA reference dose ~0.3 mcg/kg body weight/day
// Glyphosate: EPA reference dose ~100 mcg/kg body weight/day
const ARSENIC_SAFE_MCG_PER_KG_DAY = 0.3;
const GLYPHOSATE_SAFE_MCG_PER_KG_DAY = 100;

export default function Calculator({ products }: CalculatorProps) {
  const [weight, setWeight] = useState<string>("150");
  const [unit, setUnit] = useState<WeightUnit>("lbs");
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const selectedProduct = useMemo(() => {
    return products.find((p) => p.id === selectedProductId);
  }, [products, selectedProductId]);

  const weightInKg = useMemo(() => {
    const w = parseFloat(weight) || 0;
    return unit === "lbs" ? w * 0.453592 : w;
  }, [weight, unit]);

  const calculation = useMemo(() => {
    if (!selectedProduct || !selectedProduct.detected || weightInKg <= 0) {
      return null;
    }

    const toxinPpb = selectedProduct.toxin_level_ppb || 0;
    const isArsenic = selectedProduct.toxin_type === "arsenic";
    const safeDailyMcg =
      weightInKg *
      (isArsenic ? ARSENIC_SAFE_MCG_PER_KG_DAY : GLYPHOSATE_SAFE_MCG_PER_KG_DAY);

    // ppb = mcg per kg of food, assuming ~30g serving
    const servingGrams = 30;
    const mcgPerServing = (toxinPpb * servingGrams) / 1000;

    const safeDailyServings = mcgPerServing > 0 ? safeDailyMcg / mcgPerServing : 0;
    const safeWeeklyServings = safeDailyServings * 7;
    const safeYearlyServings = safeDailyServings * 365;

    return {
      toxinPpb,
      safeDailyMcg,
      mcgPerServing,
      safeDailyServings,
      safeWeeklyServings,
      safeYearlyServings,
      isArsenic,
    };
  }, [selectedProduct, weightInKg]);

  const risk = selectedProduct ? getRiskLevel(selectedProduct.toxin_level_ppb) : "none";
  const riskColorClass = getRiskColor(risk);

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Enter Your Information
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Weight Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Body Weight
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                min="1"
                max="500"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter weight"
              />
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as WeightUnit)}
                className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="lbs">lbs</option>
                <option value="kg">kg</option>
              </select>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {weightInKg.toFixed(1)} kg
            </p>
          </div>

          {/* Product Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Product
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a product...</option>
              <optgroup label="Candy (Arsenic)">
                {products
                  .filter((p) => p.category === "candy")
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} - {p.product_name}
                      {p.detected ? ` (${p.toxin_level_ppb} ppb)` : " (Safe)"}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Bread (Glyphosate)">
                {products
                  .filter((p) => p.category === "bread")
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} - {p.product_name}
                      {p.detected ? ` (${p.toxin_level_ppb} ppb)` : " (Safe)"}
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {selectedProduct && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Product Header */}
          <div className="flex items-center gap-4 p-4 border-b bg-gray-50">
            <div className="relative w-20 h-20 bg-white rounded-lg overflow-hidden">
              <Image
                src={`/${selectedProduct.local_image}`}
                alt={selectedProduct.product_name}
                fill
                className="object-contain p-2"
              />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500">{selectedProduct.brand}</p>
              <h3 className="font-semibold text-gray-900">
                {selectedProduct.product_name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-semibold text-white ${riskColorClass}`}
                >
                  {risk === "none"
                    ? "Safe"
                    : `${risk.charAt(0).toUpperCase() + risk.slice(1)} Risk`}
                </span>
                <span className="text-sm text-gray-600">
                  {selectedProduct.detected
                    ? `${selectedProduct.toxin_level_ppb} ppb ${
                        selectedProduct.toxin_type === "arsenic"
                          ? "Arsenic"
                          : "Glyphosate"
                      }`
                    : "No toxin detected"}
                </span>
              </div>
            </div>
          </div>

          {/* Calculation Results */}
          {calculation ? (
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Safe Consumption Estimate
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <ResultCard
                  label="Per Day"
                  value={calculation.safeDailyServings}
                  unit="servings"
                  highlight={calculation.safeDailyServings < 1}
                />
                <ResultCard
                  label="Per Week"
                  value={calculation.safeWeeklyServings}
                  unit="servings"
                  highlight={calculation.safeWeeklyServings < 7}
                />
                <ResultCard
                  label="Per Year"
                  value={calculation.safeYearlyServings}
                  unit="servings"
                  highlight={calculation.safeYearlyServings < 52}
                />
              </div>

              {/* Pre-calculated limits from data */}
              {selectedProduct.child_limit_per_year && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-amber-800 mb-2">
                    Research-Based Limits (from source data)
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-amber-700">Child limit/year: </span>
                      <span className="font-medium text-amber-900">
                        {selectedProduct.child_limit_per_year}
                      </span>
                    </div>
                    <div>
                      <span className="text-amber-700">Adult limit/year: </span>
                      <span className="font-medium text-amber-900">
                        {selectedProduct.adult_limit_per_year}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                <p className="font-medium text-gray-700 mb-1">Note:</p>
                <p>
                  These calculations are estimates based on EPA reference doses
                  and a 30g serving size. Individual tolerance varies. Consult
                  healthcare professionals for personalized advice. Children,
                  pregnant women, and those with health conditions should be
                  especially cautious.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-green-600">
              <span className="text-4xl">&#10003;</span>
              <p className="mt-2 font-medium">
                No toxin detected in this product!
              </p>
              <p className="text-sm text-gray-500">
                This product is considered safe based on testing.
              </p>
            </div>
          )}
        </div>
      )}

      {!selectedProduct && (
        <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
          <span className="text-4xl">&#128270;</span>
          <p className="mt-2">Select a product to see safe consumption limits</p>
        </div>
      )}
    </div>
  );
}

function ResultCard({
  label,
  value,
  unit,
  highlight,
}: {
  label: string;
  value: number;
  unit: string;
  highlight: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-4 text-center ${
        highlight ? "bg-red-50 border border-red-200" : "bg-gray-50"
      }`}
    >
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p
        className={`text-2xl font-bold ${
          highlight ? "text-red-600" : "text-gray-900"
        }`}
      >
        {value < 0.1 ? "<0.1" : value.toFixed(1)}
      </p>
      <p className="text-sm text-gray-500">{unit}</p>
    </div>
  );
}
