import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { ExternalLink, Loader2 } from "lucide-react";
import { api, TransparencyData } from "@/lib/api";

const PIE_COLORS = [
  "hsl(199, 89%, 48%)",
  "hsl(262, 83%, 58%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 72%, 51%)",
  "hsl(142, 71%, 45%)",
  "hsl(210, 40%, 60%)",
];

const TransparencyPanel = () => {
  const [data, setData] = useState<TransparencyData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTransparency()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const barData = data?.barData ?? [];
  const pieData = data?.pieData ?? [];
  const transactions = data?.transactions ?? [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <h2 className="font-display text-lg font-semibold text-slate-900 tracking-tight">Transparency & On-Chain Records</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-100 shadow-sm rounded-2xl p-6 transition-shadow hover:shadow-md duration-300">
          <h3 className="text-sm font-medium text-slate-500 mb-4">Fund Allocation vs Released (ETH)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
              <XAxis dataKey="name" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(222, 41%, 10%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)", fontSize: 12 }} />
              <Bar dataKey="allocated" fill="hsl(199, 89%, 48%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="released" fill="hsl(262, 83%, 58%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-100 shadow-sm rounded-2xl p-6 transition-shadow hover:shadow-md duration-300">
          <h3 className="text-sm font-medium text-slate-500 mb-4">Fund Allocation Breakdown</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "hsl(222, 41%, 10%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {pieData.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-slate-500 font-medium">{item.name}</span>
                  <span className="text-slate-900 font-bold ml-auto">Ξ {item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 overflow-x-auto transition-shadow hover:shadow-md duration-300">
        <h3 className="text-sm font-medium text-slate-500 mb-4">Recent On-Chain Transactions</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left text-xs font-medium text-slate-500 py-2 pr-4">Tx Hash</th>
              <th className="text-left text-xs font-medium text-slate-500 py-2 pr-4">Type</th>
              <th className="text-left text-xs font-medium text-slate-500 py-2 pr-4">Amount</th>
              <th className="text-left text-xs font-medium text-slate-500 py-2 pr-4">Date</th>
              <th className="text-left text-xs font-medium text-slate-500 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, i) => (
              <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/80 transition-all duration-200 group">
                <td className="py-4 pr-4">
                  <span className="flex items-center gap-1.5 text-primary font-mono text-xs cursor-pointer group-hover:text-primary/80 transition-colors">
                    {tx.hash} <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity -ml-1 group-hover:ml-0" />
                  </span>
                </td>
                <td className="py-4 pr-4 text-slate-700 text-xs font-medium">{tx.type}</td>
                <td className="py-4 pr-4 font-mono font-bold text-slate-900 text-xs">{tx.amount}</td>
                <td className="py-4 pr-4 text-slate-500 text-xs">{tx.date}</td>
                <td className="py-4">
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full bg-success/10 text-success ring-1 ring-success/20 shadow-[inset_0_0_10px_rgba(16,185,129,0.1)]">
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransparencyPanel;
