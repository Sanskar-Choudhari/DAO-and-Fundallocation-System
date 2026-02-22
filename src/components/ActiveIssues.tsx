import { ThumbsUp, ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";

const issues = [
  { id: 1, title: "Main Road Pothole Repair", location: "Ward 1 - Central", votes: 142, priority: 85, category: "Road" },
  { id: 2, title: "Water Pipeline Leakage", location: "Ward 3 - South Zone", votes: 98, priority: 72, category: "Water" },
  { id: 3, title: "Streetlight Installation", location: "Ward 2 - North Zone", votes: 67, priority: 55, category: "Electric" },
  { id: 4, title: "Drainage System Blockage", location: "Ward 4 - East District", votes: 54, priority: 43, category: "Drainage" },
  { id: 5, title: "Park Renovation Request", location: "Ward 5 - West District", votes: 31, priority: 28, category: "Public" },
  { id: 6, title: "School Building Repair", location: "Ward 1 - Central", votes: 89, priority: 68, category: "Education" },
];

const categoryColors: Record<string, string> = {
  Road: "bg-warning/15 text-warning",
  Water: "bg-primary/15 text-primary",
  Electric: "bg-accent/15 text-accent",
  Drainage: "bg-destructive/15 text-destructive",
  Public: "bg-success/15 text-success",
  Education: "bg-primary/15 text-primary",
};

const ActiveIssues = () => {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-foreground">Active Issues</h2>
        <span className="text-sm text-muted-foreground">{issues.length} issues</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {issues.map((issue) => (
          <div key={issue.id} className="glass-card-hover rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[issue.category]}`}>
                {issue.category}
              </span>
              <span className="text-xs text-muted-foreground">#{issue.id}</span>
            </div>
            <h3 className="font-semibold text-foreground text-sm leading-tight">{issue.title}</h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              {issue.location}
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Priority</span>
                <span className="text-foreground font-medium">{issue.priority}%</span>
              </div>
              <Progress value={issue.priority} className="h-1.5 bg-secondary" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-muted-foreground">{issue.votes} votes</span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1.5 text-xs border-primary/30 hover:bg-primary/10 text-foreground"
                  onClick={() => toast({ title: "Vote Cast", description: `You voted for "${issue.title}"` })}
                >
                  <ThumbsUp className="w-3 h-3" /> Vote
                </Button>
                <Button size="sm" variant="ghost" className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                  <ExternalLink className="w-3 h-3" /> Details
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActiveIssues;
