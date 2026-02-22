import { Bell, Shield, Globe } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const SettingsPage = () => {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your governance preferences</p>
      </div>

      {[
        {
          icon: Bell,
          title: "Notifications",
          items: [
            { label: "Vote reminders", description: "Get notified when new proposals are open", defaultChecked: true },
            { label: "Milestone updates", description: "Updates on project fund releases", defaultChecked: true },
            { label: "Treasury alerts", description: "Significant treasury changes", defaultChecked: false },
          ],
        },
        {
          icon: Shield,
          title: "Privacy",
          items: [
            { label: "Public profile", description: "Show your voting history publicly", defaultChecked: false },
            { label: "Anonymous voting", description: "Hide identity when casting votes", defaultChecked: true },
          ],
        },
        {
          icon: Globe,
          title: "General",
          items: [
            { label: "Auto-connect wallet", description: "Connect wallet on page load", defaultChecked: false },
          ],
        },
      ].map((section) => (
        <div key={section.title} className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <section.icon className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-foreground">{section.title}</h2>
          </div>
          <div className="space-y-4">
            {section.items.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div>
                  <Label className="text-sm text-foreground">{item.label}</Label>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch defaultChecked={item.defaultChecked} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SettingsPage;
