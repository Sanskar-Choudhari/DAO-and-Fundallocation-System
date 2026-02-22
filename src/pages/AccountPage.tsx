import { useEffect, useState } from "react";
import { User, Copy, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { api, AccountData } from "@/lib/api";

const AccountPage = () => {
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("cp_token");
    if (!token) {
      setError("Please log in to view your account.");
      setLoading(false);
      return;
    }
    api.getAccount()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Account</h1>
        </div>
        <div className="glass-card rounded-xl p-6 text-center text-muted-foreground text-sm">
          {error ?? "No account data available."}
          {error?.includes("log in") && (
            <div className="mt-3">
              <a href="/login" className="text-primary underline text-sm">→ Go to Login</a>
            </div>
          )}
        </div>
      </div>
    );
  }

  const { user, activity } = data;
  const walletDisplay = user.wallet_address ?? "Not connected";

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Account</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your profile and wallet connection</p>
      </div>

      <div className="glass-card rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center">
            <User className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="font-display font-semibold text-foreground text-lg">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-muted-foreground font-mono">{walletDisplay}</span>
              {user.wallet_address && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(user.wallet_address);
                    toast({ title: "Copied", description: "Wallet address copied to clipboard" });
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <h2 className="font-display font-semibold text-foreground mb-4">Activity Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Issues Submitted", value: activity.issuesSubmitted },
            { label: "Votes Cast", value: activity.votesCast },
            { label: "Proposals Approved", value: activity.proposalsApproved },
          ].map((item) => (
            <div key={item.label} className="text-center p-4 rounded-lg bg-secondary/30">
              <p className="font-display text-2xl font-bold text-foreground">{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
