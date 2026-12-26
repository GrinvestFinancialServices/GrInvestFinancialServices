"use client";

import TrendChart from "./TrendChart";
import { longDate } from "@/lib/format";

export default function CompareChart({ x, series }) {
  return <TrendChart title={`Growth of ₹100 since ${longDate(x[0])}`} x={x} series={series} format={(v) => `₹${v.toFixed(2)}`} axis={(v) => `₹${Math.round(v)}`} xText={longDate} zero={false} height={320} />;
}
