import { ingestExternalJobs } from '../lib/jobs/ingestion';

console.log('🕒 Running job ingestion at:', new Date().toISOString());
ingestExternalJobs()
  .then(() => {
    console.log('✅ Ingestion finished successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Ingestion failed:', error);
    process.exit(1);
  });