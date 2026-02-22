import { Wallet, User, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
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

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-6 py-3 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display text-xl font-bold text-slate-900">CivicDAO</span>
        </div>

        {userRole === 'admin' && (
          <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
            <span className="text-sm text-slate-500 font-medium">Treasury</span>
            <span className="font-display font-semibold text-slate-900">Ξ 2,450.00</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
            <User className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
