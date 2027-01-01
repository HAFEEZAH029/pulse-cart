import { DashboardSidebarContent } from "./dashboard-sidebar-content";

export function DashboardSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
      <DashboardSidebarContent />
    </aside>
  );
}