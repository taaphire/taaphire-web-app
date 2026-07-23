'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from '@/components/ui/country-code-select';
import { SkillsMultiSelect } from '@/components/ui/skills-multi-select';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ProfileLevelBadge } from '@/components/talent/ProfileLevelBadge';

interface SignupData {
  email: string;
  phone: string;
  countryCode: string;
  country: string;
  fullName: string;
  skills: string[];
  experience: string;
  yearsOfExperience: string;
  bio: string;
  hourlyRate: string;
  availability: string;
  projects: Array<{
    title: string;
    description: string;
    projectUrl: string;
    skills: string[];
  }>;
}

const steps = [
  { id: 1, title: 'Basic Info', description: 'Contact details' },
  { id: 2, title: 'Skills', description: 'What you do best' },
  { id: 3, title: 'Experience', description: 'Your background' },
  { id: 4, title: 'Portfolio', description: 'Show your work' },
  { id: 5, title: 'Complete', description: 'Finalize profile' },
];

export function TalentSignupFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<SignupData>({
    email: '',
    phone: '',
    countryCode: '+234',
    country: '',
    fullName: '',
    skills: [],
    experience: '',
    yearsOfExperience: '',
    bio: '',
    hourlyRate: '',
    availability: 'AVAILABLE',
    projects: [],
  });

  // Pre-fill from waitlist if exists
  useEffect(() => {
    const waitlistEmail = searchParams.get('email');
    if (waitlistEmail) {
      setFormData(prev => ({ ...prev, email: waitlistEmail }));
      // Fetch waitlist data and pre-fill
      fetchWaitlistData(waitlistEmail);
    }
  }, [searchParams]);

  const fetchWaitlistData = async (email: string) => {
    try {
      const response = await fetch(`/api/waitlist/check?email=${email}`);
      // Inside handleSubmit, after successful API response:
if (typeof window !== 'undefined') {
  localStorage.setItem('taaphire_pending_email', formData.email);
}
// Redirect to credential setup, NOT dashboard
router.push(`/auth/register?email=${encodeURIComponent(formData.email)}`);
      const data = await response.json();
      if (data.exists) {
        setFormData(prev => ({
          ...prev,
          email: data.email,
          phone: data.phone || '',
          countryCode: data.countryCode || '+234',
          skills: data.skills || [],
          yearsOfExperience: data.yearsOfExperience || '',
        }));
      }
    } catch (error) {
      console.error('Error fetching waitlist data:', error);
    }
  };

  const updateField = (field: keyof SignupData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };
      const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/talent/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create profile');
      }

      // 1. CRITICAL: Clear any old sessions to prevent accidental dashboard access
      if (typeof window !== 'undefined') {
        localStorage.removeItem('taaphire_user_email');
        localStorage.removeItem('taaphire_profile_id');
        localStorage.removeItem('taaphire_session');
        
        // 2. Store ONLY the pending email for the next step
        localStorage.setItem('taaphire_pending_email', formData.email);
      }

      console.log('✅ Profile created. Redirecting to credential setup...');
      
      // 3. FORCE hard redirect to the registration page to set up username/password
      window.location.href = `/auth/register?email=${encodeURIComponent(formData.email)}`;
      
    } catch (err) {
      console.error('Signup error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };
      const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep
            data={formData}
            onChange={updateField}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <SkillsStep
            data={formData}
            onChange={updateField}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 3:
        return (
          <ExperienceStep
            data={formData}
            onChange={updateField}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <PortfolioStep
            data={formData}
            onChange={updateField}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 5:
        return (
          <CompleteStep
            data={formData}
            onChange={updateField} // <--- ADD THIS LINE
            onSubmit={handleSubmit}
            onBack={prevStep}
            isLoading={isLoading}
            error={error}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-md font-medium mb-6">
            <span className="w-2 h-2 bg-[#0D9488] rounded-full animate-pulse"></span>
            <span>Early Access · Sign Up Today</span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white mb-2">
            Join TaapHire Talent
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
            Create your professional profile in minutes and get matched with verified opportunities
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <ProgressBar
            currentStep={currentStep}
            totalSteps={steps.length}
            steps={steps}
          />
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>

        {/* Profile Level Indicator */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <ProfileLevelBadge 
            level={currentStep === 1 ? 'WAITLIST' : currentStep <= 2 ? 'REGISTERED' : 'PROFILE_BASIC'} 
            size="md" 
          />
          <span className="text-sm text-[#6B7280] dark:text-gray-400">
            {currentStep === 1 ? 'Waitlist' : currentStep <= 2 ? 'Registered' : 'Profile in Progress'}
          </span>
        </div>

        {/* Trust Badges */}
        <div className="mt-10 flex items-center justify-center gap-6 text-sm text-[#6B7280] dark:text-gray-400">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Free forever</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Verified profiles</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Global opportunities</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Step Components
function BasicInfoStep({ 
  data, 
  onChange, 
  onNext 
}: { 
  data: any; 
  onChange: (field: string, value: any) => void; 
  onNext: () => void;
}) {
  const isValid = data.email && data.phone && data.countryCode;

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Basic Information
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          This information helps us match you with the right opportunities
        </p>
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Email Address <span className="text-red-500">*</span>
          </label>
          <Input
            type="email"
            value={data.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3">
            <CountryCodeSelect
              value={data.countryCode}
              onChange={(code) => onChange('countryCode', code)}
              className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
            />
            <Input
              type="tel"
              value={data.phone}
              onChange={(e) => onChange('phone', e.target.value.replace(/\D/g, ''))}
              placeholder="8012345678"
              className="flex-1 bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Full Name
          </label>
          <Input
            type="text"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="Amara Okafor"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Country
          </label>
          <Input
            type="text"
            value={data.country}
            onChange={(e) => onChange('country', e.target.value)}
            placeholder="Nigeria"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
        </div>
      </div>

      <div className="mt-10 flex justify-end">
        <Button
          onClick={onNext}
          disabled={!isValid}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base font-semibold"
        >
          Continue to Skills
        </Button>
      </div>
    </div>
  );
}

function SkillsStep({ 
  data, 
  onChange, 
  onNext, 
  onBack 
}: { 
  data: any; 
  onChange: (field: string, value: any) => void; 
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Your Skills
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          Select all that apply - this helps companies find you
        </p>
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Your Skills <span className="text-red-500">*</span>
          </label>
          <SkillsMultiSelect
            value={data.skills}
            onChange={(skills) => onChange('skills', skills)}
            audience="talent"
            className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700"
          />
        </div>
      </div>

      <div className="mt-10 flex justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Back
        </Button>
        <Button
          onClick={onNext}
          disabled={data.skills.length === 0}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base font-semibold"
        >
          Continue to Experience
        </Button>
      </div>
    </div>
  );
}

function ExperienceStep({ 
  data, 
  onChange, 
  onNext, 
  onBack 
}: { 
  data: any; 
  onChange: (field: string, value: any) => void; 
  onNext: () => void;
  onBack: () => void;
}) {
  const experienceOptions = [
    { value: 'ENTRY', label: 'Entry Level (0-1 year)' },
    { value: 'JUNIOR', label: 'Junior (1-2 years)' },
    { value: 'MID', label: 'Mid Level (2-4 years)' },
    { value: 'SENIOR', label: 'Senior (4-6 years)' },
    { value: 'LEAD', label: 'Lead (6-8 years)' },
    { value: 'EXPERT', label: 'Expert (8+ years)' },
  ];

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Professional Experience
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          Tell us about your professional background
        </p>
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Experience Level
          </label>
          <select
            value={data.experience}
            onChange={(e) => onChange('experience', e.target.value)}
            className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]"
          >
            <option value="">Select your experience level</option>
            {experienceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Years of Experience
          </label>
          <input
            type="text"
            value={data.yearsOfExperience}
            onChange={(e) => onChange('yearsOfExperience', e.target.value)}
            placeholder="e.g. 3-5 years"
            className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]"
          />
        </div>
      </div>

      <div className="mt-10 flex justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Back
        </Button>
        <Button
          onClick={onNext}
          disabled={!data.experience && !data.yearsOfExperience}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base font-semibold"
        >
          Continue to Portfolio
        </Button>
      </div>
    </div>
  );
}

function PortfolioStep({ 
  data, 
  onChange, 
  onNext, 
  onBack 
}: { 
  data: any; 
  onChange: (field: string, value: any) => void; 
  onNext: () => void;
  onBack: () => void;
}) {
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    projectUrl: '',
    skills: [] as string[],
  });

  const addProject = () => {
    if (newProject.title.trim()) {
      const project = {
        ...newProject,
        skills: newProject.skills.length > 0 ? newProject.skills : ['Other'],
      };
      onChange('projects', [...data.projects, project]);
      
      setNewProject({
        title: '',
        description: '',
        projectUrl: '',
        skills: [],
      });
    }
  };

  const removeProject = (index: number) => {
    onChange('projects', data.projects.filter((_: any, i: number) => i !== index));
  };

  const canProceed = data.projects.length > 0;

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Portfolio & Work
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          Showcase your best work to get matched with relevant opportunities
        </p>
      </div>
      
      <div className="space-y-6">
        {data.projects.length > 0 && (
          <div className="bg-[#F3F4F6] dark:bg-[#111827]/50 rounded-xl p-4">
            <h3 className="font-medium text-[#111827] dark:text-white mb-3">Your Projects ({data.projects.length})</h3>
            <div className="space-y-3">
              {data.projects.map((project: any, index: number) => (
                <div key={index} className="bg-white dark:bg-[#0B1121] border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium text-[#111827] dark:text-white">{project.title}</h4>
                      {project.description && (
                        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">{project.description}</p>
                      )}
                      {project.projectUrl && (
                        <a 
                          href={project.projectUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[#0D9488] hover:underline text-sm mt-2 inline-block"
                        >
                          View Project →
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeProject(index)}
                      className="text-red-500 hover:text-red-700 ml-4"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  {project.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.skills.map((skill: string) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-medium rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 rounded-xl p-6 border-2 border-dashed border-[#0D9488]/30">
          <h3 className="font-semibold text-[#111827] dark:text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add a Project
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                Project Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                placeholder="E-commerce Website Redesign"
                className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="Brief description of what you built and your role..."
                rows={2}
                className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                Project URL (Optional)
              </label>
              <input
                type="url"
                value={newProject.projectUrl}
                onChange={(e) => setNewProject({ ...newProject, projectUrl: e.target.value })}
                placeholder="https://yourproject.com"
                className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                Skills Used
              </label>
              <SkillsMultiSelect
                value={newProject.skills}
                onChange={(skills) => setNewProject({ ...newProject, skills })}
                audience="talent"
              />
            </div>

            <button
              type="button"
              onClick={addProject}
              disabled={!newProject.title.trim()}
              className="w-full bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Project
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10 flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canProceed}
          className="bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-semibold transition-colors"
        >
          Continue to Complete →
        </button>
      </div>
    </div>
  );
}
function CompleteStep({ 
  data, 
  onChange,
  onSubmit, 
  onBack, 
  isLoading,
  error 
}: { 
  data: any; 
  onChange: (field: string, value: any) => void;
  onSubmit: () => void; 
  onBack: () => void;
  isLoading: boolean;
  error: string | null;
}) {
  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-[#CCFBF1] dark:bg-[#0D9488]/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Almost There! 🎉
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          Complete your profile to unlock global opportunities
        </p>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Professional Bio
          </label>
          <textarea
            value={data.bio}
            onChange={(e) => onChange('bio', e.target.value)}
            placeholder="Tell employers about your experience, what you're passionate about, and the type of work you're looking for..."
            rows={4}
            className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white resize-none"
          />
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            This helps employers understand your background and what makes you unique
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
              Expected Rate
            </label>
            <input
              type="text"
              value={data.hourlyRate}
              onChange={(e) => onChange('hourlyRate', e.target.value)}
              placeholder="e.g. $30-50/hr or ₦800k/mo"
              className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
              Availability
            </label>
            <select
              value={data.availability}
              onChange={(e) => onChange('availability', e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]"
            >
              <option value="AVAILABLE">Available immediately</option>
              <option value="PART_TIME">Available part-time</option>
              <option value="FULL_TIME">Available full-time</option>
              <option value="UNAVAILABLE">Not available yet</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-4">
        <div className="bg-[#F3F4F6] dark:bg-[#111827]/50 rounded-lg p-4">
          <h4 className="font-medium text-[#111827] dark:text-white mb-2">By completing your profile, you'll get:</h4>
          <ul className="space-y-2 text-sm text-[#6B7280] dark:text-gray-400">
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Verified profile badge to stand out to employers
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Access to compliant employment contracts
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Multi-currency payout account (Corridor)
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              AI-powered job matching with global companies
            </li>
          </ul>
        </div>

        <div className="flex justify-between">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 border border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] hover:from-[#0F766E] hover:to-[#0D5F5A] text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Creating Your Profile...
              </>
            ) : (
              <>
                Complete Signup
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}