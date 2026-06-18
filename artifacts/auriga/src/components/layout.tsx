import { Link, useLocation } from "wouter";
import { Activity, AlertTriangle, BookOpen, Bug, Database, FileText, FlaskConical, LayoutDashboard, Target, ActivityIcon, GitCommit } from "lucide-react";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarProvider } from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/failures", label: "Failure Mining", icon: Bug },
  { href: "/research-debt", label: "Research Debt", icon: AlertTriangle },
  { href: "/improvements", label: "Improvements", icon: Target },
  { href: "/experiments", label: "Experiments", icon: FlaskConical },
  { href: "/knowledge-base", label: "Knowledge Base", icon: BookOpen },
  { href: "/validations", label: "Validations", icon: FileText },
  { href: "/simulations", label: "Simulations", icon: Activity },
  { href: "/data-requests", label: "Data Factory", icon: Database },
  { href: "/models", label: "Model Registry", icon: GitCommit },
  { href: "/observations", label: "Observatory", icon: ActivityIcon },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background dark text-foreground">
        <Sidebar className="border-r border-border bg-card">
          <SidebarHeader className="p-4 border-b border-border">
            <div className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight font-mono">
              <Activity className="w-5 h-5" />
              <span>PROJECT AURIGA</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive} className="font-mono text-sm">
                      <Link href={item.href} className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent/10 transition-colors">
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <div className="flex-1 overflow-auto p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
