import { useState, useEffect } from "react";
import { ThumbsUp, MapPin, Eye, Loader2, AlertCircle, Coins, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import IssueDetailsModal from "@/components/IssueDetailsModal";
import { toast } from "@/hooks/use-toast";
import { api, Issue } from "@/lib/api";

const statusStyles: Record<string, string> = {
  Active: "bg-primary/10 text-primary border-primary/20",
  "In Progress": "bg-warning/15 text-warning-foreground border-warning/30",
  Completed: "bg-success/15 text-success border-success/30",
};

// No longer needed: Dummy map to deterministically pick a fund value based on issue ID
// We now rely on issue.cost_eth directly since it's in the schema.

const ActiveIssuesPage = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingIssueId, setSavingIssueId] = useState<number | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  useEffect(() => {
    api.getIssues()
      .then(setIssues)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);


  const handleUpdateIssue = async (issueId: number, field: 'status' | 'cost_eth', value: string | number) => {
    const originalIssueIndex = issues.findIndex(i => i.id === issueId);
    if (originalIssueIndex === -1) return;

    // Optimistic update
    const newIssues = [...issues];
    newIssues[originalIssueIndex] = { ...newIssues[originalIssueIndex], [field]: value };
    setIssues(newIssues);

    // If this is just a quick select change, maybe we fire it immediately.
    // If it's the cost input, we might want to wait for a 'save' button.
    // For simplicity, we'll store local edits in state, then on save commit them.
  };

  // We need a way to track local edits per issue before saving
  const [edits, setEdits] = useState<Record<number, { status?: string, cost_eth?: number }>>({});

  const performSave = async (issueId: number) => {
    const updates = edits[issueId];
    if (!updates || Object.keys(updates).length === 0) return;

    setSavingIssueId(issueId);
    try {
      const res = await api.updateIssue(issueId, updates);
      setIssues((prev) => prev.map((i) => i.id === issueId ? { ...i, ...res.issue } : i));
      toast({ title: "Issue Updated", description: "The project's status and funds have been saved." });
      // Clear edits for this issue
      setEdits(prev => {
        const newEdits = { ...prev };
        delete newEdits[issueId];
        return newEdits;
      });
    } catch (error: any) {
      toast({ title: "Update Failed", description: error.message, variant: "destructive" });
      // Could revert optimistic updates here if needed by re-fetching or reverting state
    } finally {
      setSavingIssueId(null);
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 h-48 justify-center text-muted-foreground">
        <AlertCircle className="w-8 h-8 text-destructive" />
        <p className="text-sm">Failed to load issues: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Active Issues</h1>
          <p className="text-sm text-slate-500 mt-1">{issues.length} civic issues reported by the community</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {issues.map((issue) => (
          <div key={issue.id} className="bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 rounded-xl overflow-hidden flex flex-col">
            <div className="h-40 overflow-hidden bg-slate-100">
              {issue.image_url ? (
                <img
                  src={issue.image_url}
                  alt={issue.title}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-medium">No image</div>
              )}
            </div>
            <div className="p-5 flex flex-col gap-3 flex-1">
              <div className="flex items-center justify-between">
                {userRole === 'admin' ? (
                  <select
                    className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white outline-none focus:border-primary/50 text-slate-700"
                    value={edits[issue.id]?.status ?? issue.status}
                    onChange={(e) => setEdits({ ...edits, [issue.id]: { ...edits[issue.id], status: e.target.value } })}
                  >
                    <option value="Active">Active</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                ) : (
                  <Badge variant="outline" className={`text-xs ${statusStyles[issue.status] ?? ""}`}>
                    {issue.status}
                  </Badge>
                )}
                <span className="text-xs text-slate-400 font-medium">#{issue.id}</span>
              </div>
              <h3 className="font-semibold text-slate-900 text-sm leading-tight">{issue.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{issue.description}</p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="w-3 h-3 text-slate-400" />
                {issue.location}
              </div>
              {issue.ai_summary && (
                <p className="text-xs text-primary/80 font-medium italic line-clamp-1">🤖 {issue.ai_summary}</p>
              )}
              {userRole === 'admin' && (
                <div className="flex flex-col gap-3 bg-slate-50 p-3 rounded-md mt-2 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Coins className="w-3.5 h-3.5 text-slate-400" /> Allocated ETH
                    </div>
                    <div className="relative w-24">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500 font-medium text-xs">Ξ</span>
                      <Input
                        type="number"
                        step="0.1"
                        className="h-7 pl-6 pr-2 text-xs font-bold text-primary bg-white border-slate-200"
                        value={edits[issue.id]?.cost_eth ?? issue.cost_eth ?? 0}
                        onChange={(e) => setEdits({ ...edits, [issue.id]: { ...edits[issue.id], cost_eth: parseFloat(e.target.value) } })}
                      />
                    </div>
                  </div>
                  {edits[issue.id] && Object.keys(edits[issue.id]).length > 0 && (
                    <Button
                      size="sm"
                      className="w-full h-7 text-xs gap-1.5 shadow-sm"
                      onClick={() => performSave(issue.id)}
                      disabled={savingIssueId === issue.id}
                    >
                      {savingIssueId === issue.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                      Save Changes
                    </Button>
                  )}
                </div>
              )}
              <div className="flex items-center justify-between pt-3 mt-auto border-t border-slate-100">
                <span className="text-xs font-medium text-slate-500">{issue.votes} votes</span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs text-slate-600 hover:text-slate-900 border-slate-200"
                    onClick={() => setSelectedIssue(issue)}
                  >
                    <Eye className="w-3 h-3" /> Details
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Render the details modal if an issue is selected */}
      <IssueDetailsModal
        issue={selectedIssue}
        onClose={() => setSelectedIssue(null)}
      />
    </div >
  );
};

export default ActiveIssuesPage;
