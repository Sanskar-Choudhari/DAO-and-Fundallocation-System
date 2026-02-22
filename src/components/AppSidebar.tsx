import { Home, FolderKanban, Send, AlertTriangle, Vote, User, Settings, LogIn, Shield, Wallet } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const mainItems = [
  { title: "Home", url: "/", icon: Home },
  { title: "Projects", url: "/projects", icon: FolderKanban },
  { title: "Submit Issue", url: "/submit-issue", icon: Send },
  { title: "Active Issues", url: "/active-issues", icon: AlertTriangle },
  { title: "Voting", url: "/voting", icon: Vote },
];

const accountItems = [
  { title: "User Login", url: "/login", icon: LogIn },
  { title: "Account", url: "/account", icon: User },
  { title: "Settings", url: "/settings", icon: Settings },
];

const AppSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const currentPath = location.pathname;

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

  const renderItems = (items: typeof mainItems) =>
    items.map((item) => {
      // Hide Submit Issue for admins
      if (item.url === "/submit-issue" && userRole === "admin") {
        return null;
      }

      return (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton asChild>
            <NavLink
              to={item.url}
              end={item.url === "/"}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
              activeClassName="bg-primary/15 text-primary border border-primary/20"
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.title}</span>}
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    });

  return (
    <Sidebar className="border-r border-sidebar-border bg-sidebar">
      <div className="p-4 flex items-center gap-3 border-b border-sidebar-border">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-primary" />
        </div>
        {!collapsed && (
          <span className="font-display text-lg font-bold text-slate-900">CivicDAO</span>
        )}
      </div>

      {!collapsed && userRole === 'admin' && (
        <div className="px-4 py-3 mx-3 mt-3 rounded-lg bg-slate-50 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
            <span className="text-xs text-slate-500 font-medium">Treasury</span>
          </div>
          <p className="font-display font-bold text-slate-900 mt-1">Ξ 2,450.00</p>
        </div>
      )}

      <SidebarContent className="px-2 mt-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs text-muted-foreground uppercase tracking-wider px-3 mb-1">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(mainItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs text-muted-foreground uppercase tracking-wider px-3 mb-1">
            Account
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(accountItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Wallet connect block removed from sidebar */}
    </Sidebar>
  );
};

export default AppSidebar;
