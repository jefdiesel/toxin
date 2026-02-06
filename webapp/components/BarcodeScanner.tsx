"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Html5Qrcode } from "html5-qrcode";
import { Product, getRiskLevel, getRiskColor } from "@/lib/types";

interface BarcodeScannerProps {
  products: Product[];
}

export default function BarcodeScanner({ products }: BarcodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [foundProduct, setFoundProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = "barcode-scanner";

  const productsWithUPC = products.filter((p) => p.upc);

  const lookupProduct = (code: string) => {
    setScannedCode(code);
    const product = products.find((p) => p.upc === code);
    setFoundProduct(product || null);
    if (!product) {
      setError("Product not found in database");
    } else {
      setError(null);
    }
  };

  const startScanner = async () => {
    setError(null);
    setScannedCode(null);
    setFoundProduct(null);

    try {
      const html5QrCode = new Html5Qrcode(scannerContainerId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 150 },
        },
        (decodedText) => {
          lookupProduct(decodedText);
          stopScanner();
        },
        () => {
          // Ignore scan failures
        }
      );
      setIsScanning(true);
    } catch (err) {
      setError(
        "Unable to access camera. Please ensure camera permissions are granted."
      );
      console.error("Scanner error:", err);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch {
        // Ignore stop errors
      }
    }
    setIsScanning(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      lookupProduct(manualCode.trim());
    }
  };

  const reset = () => {
    setScannedCode(null);
    setFoundProduct(null);
    setError(null);
    setManualCode("");
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const risk = foundProduct
    ? getRiskLevel(foundProduct.toxin_level_ppb)
    : "none";
  const riskColorClass = foundProduct ? getRiskColor(risk) : "";

  return (
    <div className="space-y-6">
      {/* Scanner Section */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            Scan Product Barcode
          </h2>
          <p className="text-sm text-gray-500">
            Use your camera to scan a product barcode
          </p>
        </div>

        <div className="p-4">
          {/* Scanner Container */}
          <div
            id={scannerContainerId}
            className={`mx-auto max-w-md bg-gray-900 rounded-lg overflow-hidden ${
              isScanning ? "block" : "hidden"
            }`}
            style={{ minHeight: isScanning ? "300px" : "0" }}
          />

          {/* Placeholder when not scanning */}
          {!isScanning && !scannedCode && (
            <div className="mx-auto max-w-md bg-gray-100 rounded-lg p-8 text-center">
              <span className="text-6xl">&#128247;</span>
              <p className="mt-4 text-gray-600">
                Click the button below to start scanning
              </p>
            </div>
          )}

          {/* Controls */}
          <div className="mt-4 flex justify-center gap-4">
            {!isScanning ? (
              <button
                onClick={startScanner}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Start Camera
              </button>
            ) : (
              <button
                onClick={stopScanner}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Stop Camera
              </button>
            )}
            {scannedCode && (
              <button
                onClick={reset}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
              >
                Scan Again
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Manual Entry */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-medium text-gray-900 mb-3">
          Or enter barcode manually
        </h3>
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter UPC code..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium"
          >
            Look Up
          </button>
        </form>
      </div>

      {/* Result Section */}
      {scannedCode && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <p className="text-sm text-gray-500">Scanned Code</p>
            <p className="font-mono text-lg">{scannedCode}</p>
          </div>

          {foundProduct ? (
            <div className="p-4">
              <div className="flex items-start gap-4">
                <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={`/${foundProduct.local_image}`}
                    alt={foundProduct.product_name}
                    fill
                    className="object-contain p-2"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500">{foundProduct.brand}</p>
                  <h3 className="font-semibold text-gray-900 text-lg">
                    {foundProduct.product_name}
                  </h3>

                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded text-sm font-semibold text-white ${riskColorClass}`}
                      >
                        {risk === "none"
                          ? "Safe"
                          : `${risk.charAt(0).toUpperCase() + risk.slice(1)} Risk`}
                      </span>
                    </div>

                    <div className="text-sm">
                      <span className="text-gray-500">
                        {foundProduct.toxin_type === "arsenic"
                          ? "Arsenic"
                          : "Glyphosate"}
                        :{" "}
                      </span>
                      <span
                        className={`font-medium ${
                          foundProduct.detected
                            ? "text-red-600"
                            : "text-green-600"
                        }`}
                      >
                        {foundProduct.detected
                          ? `${foundProduct.toxin_level_ppb} ppb`
                          : "Not detected"}
                      </span>
                    </div>

                    {foundProduct.child_limit_per_year && (
                      <div className="mt-3 p-3 bg-amber-50 rounded-lg text-sm">
                        <p className="font-medium text-amber-800">
                          Consumption Limits:
                        </p>
                        <p className="text-amber-700">
                          Child: {foundProduct.child_limit_per_year}
                        </p>
                        <p className="text-amber-700">
                          Adult: {foundProduct.adult_limit_per_year}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center">
              <span className="text-4xl text-gray-400">&#128533;</span>
              <p className="mt-2 text-gray-600 font-medium">
                Product not found
              </p>
              <p className="text-sm text-gray-500">
                This barcode is not in our database
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && !foundProduct && !scannedCode && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Sample UPCs for Testing */}
      <div className="bg-slate-100 rounded-lg p-4">
        <h3 className="font-medium text-slate-800 mb-2">
          Sample UPC Codes for Testing
        </h3>
        <p className="text-sm text-slate-600 mb-3">
          Try these codes to test the lookup feature:
        </p>
        <div className="space-y-2">
          {productsWithUPC.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-white rounded p-2"
            >
              <span className="text-sm text-gray-600">
                {p.brand} - {p.product_name}
              </span>
              <button
                onClick={() => {
                  setManualCode(p.upc || "");
                  lookupProduct(p.upc || "");
                }}
                className="font-mono text-sm bg-slate-200 px-2 py-1 rounded hover:bg-slate-300"
              >
                {p.upc}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
