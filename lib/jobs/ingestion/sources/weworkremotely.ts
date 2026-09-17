export interface WWRJob {
  id: number;
  title: string;
  company_name: string;
  location: string;
  description: string;
  url: string;
  company_url: string;
  created_at: string;
}

export async function fetchWWRJobs(): Promise<WWRJob[]> {
  try {
    console.log("📡 Fetching from WeWorkRemotely...");

    const response = await fetch(
      "https://weworkremotely.com/categories/remote-programming-jobs.json",
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (response.status === 403) {
      console.warn(
        "⚠️ WeWorkRemotely returned 403. Skipping this source."
      );
      return [];
    }

    if (!response.ok) {
      console.warn(
        `⚠️ WWR returned ${response.status} ${response.statusText}. Skipping.`
      );
      return [];
    }

    const data = await response.json();

    if (!Array.isArray(data.jobs)) {
      console.warn("⚠️ WWR response did not contain a jobs array.");
      return [];
    }

    console.log(`✅ Fetched ${data.jobs.length} jobs from WWR`);

    return data.jobs;
  } catch (error) {
    console.warn("⚠️ WWR ingestion failed. Skipping source:", error);
    return [];
  }
}