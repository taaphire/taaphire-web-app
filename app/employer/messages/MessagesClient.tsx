'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/Logo';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal';

interface Message {
  id: string;
  senderId: string;
  senderType: 'talent' | 'employer';
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  matchId: string;
  messages: Message[];
  match: {
    roleBrief: { id: string; title: string };
    talent: { id: string; fullName: string; profilePhoto?: string };
  };
}

export default function EmployerMessagesClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const matchId = searchParams.get('matchId');
  
  const [employer, setEmployer] = useState<any>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchEmployerData(); }, []);
  useEffect(() => { if (employer?.id) fetchConversations(); }, [employer]);
  
  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages]);

  // Poll for new messages every 3 seconds when a chat is active
  useEffect(() => {
    if (!activeConversation) return;
    
    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/messages?conversationId=${activeConversation.id}`);
        const data = await res.json();
        if (data.messages) {
          setActiveConversation(prev => prev ? { ...prev, messages: data.messages } : null);
        }
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      }
    };

    fetchMessages(); // Fetch immediately
    const interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds

    return () => clearInterval(interval); // Cleanup on unmount or chat change
  }, [activeConversation?.id]);

  const fetchEmployerData = async () => {
    try {
      const res = await fetch('/api/employer/dashboard');
      const data = await res.json();
      setEmployer(data.employer);
    } catch (error) {
      console.error('Failed to fetch employer:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch(`/api/employer/conversations?employerId=${employer?.id}`);
      const data = await res.json();
      const convs = data.conversations || [];
      setConversations(convs);
      
      // Default to the most recent chat if no matchId is in the URL
      if (matchId && convs.length > 0) {
        const matchConv = convs.find((c: Conversation) => c.matchId === matchId);
        if (matchConv) setActiveConversation(matchConv);
      } else if (!matchId && convs.length > 0) {
        setActiveConversation(convs[0]);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeConversation.id,
          senderId: employer.id,
          senderType: 'employer',
          content: newMessage,
        }),
      });
      setNewMessage('');
      fetchConversations(); 
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleViewJob = (job: any) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <Link href="/employer/dashboard" className="text-sm text-[#6B7280] hover:text-[#0D9488]">← Back to Dashboard</Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-lg font-bold text-[#111827] dark:text-white">Messages</h2>
            </div>
            <div className="overflow-y-auto h-[calc(100%-60px)]">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConversation(conv)}
                  className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors border-b border-gray-100 dark:border-gray-800 ${
                    activeConversation?.id === conv.id ? 'bg-[#CCFBF1] dark:bg-[#0D9488]/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {conv.match.talent.profilePhoto ? (
                      <img src={conv.match.talent.profilePhoto} alt={conv.match.talent.fullName} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold">{conv.match.talent.fullName.charAt(0)}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#111827] dark:text-white truncate">{conv.match.talent.fullName}</p>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400 truncate">{conv.match.roleBrief.title}</p>
                    </div>
                  </div>
                </button>
              ))}
              {conversations.length === 0 && (
                <div className="p-8 text-center">
                  <p className="text-[#6B7280] dark:text-gray-400">No conversations yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 flex flex-col">
            {activeConversation ? (
              <>
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {activeConversation.match.talent.profilePhoto ? (
                      <img src={activeConversation.match.talent.profilePhoto} alt={activeConversation.match.talent.fullName} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold">{activeConversation.match.talent.fullName.charAt(0)}</div>
                    )}
                    <div>
                      <p className="font-semibold text-[#111827] dark:text-white">{activeConversation.match.talent.fullName}</p>
                      <button onClick={() => handleViewJob(activeConversation.match.roleBrief)} className="text-xs text-[#0D9488] hover:underline flex items-center gap-1">
                        {activeConversation.match.roleBrief.title}
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {activeConversation.messages.length === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-[#6B7280] dark:text-gray-400">No messages yet</p>
                      <p className="text-sm text-[#6B7280] dark:text-gray-500 mt-1">Start the conversation!</p>
                    </div>
                  ) : (
                    activeConversation.messages.map((message) => (
                      <div key={message.id} className={`flex ${message.senderId === employer.id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] px-4 py-2 rounded-2xl ${message.senderId === employer.id ? 'bg-[#0D9488] text-white rounded-br-none' : 'bg-gray-100 dark:bg-gray-800 text-[#111827] dark:text-white rounded-bl-none'}`}>
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs mt-1 opacity-70">{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-800">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-2 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                    />
                    <Button type="submit" className="bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-full px-6">Send</Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">💬</div>
                  <p className="text-[#6B7280] dark:text-gray-400">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />
    </div>
  );
}