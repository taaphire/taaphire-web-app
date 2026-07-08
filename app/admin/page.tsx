import { getServerSupabase } from '@/lib/supabase';
import { StatsCards } from '@/components/admin/stats-cards';
import { AnalyticsChart } from '@/components/admin/analytics-chart';
import { WaitlistTable } from '@/components/admin/waitlist-table';

export default async function AdminDashboard() {
  const supabase = getServerSupabase();
  
  // Fetch waitlist data
  const { data: waitlistData, error } = await supabase
    .from('Waitlist')
    .select('*')
    .order('createdAt', { ascending: false });

  if (error) {
    console.error('Error fetching waitlist:', error);
  }

  // Calculate stats
  const totalSignups = waitlistData?.length || 0;
  const talentCount = waitlistData?.filter(w => w.audience === 'TALENT').length || 0;
  const hiringCount = waitlistData?.filter(w => w.audience === 'HIRING').length || 0;
  
  // Skills analytics
  const allSkills = waitlistData?.flatMap(w => w.skills) || [];
  const skillCounts = allSkills.reduce((acc, skill) => {
    acc[skill] = (acc[skill] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Country analytics
  const countryCounts = waitlistData?.reduce((acc, entry) => {
    const country = entry.countryCode;
    acc[country] = (acc[country] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <div className="min-h-screen bg-navy-950 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Waitlist analytics and management</p>
        </div>

        <StatsCards 
          totalSignups={totalSignups}
          talentCount={talentCount}
          hiringCount={hiringCount}
          conversionRate={0} // Calculate based on actual hires
        />

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <AnalyticsChart 
            title="Top Skills Requested"
            data={topSkills}
            type="bar"
          />
          <AnalyticsChart 
            title="Signups by Country"
            data={Object.entries(countryCounts)}
            type="pie"
          />
        </div>

        <WaitlistTable data={waitlistData || []} />
      </div>
    </div>
  );
}