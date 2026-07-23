'use client';

import { useState, useEffect } from 'react';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';

type Task = {
  taskId: string; 
  talentId: string; 
  name: string; 
  email: string; 
  profilePhoto: string | null;
  type: 'ID' | 'LIVENESS'; 
  status: string; 
  url: string | null; 
  notes: string | null; 
  updatedAt: Date | null;
};

export default function AdminVerificationPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('PENDING');

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/admin/verifications');
      setTasks(await res.json());
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleAction = async (task: Task, action: 'APPROVE' | 'REJECT' | 'RESUBMIT' | 'PENDING') => {
    let reason = '';
    if (action === 'REJECT' || action === 'RESUBMIT') {
      reason = prompt(`Reason for ${action.toLowerCase()}ing ${task.type} verification:`) || '';
    }

    const confirmed = window.confirm(`Are you sure you want to set ${task.type} to ${action} for ${task.name}?`);
    if (!confirmed) return;

    setProcessing(task.taskId);
    try {
      const res = await fetch('/api/admin/verifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          talentId: task.talentId, 
          type: task.type, 
          action, 
          reason 
        }),
      });
      
      if (res.ok) {
        // CRITICAL: This refreshes the data immediately, moving the item to the correct tab
        await fetchTasks(); 
        alert(`${task.type} set to ${action.toLowerCase()} successfully!`);
      } else {
        const error = await res.json();
        alert(`Failed: ${error.error}`);
      }
    } catch (err) { 
      console.error('Action error:', err);
      alert('An error occurred');
    } finally { 
      setProcessing(null); 
    }
  };

  const tabs = ['PENDING', 'APPROVED', 'REJECTED', 'RESUBMIT'];
  const filteredTasks = tasks.filter(t => t.status === activeTab);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <span className="text-sm font-medium text-[#6B7280]">Admin Verification Console</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-[#111827] dark:text-white">Verification Queue</h1>
            <p className="text-[#6B7280] dark:text-gray-400 mt-1">ID and Liveness are tracked independently. Both must be approved for the Verified Badge.</p>
          </div>
          <Button onClick={fetchTasks} variant="outline">Refresh Queue</Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                activeTab === tab 
                  ? 'border-[#0D9488] text-[#0D9488]' 
                  : 'border-transparent text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {tab.toLowerCase()} {tab === 'PENDING' && `(${tasks.filter(t => t.status === 'PENDING').length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-[#6B7280] dark:text-gray-400">No verification items in this tab.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Talent</th>
                  <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Type</th>
                  <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Document</th>
                  <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Admin Notes</th>
                  <th className="px-6 py-4 text-sm font-semibold text-[#6B7280] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {filteredTasks.map((task) => (
                  <tr key={task.taskId} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {task.profilePhoto ? <img src={task.profilePhoto} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600">{task.name?.charAt(0)}</div>}
                        <div><p className="font-medium text-[#111827] dark:text-white">{task.name}</p><p className="text-sm text-[#6B7280]">{task.email}</p></div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${task.type === 'ID' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {task.type === 'ID' ? 'Government ID' : 'Liveness Video'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {task.url ? (
                        <a href={task.url} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] hover:underline text-sm flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          View {task.type}
                        </a>
                      ) : <span className="text-gray-400 text-sm">Cleared</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-[#6B7280] max-w-xs truncate">{task.notes || '-'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        
                        {/* PENDING TAB ACTIONS */}
                        {activeTab === 'PENDING' && (
                          <>
                            <Button size="sm" className="h-8 text-xs bg-[#0D9488] hover:bg-[#0F766E]" onClick={() => handleAction(task, 'APPROVE')} disabled={processing === task.taskId || !task.url}>
                              {processing === task.taskId ? 'Processing...' : 'Approve'}
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleAction(task, 'REJECT')} disabled={processing === task.taskId}>
                              Reject
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => handleAction(task, 'RESUBMIT')} disabled={processing === task.taskId}>
                              Resubmit
                            </Button>
                          </>
                        )}

                        {/* APPROVED TAB ACTIONS */}
                        {activeTab === 'APPROVED' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-yellow-200 text-yellow-600 hover:bg-yellow-50" onClick={() => handleAction(task, 'PENDING')} disabled={processing === task.taskId}>
                              Set Pending
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleAction(task, 'REJECT')} disabled={processing === task.taskId}>
                              Reject
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => handleAction(task, 'RESUBMIT')} disabled={processing === task.taskId}>
                              Resubmit
                            </Button>
                          </>
                        )}

                        {/* REJECTED TAB ACTIONS */}
                        {activeTab === 'REJECTED' && (
                          <>
                            <Button size="sm" className="h-8 text-xs bg-[#0D9488] hover:bg-[#0F766E]" onClick={() => handleAction(task, 'APPROVE')} disabled={processing === task.taskId || !task.url}>
                              Approve
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-yellow-200 text-yellow-600 hover:bg-yellow-50" onClick={() => handleAction(task, 'PENDING')} disabled={processing === task.taskId}>
                              Set Pending
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => handleAction(task, 'RESUBMIT')} disabled={processing === task.taskId}>
                              Resubmit
                            </Button>
                          </>
                        )}

                        {/* RESUBMIT TAB ACTIONS */}
                        {activeTab === 'RESUBMIT' && (
                          <>
                            <Button size="sm" className="h-8 text-xs bg-[#0D9488] hover:bg-[#0F766E]" onClick={() => handleAction(task, 'APPROVE')} disabled={processing === task.taskId || !task.url}>
                              Approve
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-yellow-200 text-yellow-600 hover:bg-yellow-50" onClick={() => handleAction(task, 'PENDING')} disabled={processing === task.taskId}>
                              Set Pending
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleAction(task, 'REJECT')} disabled={processing === task.taskId}>
                              Reject
                            </Button>
                          </>
                        )}

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}