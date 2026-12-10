"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function RevenueChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A8322D" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#A8322D" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1A161410" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#1A161460" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "#1A161460" }} axisLine={false} tickLine={false} width={48} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: "1px solid #1A161415", fontSize: 12 }}
            formatter={(value) => [`Rs ${Number(value ?? 0).toLocaleString()}`, "Revenue"]}
          />
          <Area type="monotone" dataKey="revenue" stroke="#A8322D" strokeWidth={2} fill="url(#revenueFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
