"use client";

import Calculator from "@/components/Calculator";
import { Product } from "@/lib/types";
import toxinData from "@/db/food_toxins.json";

const allProducts: Product[] = [
  ...toxinData.products.bread,
  ...toxinData.products.candy,
] as Product[];

export default function CalculatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Safe Consumption Calculator
        </h1>
        <p className="text-gray-600 mt-1">
          Calculate safe consumption limits based on your body weight
        </p>
      </div>

      <Calculator products={allProducts} />
    </div>
  );
}
