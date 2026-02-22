import { X, MapPin, Sparkles, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Issue } from "@/lib/api";

interface IssueDetailsModalProps {
    issue: Issue | null;
    onClose: () => void;
}

const statusStyles: Record<string, string> = {
    Active: "bg-primary/10 text-primary border-primary/20",
    "In Progress": "bg-warning/15 text-warning-foreground border-warning/30",
    Completed: "bg-success/15 text-success border-success/30",
};

const IssueDetailsModal = ({ issue, onClose }: IssueDetailsModalProps) => {
    if (!issue) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Blurred overlay backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Main Modal Container */}
            <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-y-auto animate-in zoom-in-95 duration-200">

                {/* Close Button Floating top right */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-2 bg-black/10 hover:bg-black/20 text-white rounded-full transition-colors backdrop-blur-md"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Optional Banner Image */}
                {issue.image_url ? (
                    <div className="w-full h-56 sm:h-72 bg-slate-100 relative">
                        <img
                            src={issue.image_url}
                            alt={issue.title}
                            className="w-full h-full object-cover"
                        />
                        {/* Gradient overlay for better text readability at the top edge usually, but here we place close button over it */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />
                    </div>
                ) : (
                    <div className="w-full h-32 bg-gradient-to-r from-slate-100 to-slate-50 flex items-center justify-center border-b border-slate-100">
                        <AlertCircle className="w-8 h-8 text-slate-300" />
                    </div>
                )}

                {/* Modal Body Content */}
                <div className="p-6 sm:p-8 space-y-6">

                    {/* Header Metadata */}
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge variant="outline" className={`text-xs ${statusStyles[issue.status] ?? ""}`}>
                                {issue.status}
                            </Badge>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                {issue.category}
                            </span>
                            <span className="text-xs text-slate-400 font-medium ml-auto">#{issue.id}</span>
                        </div>

                        <h2 className="text-2xl font-display font-bold text-slate-900 leading-tight">
                            {issue.title}
                        </h2>

                        <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                            <span className="flex items-center gap-1.5 font-medium">
                                <MapPin className="w-4 h-4 text-slate-400" />
                                {issue.location}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="font-medium text-slate-600">{issue.votes} Votes Arrived</span>
                            {issue.cost_eth > 0 && (
                                <>
                                    <span className="text-slate-300">•</span>
                                    <span className="font-medium text-primary">Allocated: Ξ {issue.cost_eth}</span>
                                </>
                            )}
                        </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Issue Description provided by user */}
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 mb-2">Issue Outline</h3>
                        <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                            {issue.description}
                        </p>
                    </div>

                    {/* AI Generated Context Box */}
                    {issue.ai_summary && (
                        <div className="bg-gradient-to-br from-primary/5 to-primary/[0.02] border border-primary/20 rounded-xl p-5">
                            <div className="flex items-center gap-2 mb-2 text-primary font-semibold text-sm">
                                <Sparkles className="w-4 h-4 fill-primary/20" />
                                Gemini AI Assessment
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed italic">
                                "{issue.ai_summary}"
                            </p>
                            <div className="mt-3 text-xs font-medium text-slate-500">
                                Calculated Priority Score: <span className="text-slate-900 font-bold">{issue.ai_priority}/100</span>
                            </div>
                        </div>
                    )}

                </div>

                {/* Footer sticky area */}
                <div className="p-6 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-lg shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    >
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
};

export default IssueDetailsModal;
