import { requireAuth } from '@/lib/db/auth';
import DashboardClient from '@/components/dashboardClient';


export default async function Dashboard() {
  await requireAuth();
  
  return <DashboardClient />;
}