import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  KanbanSquare,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && currentUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [currentUser, loading, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal Career CRM & Pipeline</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Track every application from{' '}
              <span className="text-blue-600 dark:text-blue-400">
                Applied to Offer
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Organize your job search with a dedicated visual Kanban board. Never lose track of interview rounds, recruiter follow-ups, or offer details.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
              <Link
                id="hero-signup-btn"
                to="/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-full shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all group"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                id="hero-login-btn"
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-all shadow-2xs"
              >
                Sign In
              </Link>
            </div>
          </div>

          {/* Hero Visual Banner */}
          <div className="mt-10 max-w-5xl mx-auto rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-xl relative group">
            <img
              src="/src/assets/images/hero_career_pipeline_1788110462832.jpg"
              alt="Visual Career Command Center & Application Pipeline"
              className="w-full h-auto max-h-[460px] object-cover object-center transform group-hover:scale-[1.01] transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/60">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold">Interactive Kanban Board & AI Copilot</span>
              </div>
              <span className="hidden sm:inline-block text-[11px] text-slate-300 bg-slate-900/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/60">
                Continuous Sync & Per-User Isolation
              </span>
            </div>
          </div>

          {/* Interactive Mock Preview Card */}
          <div className="mt-12 max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-3.5 bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Live Application Pipeline
                </span>
              </div>
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200/50">
                Firestore Connected
              </span>
            </div>

            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/50 dark:bg-slate-950/50">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-blue-500 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Applied</span>
                  <span className="text-[10px] font-bold text-slate-400">12</span>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-md text-xs border border-slate-100 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white">Frontend Dev</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400">Stripe</p>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-amber-500 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Interview</span>
                  <span className="text-[10px] font-bold text-slate-400">4</span>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-md text-xs border border-slate-100 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white">Senior Engineer</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400">Figma</p>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-emerald-500 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Offer</span>
                  <span className="text-[10px] font-bold text-slate-400">2</span>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-md text-xs border border-slate-100 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white">Staff Architect</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400">Vercel</p>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-rose-500 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Rejected</span>
                  <span className="text-[10px] font-bold text-slate-400">5</span>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-md text-xs border border-slate-100 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white">Platform Lead</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400">Airbnb</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-14 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Engineered for job search efficiency
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 text-xs">
              Built with precision for streamlined tracking, rapid updates, and zero clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3.5">
                <KanbanSquare className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Drag-and-Drop Kanban Pipeline
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Move applications seamlessly across stages with live optimistic updates and status badges.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3.5">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Analytics & Success Rates
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Calculates interview conversion rates, active pipelines, and scheduled follow-up alerts in real time.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-3.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Per-User Cloud Isolation
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Enforced by granular Firestore Security Rules so only you can access or modify your personal career logs.
              </p>
            </div>
          </div>

          {/* AI Career Coach Spotlight Section */}
          <div className="mt-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                <img
                  src="/src/assets/images/ai_coach_avatar_1788110475936.jpg"
                  alt="AI Coach"
                  className="w-4 h-4 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span>Gemini Multi-Turn AI Coach</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Simulate mock interviews & optimize every cover letter
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Connect your active job applications to get tailored behavioral STAR coaching, salary negotiation strategy, ATS-friendly resume revisions, and high-converting recruiter outreach.
              </p>
              <div className="pt-2">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-500/20 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try AI Coach with Gemini</span>
                </Link>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md">
              <img
                src="/src/assets/images/interview_mock_stage_1788110501782.jpg"
                alt="AI Mock Interview Preparation"
                className="w-full h-auto max-h-72 object-cover object-center hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 text-center text-xs text-slate-500 dark:text-slate-500">
        <p>Job Application Tracker — Personal CRM for career advancement.</p>
      </footer>
    </div>
  );
};
