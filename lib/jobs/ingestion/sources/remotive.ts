export interface RemotiveJob {
  id: number;
  title: string;
  company_name: string;
  company_logo?: string;
  location: string;
  publication_date: string;
  category: string;
  job_type: string;
  salary?: string;
  description: string;
  url: string;
  company_url?: string;
}

export async function fetchRemotiveJobs(): Promise<RemotiveJob[]> {
  try {
    console.log('📡 Fetching from Remotive API...');
    const response = await fetch('https://remotive.com/api/remote-jobs?category=software-dev&limit=50');
    if (!response.ok) throw new Error(`Remotive API error: ${response.status}`);
    const data = await response.json();
    return data.jobs || [];
  } catch (error) {
    console.error('❌ Failed to fetch from Remotive:', error);
    return [];
  }
}