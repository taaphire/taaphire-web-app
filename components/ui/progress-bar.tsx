'use client';

import { motion } from 'framer-motion';

interface Step {
  id: number;
  title: string;
  description?: string;
}

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  steps: Step[];
}

export function ProgressBar({ currentStep, totalSteps, steps }: ProgressBarProps) {
  // Calculate the width of the active progress line
  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto px-2">
      {/* Top Row: Step Counter & Percentage */}
      <div className="flex justify-between items-center mb-6">
        <div className="text-sm font-medium text-[#6B7280] dark:text-gray-400">
          Step <span className="text-[#111827] dark:text-white font-bold">{currentStep}</span> of {totalSteps}
        </div>
        <div className="text-sm font-bold text-[#0D9488]">
          {Math.round(((currentStep - 1) / totalSteps) * 100)}% Complete
        </div>
      </div>

      {/* Progress Track Container */}
      <div className="relative flex items-center justify-between">
        
        {/* Background Line (Gray) */}
        <div className="absolute top-4 left-0 w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full z-0" />

        {/* Active Line (Teal) - Animates width */}
        <motion.div
          className="absolute top-4 left-0 h-1 bg-[#0D9488] rounded-full z-0"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />

        {/* Step Nodes */}
        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center flex-1">
              
              {/* The Circle Node */}
              <motion.div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-300
                  ${isCompleted
                    ? 'bg-[#0D9488] border-[#0D9488] text-white'
                    : isActive
                    ? 'bg-white dark:bg-[#111827] border-[#0D9488] text-[#0D9488] shadow-[0_0_0_4px_rgba(13,148,136,0.15)]'
                    : 'bg-white dark:bg-[#111827] border-gray-300 dark:border-gray-600 text-gray-400'
                  }
                `}
                initial={false}
                animate={{
                  scale: isActive ? 1.15 : 1,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {isCompleted ? (
                  // Checkmark Icon
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  // Step Number
                  <span className="text-xs font-bold">{step.id}</span>
                )}
              </motion.div>

              {/* Step Label */}
              <div className="absolute top-10 w-full text-center px-1">
                <p className={`text-[10px] sm:text-xs font-semibold transition-colors duration-300 leading-tight ${
                  isActive || isCompleted
                    ? 'text-[#111827] dark:text-white'
                    : 'text-gray-400 dark:text-gray-500'
                }`}>
                  {step.title}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Spacer to prevent absolute labels from overlapping content below */}
      <div className="h-8" />
    </div>
  );
}