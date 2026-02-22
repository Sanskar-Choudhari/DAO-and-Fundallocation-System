import { useState } from "react";
import { Send, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const IssueSubmission = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{ category: string; priority: number; summary: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location || !category) {
      toast({ title: "Missing Fields", description: "Please fill in title, description, location, and track category.", variant: "destructive" });
      return;
    }

    const token = localStorage.getItem("cp_token");
    if (!token) {
      toast({ title: "Login Required", description: "Please log in before submitting an issue.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const res = await api.submitIssue({ title, description, location, category, image_url: imageUrl });
      setAiResult(res.ai);
      toast({
        title: "Issue Submitted ✅",
        description: `Your issue has been submitted. AI detected priority: ${res.ai.priority}`,
      });
      setTitle("");
      setDescription("");
      setLocation("");
      setCategory("");
      setImageUrl("");
    } catch (err: any) {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-xl p-6">
      <h2 className="font-display text-lg font-semibold text-foreground mb-4">Submit New Issue</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          placeholder="Issue title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-secondary/50 border-border/50 focus:border-primary/50 text-foreground placeholder:text-muted-foreground"
        />
        <Textarea
          placeholder="Describe the issue in detail..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="bg-secondary/50 border-border/50 focus:border-primary/50 text-foreground placeholder:text-muted-foreground resize-none"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            placeholder="Location (e.g., Main Road, City Core)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="bg-secondary/50 border-border/50 focus:border-primary/50 text-foreground placeholder:text-muted-foreground"
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="bg-secondary/50 border-border/50 text-foreground">
              <SelectValue placeholder="Select issue track" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="Roads">Roads & Transport</SelectItem>
              <SelectItem value="Water">Water Supply</SelectItem>
              <SelectItem value="Electric">Electricity & Power</SelectItem>
              <SelectItem value="Drainage">Drainage & Sewage</SelectItem>
              <SelectItem value="Public">Public Infrastructure</SelectItem>
              <SelectItem value="Education">Education & Health</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Input
          placeholder="Image URL (optional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="bg-secondary/50 border-border/50 focus:border-primary/50 text-foreground placeholder:text-muted-foreground"
        />

        {aiResult && (
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              AI Analysis Result
            </div>
            <p className="text-xs text-muted-foreground">Category: <span className="text-foreground font-medium">{aiResult.category}</span></p>
            <p className="text-xs text-muted-foreground">Priority Score: <span className="text-foreground font-medium">{aiResult.priority}/100</span></p>
            <p className="text-xs text-muted-foreground italic">{aiResult.summary}</p>
          </div>
        )}

        <Button type="submit" disabled={loading} className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {loading ? "Submitting & Analyzing..." : "Submit Issue to DAO"}
        </Button>
      </form>
    </div>
  );
};

export default IssueSubmission;
