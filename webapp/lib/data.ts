import fs from "fs";
import path from "path";
import type { ToxinType, Category, Product, ToxinData } from "./types";

// Re-export types and client-safe utilities
export * from "./types";

let cachedData: ToxinData | null = null;

export function loadToxinData(): ToxinData {
  if (cachedData) return cachedData;

  const filePath = path.join(process.cwd(), "db", "food_toxins.json");
  const fileContents = fs.readFileSync(filePath, "utf8");
  cachedData = JSON.parse(fileContents);
  return cachedData!;
}

export function getAllProducts(): Product[] {
  const data = loadToxinData();
  return [...data.products.bread, ...data.products.candy];
}

export function getProductsByCategory(category: "bread" | "candy"): Product[] {
  const data = loadToxinData();
  return data.products[category];
}

export function getProductById(id: string): Product | undefined {
  return getAllProducts().find((p) => p.id === id);
}

export function getProductByUPC(upc: string): Product | undefined {
  return getAllProducts().find((p) => p.upc === upc);
}

export function getDetectedProducts(): Product[] {
  return getAllProducts().filter((p) => p.detected);
}

export function getHighestRiskProducts(limit: number = 5): Product[] {
  return getAllProducts()
    .filter((p) => p.detected && p.toxin_level_ppb !== null)
    .sort((a, b) => (b.toxin_level_ppb || 0) - (a.toxin_level_ppb || 0))
    .slice(0, limit);
}

export function searchProducts(query: string): Product[] {
  const lowerQuery = query.toLowerCase();
  return getAllProducts().filter(
    (p) =>
      p.product_name.toLowerCase().includes(lowerQuery) ||
      p.brand.toLowerCase().includes(lowerQuery)
  );
}

export function getToxinTypes(): ToxinType[] {
  return loadToxinData().toxin_types;
}

export function getCategories(): Category[] {
  return loadToxinData().categories;
}

export function getStats() {
  const allProducts = getAllProducts();
  const detectedProducts = getDetectedProducts();

  return {
    totalProducts: allProducts.length,
    breadProducts: getProductsByCategory("bread").length,
    candyProducts: getProductsByCategory("candy").length,
    detectedCount: detectedProducts.length,
    safeCount: allProducts.length - detectedProducts.length,
  };
}
