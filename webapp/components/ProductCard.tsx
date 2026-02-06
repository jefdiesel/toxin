import Image from "next/image";
import { Product, getRiskLevel, getRiskColor } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  showDetails?: boolean;
}

export default function ProductCard({
  product,
  showDetails = true,
}: ProductCardProps) {
  const risk = getRiskLevel(product.toxin_level_ppb);
  const riskColor = getRiskColor(risk);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-gray-100">
        <Image
          src={`/${product.local_image}`}
          alt={product.product_name}
          fill
          className="object-contain p-4"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div
          className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-semibold text-white ${riskColor}`}
        >
          {risk === "none" ? "Safe" : `${risk.charAt(0).toUpperCase() + risk.slice(1)} Risk`}
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-gray-500">{product.brand}</p>
        <h3 className="font-semibold text-gray-900 truncate">
          {product.product_name}
        </h3>

        {showDetails && (
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                {product.toxin_type === "glyphosate" ? "Glyphosate" : "Arsenic"}:
              </span>
              <span
                className={`font-medium ${
                  product.detected ? "text-red-600" : "text-green-600"
                }`}
              >
                {product.detected
                  ? `${product.toxin_level_ppb} ppb`
                  : "Not detected"}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Category:</span>
              <span className="text-gray-700 capitalize">{product.category}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
