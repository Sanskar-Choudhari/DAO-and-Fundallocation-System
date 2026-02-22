import StatsCards from "@/components/StatsCards";
import CompletedProjects from "@/components/CompletedProjects";
import TransparencyPanel from "@/components/TransparencyPanel";

const HomePage = () => {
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
          Governance <span className="text-gradient-primary">Dashboard</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Community-driven civic issue tracking & transparent fund allocation</p>
      </div>
      <StatsCards />
      <CompletedProjects />
      <TransparencyPanel />
    </div>
  );
};

export default HomePage;
