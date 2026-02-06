"use client";

import BarcodeScanner from "@/components/BarcodeScanner";
import { Product } from "@/lib/types";
import toxinData from "@/db/food_toxins.json";

const allProducts: Product[] = [
  ...toxinData.products.bread,
  ...toxinData.products.candy,
] as Product[];

export default function ScanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Barcode Scanner</h1>
        <p className="text-gray-600 mt-1">
          Scan product barcodes to check toxin information
        </p>
      </div>

      <BarcodeScanner products={allProducts} />
    </div>
  );
}
