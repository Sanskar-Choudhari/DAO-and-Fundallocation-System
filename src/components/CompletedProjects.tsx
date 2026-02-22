import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, MapPin } from "lucide-react";
import { api, Issue } from "@/lib/api";

const CompletedProjects = () => {
    const [completedIssues, setCompletedIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getIssues().then((issues) => {
            const completed = issues.filter((i) => i.status === "Completed");
            setCompletedIssues(completed);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 flex items-center justify-center h-32">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
        );
    }

    if (completedIssues.length === 0) {
        return null; // Don't show the panel if there are no completed projects
    }

    return (
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 mt-8">
            <div className="mb-5">
                <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                    Successfully Completed Projects
                </h2>
                <p className="text-sm text-slate-500 mt-1">DAO-governed civic improvements delivered to the community</p>
            </div>

            <div className="space-y-3">
                {completedIssues.map((issue) => (
                    <div key={issue.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors cursor-default">
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{issue.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                                    <MapPin className="w-3 h-3 text-primary" />
                                    {issue.location}
                                </span>
                                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/20">
                                    Completed
                                </span>
                            </div>
                        </div>
                        {issue.cost_eth > 0 && (
                            <div className="text-left sm:text-right shrink-0">
                                <p className="text-xs text-slate-500 font-medium">Final Cost</p>
                                <p className="font-display font-medium text-slate-900">Ξ {issue.cost_eth}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CompletedProjects;
