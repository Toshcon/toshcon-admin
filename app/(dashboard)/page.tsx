import { EnquiryDashboard } from "@/components/dashboard/enquiry-dashboard";
import { ServerHealth } from "@/components/health/server-health";

export default function Home() {
  return (
    <div className="space-y-6">
      <EnquiryDashboard />
      <ServerHealth />
    </div>
  );
}
