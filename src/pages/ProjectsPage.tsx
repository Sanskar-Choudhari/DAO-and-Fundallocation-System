import ProjectExecution from "@/components/ProjectExecution";

const ProjectsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Projects</h1>
        <p className="text-sm text-muted-foreground mt-1">Track ongoing project milestones and fund releases</p>
      </div>
      <ProjectExecution />
    </div>
  );
};

export default ProjectsPage;
