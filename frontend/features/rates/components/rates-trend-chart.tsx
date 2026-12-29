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
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D8" />
          <XAxis
            dataKey="sourceDate"
            tick={{ fill: "#4F6355", fontSize: 12 }}
            tickFormatter={(v: string) => v.slice(5)}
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
