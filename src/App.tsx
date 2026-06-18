import React from 'react';
import { Header } from './components/Header';
import { UnifiedOnboardingHub } from './components/UnifiedOnboardingHub';
import { IntroLoader } from './components/IntroLoader';
import { MonthlySmartAlerts } from './components/MonthlySmartAlerts';

export default function App() {
  return (
    <div className="min-h-screen bg-brand-green-dark flex flex-col font-sans antialiased text-white relative">
      
      {/* Absolute intro loading view */}
      <IntroLoader />
      
      {/* Global Navigation Header Component */}
      <Header currentRoute="home" setRoute={() => {}} />

      {/* Primary Transition Screen Section */}
      <main className="grow pb-16">
        <UnifiedOnboardingHub />
      </main>

      {/* Spontaneous Smart Alert Popups */}
      <MonthlySmartAlerts />

    </div>
  );
}

