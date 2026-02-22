import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Circle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { api, Issue, Milestone } from "@/lib/api";

const statusConfig = {
  completed: { icon: CheckCircle2, label: "Completed", color: "text-success" },
  "in-progress": { icon: Clock, label: "In Progress", color: "text-primary" },
  pending: { icon: Circle, label: "Pending", color: "text-muted-foreground" },
};

const ProjectExecution = () => {
  const [issue, setIssue] = useState<Issue | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<number | null>(null);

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

  useEffect(() => {
    // Load first "In Progress" issue
    api.getIssues().then(async (issues) => {
      const inProgress = issues.find((i) => i.status === "In Progress");
      if (!inProgress) { setLoading(false); return; }
      setIssue(inProgress);
      const ms = await api.getMilestones(inProgress.id);
      setMilestones(ms);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleApprove = async (milestone: Milestone) => {
    if (!issue) return;
    const token = localStorage.getItem("cp_token");
    if (!token) {
      toast({ title: "Login Required", description: "Please log in to approve milestones.", variant: "destructive" });
      return;
    }
    setApproving(milestone.id);
    try {
      await api.approveMilestone(issue.id, milestone.id);
      const updated = await api.getMilestones(issue.id);
      setMilestones(updated);
      toast({ title: "Milestone Approved", description: `${milestone.title} approved for fund release.` });
    } catch (err: any) {
      toast({ title: "Approval Failed", description: err.message, variant: "destructive" });
    } finally {
      setApproving(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!issue || milestones.length === 0) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 text-center text-slate-500 text-sm">
        No active projects with milestones found.
      </div>
    );
  }

  const completedCount = milestones.filter((m) => m.status === "completed").length;
  const inProgressCount = milestones.filter((m) => m.status === "in-progress").length;
  const progressPercent = ((completedCount + inProgressCount * 0.5) / milestones.length) * 100;
  const totalFunds = milestones.reduce((sum, m) => sum + m.funds_eth, 0);

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">Project Execution</h2>
          <p className="text-sm text-slate-500 mt-1">{issue.title} — {issue.location}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 font-medium">Allocated</p>
          <p className="font-display font-bold text-primary">Ξ {totalFunds.toFixed(1)}</p>
        </div>
      </div>

      <div className="mb-5">
        <div className="flex justify-between text-xs mb-2">
          <span className="text-slate-500 font-medium">Fund Release Progress</span>
          <span className="text-slate-900 font-medium">{Math.round(progressPercent)}%</span>
        </div>
        <Progress value={progressPercent} className="h-2 bg-slate-100" />
      </div>

      <div className="space-y-3">
        {milestones.map((milestone) => {
          const config = statusConfig[milestone.status as keyof typeof statusConfig] ?? statusConfig.pending;
          const Icon = config.icon;
          return (
            <div
              key={milestone.id}
              className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${milestone.status === "in-progress" ? "bg-primary/5 border border-primary/20" : "hover:bg-slate-50 border border-transparent"
                }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${config.color}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">{milestone.title}</p>
                <p className={`text-xs ${config.color}`}>{config.label}</p>
              </div>
              <span className="text-sm font-medium text-slate-500">Ξ {milestone.funds_eth}</span>
              {milestone.status === "in-progress" && userRole === 'admin' && (
                <Button
                  size="sm"
                  disabled={approving === milestone.id}
                  className="h-8 gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={() => handleApprove(milestone)}
                >
                  {approving === milestone.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <>Approve <ArrowRight className="w-3 h-3" /></>}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProjectExecution;
