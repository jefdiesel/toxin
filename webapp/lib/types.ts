export interface ToxinType {
  id: string;
  name: string;
  unit: string;
  health_effects: string;
}

export interface Category {
  id: string;
  name: string;
  toxin_tested: string;
  source_url: string;
}

export interface Product {
  id: string;
  brand: string;
  product_name: string;
  category: "bread" | "candy";
  toxin_type: string;
  toxin_level_ppb: number | null;
  detected: boolean;
  image_url: string;
  local_image: string;
  child_limit_per_year?: string;
  adult_limit_per_year?: string;
  upc?: string;
}

export interface ToxinData {
  metadata: {
    source: string;
    scraped_date: string;
    description: string;
  };
  toxin_types: ToxinType[];
  categories: Category[];
  products: {
    bread: Product[];
    candy: Product[];
  };
}

export function getRiskLevel(
  toxin_level_ppb: number | null
): "none" | "low" | "medium" | "high" {
  if (toxin_level_ppb === null) return "none";
  if (toxin_level_ppb < 100) return "low";
  if (toxin_level_ppb < 300) return "medium";
  return "high";
}

export function getRiskColor(
  risk: "none" | "low" | "medium" | "high"
): string {
  switch (risk) {
    case "none":
      return "bg-green-500";
    case "low":
      return "bg-yellow-400";
    case "medium":
      return "bg-orange-500";
    case "high":
      return "bg-red-500";
  }
}
