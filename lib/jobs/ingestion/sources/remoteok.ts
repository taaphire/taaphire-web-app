export interface RemoteOKJob {
  id: string;
  company: string;
  position: string;
  tags: string[];
  location: string;
  description: string;
  url: string;
  date: string; // Unix timestamp
  salary: string;
}

export async function fetchRemoteOKJobs(): Promise<any[]> {
  try {
    console.log('📡 Fetching from RemoteOK...');
    
    // RemoteOK's official public API endpoint
    const response = await fetch('https://remoteok.com/api', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
      },
    });

    if (!response.ok) {
      console.warn(`⚠️ RemoteOK returned ${response.status}. Skipping this source.`);
      return [];
    }
    
    const data = await response.json();
    
    // RemoteOK returns an array where the first item is metadata (the string "remoteok")
    // and the rest are the actual job objects.
    if (Array.isArray(data) && data.length > 1) {
      const jobs = data.slice(1);
      console.log(`✅ Fetched ${jobs.length} jobs from RemoteOK`);
      return jobs;
    }
    
    console.log('⚠️ RemoteOK returned unexpected data format.');
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch from RemoteOK:', error);
    return [];
  }
}