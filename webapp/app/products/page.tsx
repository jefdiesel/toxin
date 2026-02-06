"use client";

import { useState, useMemo } from "react";
import ProductGrid from "@/components/ProductGrid";
import SearchBar from "@/components/SearchBar";
import { Product } from "@/lib/types";

// Import data at build time via a client component that fetches from API
// For simplicity, we'll import the JSON directly (works with Next.js)
import toxinData from "@/db/food_toxins.json";

const allProducts: Product[] = [
  ...toxinData.products.bread,
  ...toxinData.products.candy,
] as Product[];

type CategoryFilter = "all" | "bread" | "candy";
type DetectionFilter = "all" | "detected" | "safe";
type SortOption = "name" | "toxin-high" | "toxin-low" | "brand";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [detection, setDetection] = useState<DetectionFilter>("all");
  const [sort, setSort] = useState<SortOption>("toxin-high");

  const filteredProducts = useMemo(() => {
    let result = allProducts;

    // Filter by search
    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.product_name.toLowerCase().includes(lowerSearch) ||
          p.brand.toLowerCase().includes(lowerSearch)
      );
    }

    // Filter by category
    if (category !== "all") {
      result = result.filter((p) => p.category === category);
    }

    // Filter by detection
    if (detection === "detected") {
      result = result.filter((p) => p.detected);
    } else if (detection === "safe") {
      result = result.filter((p) => !p.detected);
    }

    // Sort
    result = [...result].sort((a, b) => {
      switch (sort) {
        case "name":
          return a.product_name.localeCompare(b.product_name);
        case "brand":
          return a.brand.localeCompare(b.brand);
        case "toxin-high":
          return (b.toxin_level_ppb || 0) - (a.toxin_level_ppb || 0);
        case "toxin-low":
          return (a.toxin_level_ppb || 0) - (b.toxin_level_ppb || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [search, category, detection, sort]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-600 mt-1">
          Browse all tested food products and their toxin levels
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by name or brand..."
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryFilter)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="bread">Bread</option>
              <option value="candy">Candy</option>
            </select>
          </div>

          {/* Detection Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Toxin Status
            </label>
            <select
              value={detection}
              onChange={(e) => setDetection(e.target.value as DetectionFilter)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Products</option>
              <option value="detected">Toxin Detected</option>
              <option value="safe">No Toxin Detected</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="toxin-high">Toxin Level (High to Low)</option>
              <option value="toxin-low">Toxin Level (Low to High)</option>
              <option value="name">Product Name</option>
              <option value="brand">Brand</option>
            </select>
          </div>
        </div>

        {/* Results count */}
        <div className="text-sm text-gray-500">
          Showing {filteredProducts.length} of {allProducts.length} products
        </div>
      </div>

      {/* Product Grid */}
      <ProductGrid products={filteredProducts} />
    </div>
  );
}
