import { useEffect, useState } from "react";
import { Coins, AlertTriangle, FolderKanban, ArrowUpRight, Loader2 } from "lucide-react";
import { api, Stats } from "@/lib/api";

const accentStyles = {
  primary: "bg-gradient-to-br from-primary/20 to-primary/5 text-primary shadow-[inset_0_0_20px_rgba(37,99,235,0.1)]",
  warning: "bg-gradient-to-br from-warning/20 to-warning/5 text-warning shadow-[inset_0_0_20px_rgba(245,158,11,0.1)]",
  accent: "bg-gradient-to-br from-rose-500/20 to-rose-500/5 text-rose-500 shadow-[inset_0_0_20px_rgba(244,63,94,0.1)]",
  success: "bg-gradient-to-br from-success/20 to-success/5 text-success shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]",
};

const StatsCards = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 flex items-center justify-center h-32 animate-pulse">
            <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
          </div>
        ))}
      </div>
    );
  }

  let userRole = 'user';
  try {
    const userStr = localStorage.getItem('cp_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      userRole = user.role || 'user';
    }
  } catch (e) {
    // defaults to user
  }

  const allCards = [
    { label: "Total Treasury", value: `Ξ ${stats?.treasury ?? "—"}`, change: "Community Fund", icon: Coins, accent: "primary" as const, adminOnly: true },
    { label: "Active Issues", value: `${stats?.activeIssues ?? "—"}`, change: "Awaiting resolution", icon: AlertTriangle, accent: "warning" as const, adminOnly: false },
    { label: "Ongoing Projects", value: `${stats?.ongoingProjects ?? "—"}`, change: "In progress", icon: FolderKanban, accent: "accent" as const, adminOnly: false },
    { label: "Funds Released", value: `Ξ ${stats?.fundsReleased ?? "—"}`, change: `${stats?.fundsReleasedPct ?? "—"}% of treasury`, icon: ArrowUpRight, accent: "success" as const, adminOnly: true },
  ];

  const cards = allCards.filter(c => !(c.adminOnly && userRole !== 'admin'));

  return (
    <div className={`grid gap-6 ${cards.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
      {cards.map((stat) => (
        <div
          key={stat.label}
          className="group relative bg-white border border-slate-100 rounded-2xl p-6 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] overflow-hidden"
        >
          {/* Subtle background glow effect over the entire card on hover */}
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br pb-[150%] ${stat.accent === 'primary' ? 'from-primary/[0.03] to-transparent' :
            stat.accent === 'warning' ? 'from-warning/[0.03] to-transparent' :
              stat.accent === 'accent' ? 'from-rose-500/[0.05] to-transparent' :
                'from-success/[0.03] to-transparent'
            }`} />

          <div className="relative flex items-start justify-between mb-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 ${accentStyles[stat.accent]}`}>
              <stat.icon className="w-6 h-6" />
            </div>

            {/* The pulsing indicator dot that makes the card feel 'alive' */}
            <div className="relative flex h-3 w-3 mt-1 mr-1">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${stat.accent === 'primary' ? 'bg-primary' :
                stat.accent === 'warning' ? 'bg-warning' :
                  stat.accent === 'accent' ? 'bg-rose-500' :
                    'bg-success'
                }`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${stat.accent === 'primary' ? 'bg-primary' :
                stat.accent === 'warning' ? 'bg-warning' :
                  stat.accent === 'accent' ? 'bg-rose-500' :
                    'bg-success'
                }`}></span>
            </div>
          </div>

          <div className="relative">
            <p className="text-sm font-medium text-slate-500 mb-1.5 tracking-wide">{stat.label}</p>
            <p className="font-display text-3xl font-bold tracking-tight text-slate-900 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-slate-900 group-hover:to-slate-600 transition-all duration-300">
              {stat.value}
            </p>
            <p className="text-xs font-medium text-slate-400 mt-2 flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
              {stat.change}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
