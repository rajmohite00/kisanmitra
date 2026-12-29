"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MandiObservation } from "@backend/domain/mandi";

export default function RatesTrendChart({
  data,
  minLabel,
  modalLabel,
  maxLabel,
}: {
  data: MandiObservation[];
  minLabel: string;
  modalLabel: string;
  maxLabel: string;
}) {
  const uniqueDates = new Set(data.map((d) => d.sourceDate));
  const useMarketOnAxis = uniqueDates.size <= 1;

  const chartData = data.map((row) => ({
    ...row,
    axisLabel: useMarketOnAxis
      ? row.market.replace(/APMC\s*/i, "").trim().slice(0, 12)
      : row.sourceDate.slice(5),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D8" />
          <XAxis
            dataKey="axisLabel"
            tick={{ fill: "#4F6355", fontSize: 11 }}
          />
          <YAxis tick={{ fill: "#4F6355", fontSize: 12 }} width={56} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#DCE3D8",
              borderRadius: "12px",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="minPricePerQuintal"
            name={minLabel}
            stroke="#2B6170"
            strokeWidth={2}
            connectNulls={false}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="modalPricePerQuintal"
            name={modalLabel}
            stroke="#245C39"
            strokeWidth={3}
            connectNulls={false}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="maxPricePerQuintal"
            name={maxLabel}
            stroke="#E9B44C"
            strokeWidth={2}
            connectNulls={false}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
