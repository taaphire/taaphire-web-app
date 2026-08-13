'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface Match {
  id: string;
  talent: {
    id: string;
    fullName: string;
    profilePhoto?: string;
    email: string;
  };
  roleBrief: {
    id: string;
    title: string;
  };
  status: string;
  createdAt: string;
}

export function MatchesPipeline({ employer }: { employer: any }) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [showInterviewModal, setShowInterviewModal] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await fetch(`/api/employer/matches?employerId=${employer.id}`);
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateMatchStatus = async (matchId: string, status: string) => {
    try {
      await fetch(`/api/matches/${matchId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchMatches();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const scheduleInterview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matchId: selectedMatch?.id,
          employerId: employer.id,
          talentId: selectedMatch?.talent.id,
          roleBriefId: selectedMatch?.roleBrief.id,
          date: formData.get('date'),
          time: formData.get('time'),
          timezone: formData.get('timezone'),
          duration: parseInt(formData.get('duration') as string),
          type: formData.get('type'),
          meetingLink: formData.get('meetingLink'),
          notes: formData.get('notes'),
        }),
      });
      
      setShowInterviewModal(false);
      updateMatchStatus(selectedMatch!.id, 'INTERVIEWING');
    } catch (error) {
      console.error('Failed to schedule interview:', error);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Hiring Pipeline</h2>
      
      {matches.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-[#6B7280] dark:text-gray-400">No matches yet. Start discovering talent!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {matches.map((match) => (
            <div key={match.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {match.talent.profilePhoto ? (
                    <img src={match.talent.profilePhoto} alt={match.talent.fullName} className="w-16 h-16 rounded-full object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold text-xl">
                      {match.talent.fullName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white">{match.talent.fullName}</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">{match.roleBrief.title}</p>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">Matched {new Date(match.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <select
                    value={match.status}
                    onChange={(e) => updateMatchStatus(match.id, e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-sm"
                  >
                    <option value="MATCHED">Matched</option>
                    <option value="INTERVIEWING">Interviewing</option>
                    <option value="OFFER_SENT">Offer Sent</option>
                    <option value="OFFER_ACCEPTED">Offer Accepted</option>
                    <option value="HIRED">Hired</option>
                  </select>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => { setSelectedMatch(match); setShowInterviewModal(true); }}
                      className="bg-[#0D9488] hover:bg-[#0F766E]"
                    >
                      Schedule Interview
                    </Button>
                    <Link href={`/employer/messages?matchId=${match.id}`}>
                      <Button size="sm" variant="outline">
                        Message
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Interview Scheduling Modal */}
      {showInterviewModal && selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h3 className="text-xl font-bold text-[#111827] dark:text-white">Schedule Interview</h3>
              <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
                with {selectedMatch.talent.fullName} for {selectedMatch.roleBrief.title}
              </p>
            </div>
            
            <form onSubmit={scheduleInterview} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Date</label>
                <input type="date" name="date" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Time</label>
                <input type="time" name="time" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Timezone</label>
                <select name="timezone" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]">
                  <option value="Africa/Nairobi">EAT (Nairobi)</option>
                  <option value="Africa/Lagos">WAT (Lagos)</option>
                  <option value="Europe/London">GMT (London)</option>
                  <option value="America/New_York">EST (New York)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Duration (minutes)</label>
                <select name="duration" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]">
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Interview Type</label>
                <select name="type" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]">
                  <option value="GOOGLE_MEET">Google Meet</option>
                  <option value="ZOOM">Zoom</option>
                  <option value="MICROSOFT_TEAMS">Microsoft Teams</option>
                  <option value="PHONE">Phone Call</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Meeting Link</label>
                <input type="url" name="meetingLink" placeholder="https://..." className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Notes & Preparation</label>
                <textarea name="notes" rows={3} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" placeholder="What should the candidate prepare?" />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowInterviewModal(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-[#0D9488] hover:bg-[#0F766E]">
                  Schedule Interview
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}