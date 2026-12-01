import { EnquiryDashboard } from "@/components/dashboard/enquiry-dashboard";
import { UserOverview } from "@/components/dashboard/user-overview";
import { ServerHealth } from "@/components/health/server-health";

export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <UserOverview />
      <EnquiryDashboard />
      <ServerHealth />
    </div>
  );
}
