import { useEffect, useState, useMemo } from "react";
import { ThumbsUp, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { api, Issue } from "@/lib/api";

const VotingPage = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voting, setVoting] = useState<number | null>(null);

  useEffect(() => {
    api.getIssues()
      .then(setIssues)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleVote = async (issue: Issue) => {
    const token = localStorage.getItem("cp_token");
    if (!token) {
      toast({ title: "Login Required", description: "Please log in to vote.", variant: "destructive" });
      return;
    }
    setVoting(issue.id);
    try {
      const res = await api.voteIssue(issue.id);
      setIssues((prev) => prev.map((i) => i.id === issue.id ? { ...i, votes: res.votes } : i));
      toast({ title: "Vote Cast", description: `You voted for "${issue.title}"` });
    } catch (err: any) {
      toast({ title: "Vote Failed", description: err.message, variant: "destructive" });
    } finally {
      setVoting(null);
    }
  };

  const sortedIssues = useMemo(() => {
    return [...issues].sort((a, b) => b.votes - a.votes);
  }, [issues]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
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

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 h-48 justify-center text-muted-foreground">
        <AlertCircle className="w-8 h-8 text-destructive" />
        <p className="text-sm">Failed to load: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Voting</h1>
        <p className="text-sm text-slate-500 mt-1">Vote on civic issues to prioritize community needs</p>
      </div>

      <div className="space-y-3">
        {sortedIssues.map((issue) => (
          <div key={issue.id} className="bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 rounded-xl p-5 flex items-center gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-semibold text-slate-900 text-sm">{issue.title}</h3>
                <span className="text-xs text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded-full">
                  {issue.category}
                </span>
              </div>
              <p className="text-xs text-slate-500">{issue.location}</p>
              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 font-medium">Priority</span>
                  <span className="text-slate-900 font-bold">{issue.ai_priority}%</span>
                </div>
                <Progress value={issue.ai_priority} className="h-1.5 bg-slate-100" />
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 shrink-0">
              <span className="text-lg font-display font-bold text-slate-900">{issue.votes}</span>
              {userRole !== 'admin' && (
                <Button
                  size="sm"
                  disabled={voting === issue.id}
                  className="gap-1.5 text-xs bg-primary hover:bg-primary/90 text-white font-medium shadow-sm"
                  onClick={() => handleVote(issue)}
                >
                  {voting === issue.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <ThumbsUp className="w-3 h-3" />
                  )}
                  Vote
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VotingPage;
