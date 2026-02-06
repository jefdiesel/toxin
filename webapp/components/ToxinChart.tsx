"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { Product } from "@/lib/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ToxinChartProps {
  products: Product[];
  toxinName: string;
}

function getRiskColor(level: number | null): string {
  if (level === null) return "rgba(34, 197, 94, 0.8)"; // green
  if (level < 100) return "rgba(250, 204, 21, 0.8)"; // yellow
  if (level < 300) return "rgba(249, 115, 22, 0.8)"; // orange
  return "rgba(239, 68, 68, 0.8)"; // red
}

function getRiskBorderColor(level: number | null): string {
  if (level === null) return "rgb(34, 197, 94)";
  if (level < 100) return "rgb(250, 204, 21)";
  if (level < 300) return "rgb(249, 115, 22)";
  return "rgb(239, 68, 68)";
}

export default function ToxinChart({ products, toxinName }: ToxinChartProps) {
  const sortedProducts = [...products]
    .filter((p) => p.detected)
    .sort((a, b) => (b.toxin_level_ppb || 0) - (a.toxin_level_ppb || 0));

  const labels = sortedProducts.map(
    (p) => `${p.brand} - ${p.product_name}`.slice(0, 30)
  );
  const dataValues = sortedProducts.map((p) => p.toxin_level_ppb || 0);
  const backgroundColors = sortedProducts.map((p) =>
    getRiskColor(p.toxin_level_ppb)
  );
  const borderColors = sortedProducts.map((p) =>
    getRiskBorderColor(p.toxin_level_ppb)
  );

  const data = {
    labels,
    datasets: [
      {
        label: `${toxinName} Level (ppb)`,
        data: dataValues,
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 1,
      },
    ],
  };

  const options = {
    indexAxis: "y" as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: `${toxinName} Levels in Products (ppb)`,
        font: {
          size: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: function (context: { raw: unknown }) {
            return `${context.raw} ppb`;
          },
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Parts per billion (ppb)",
        },
      },
      y: {
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
  };

  return (
    <div style={{ height: `${Math.max(sortedProducts.length * 40, 200)}px` }}>
      <Bar data={data} options={options} />
    </div>
  );
}
