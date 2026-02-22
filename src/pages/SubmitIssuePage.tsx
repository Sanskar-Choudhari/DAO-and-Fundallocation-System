import IssueSubmission from "@/components/IssueSubmission";

const SubmitIssuePage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Submit Issue</h1>
        <p className="text-sm text-muted-foreground mt-1">Report a civic issue for community review and voting</p>
      </div>
      <div className="max-w-2xl">
        <IssueSubmission />
      </div>
    </div>
  );
};

export default SubmitIssuePage;
