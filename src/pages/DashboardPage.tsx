import React from 'react';
import { Link } from 'react-router-dom';
import { useApplications } from '../context/ApplicationsContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import {
  Briefcase,
  CalendarCheck,
  Trophy,
  XCircle,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Clock,
  Building2,
  Bell,
  KanbanSquare,
  Sparkles,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { userProfile } = useAuth();
  const { applications, loading, stats, followUpsDue } = useApplications();

  const statusConfigs = [
    {
      status: 'Applied',
      count: stats.Applied,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/40',
      barColor: 'bg-blue-500',
      icon: <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
    },
    {
      status: 'Interview',
      count: stats.Interview,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/40',
      barColor: 'bg-amber-500',
      icon: <CalendarCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    },
    {
      status: 'Offer',
      count: stats.Offer,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/40',
      barColor: 'bg-emerald-500',
      icon: <Trophy className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    },
    {
      status: 'Rejected',
      count: stats.Rejected,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/40',
      barColor: 'bg-rose-500',
      icon: <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    },
  ];

  const recentApplications = applications.slice(0, 5);

  const calculatePercentage = (count: number) => {
    if (stats.Total === 0) return 0;
    return Math.round((count / stats.Total) * 100);
  };

  const interviewRate = stats.Total > 0 ? Math.round(((stats.Interview + stats.Offer) / stats.Total) * 100) : 0;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with Welcome and Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Welcome, {userProfile?.name || 'Job Seeker'} 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Here is an overview of your active job hunt pipeline.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            id="dash-open-copilot-btn"
            to="/chat"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/80 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-sm font-semibold rounded-xl transition-colors"
          >
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>AI Copilot</span>
          </Link>
          <Link
            id="dash-open-board-btn"
            to="/board"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-xl shadow-xs transition-colors"
          >
            <KanbanSquare className="w-4 h-4 text-blue-500" />
            <span>Open Kanban Board</span>
          </Link>
          <Link
            id="dash-add-app-btn"
            to="/applications/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-medium rounded-xl shadow-sm hover:shadow-blue-500/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Application</span>
          </Link>
        </div>
      </div>

      {/* Follow-up Reminder Banner (if any) */}
      {followUpsDue.length > 0 && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/60 rounded-xl text-amber-700 dark:text-amber-300">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                {followUpsDue.length} Follow-up{followUpsDue.length > 1 ? 's' : ''} Due Today or Overdue
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Reach out to recruiters for: {followUpsDue.map((a) => `${a.role} (${a.company})`).slice(0, 3).join(', ')}
                {followUpsDue.length > 3 ? ` and ${followUpsDue.length - 3} more` : ''}
              </p>
            </div>
          </div>
          <Link
            to="/applications"
            className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
          >
            View Applications →
          </Link>
        </div>
      )}

      {/* Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusConfigs.map((item) => (
          <div
            key={item.status}
            id={`stat-card-${item.status.toLowerCase()}`}
            className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {item.status}
              </span>
              <div className={`p-2.5 rounded-xl border ${item.bg}`}>
                {item.icon}
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {item.count}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  ({calculatePercentage(item.count)}%)
                </span>
              </div>

              {/* Mini progress bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-full ${item.barColor} rounded-full transition-all duration-500`}
                  style={{ width: `${calculatePercentage(item.count)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Breakdown Bar Chart & Pipeline Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Pipeline Distribution Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Application Pipeline Distribution
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total logged applications: <span className="font-semibold text-slate-900 dark:text-white">{stats.Total}</span>
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{interviewRate}% Interview Rate</span>
            </div>
          </div>

          {stats.Total === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="w-28 h-20 mb-3 rounded-lg overflow-hidden shadow-2xs border border-slate-200 dark:border-slate-800">
                <img
                  src="/src/assets/images/empty_applications_1788110487958.jpg"
                  alt="Empty Pipeline"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No applications yet
              </p>
              <p className="text-xs text-slate-500 mt-0.5 max-w-sm">
                Add your first job application to see pipeline metrics and charts.
              </p>
              <Link
                to="/applications/new"
                className="mt-3 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-full hover:bg-blue-700 shadow-sm"
              >
                + Add Application
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Stacked Percentage Bar */}
              <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                {stats.Applied > 0 && (
                  <div
                    style={{ width: `${(stats.Applied / stats.Total) * 100}%` }}
                    className="bg-blue-500 h-full"
                    title={`Applied: ${stats.Applied}`}
                  />
                )}
                {stats.Interview > 0 && (
                  <div
                    style={{ width: `${(stats.Interview / stats.Total) * 100}%` }}
                    className="bg-amber-500 h-full"
                    title={`Interview: ${stats.Interview}`}
                  />
                )}
                {stats.Offer > 0 && (
                  <div
                    style={{ width: `${(stats.Offer / stats.Total) * 100}%` }}
                    className="bg-emerald-500 h-full"
                    title={`Offer: ${stats.Offer}`}
                  />
                )}
                {stats.Rejected > 0 && (
                  <div
                    style={{ width: `${(stats.Rejected / stats.Total) * 100}%` }}
                    className="bg-rose-500 h-full"
                    title={`Rejected: ${stats.Rejected}`}
                  />
                )}
              </div>

              {/* Status Bar Rows with Counts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {statusConfigs.map((cfg) => {
                  const pct = calculatePercentage(cfg.count);
                  return (
                    <div
                      key={cfg.status}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-3 h-3 rounded-full ${cfg.barColor}`} />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {cfg.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {cfg.count}
                        </span>
                        <span className="text-[11px] text-slate-400 ml-1.5">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Compact Kanban Preview Column */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <KanbanSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Kanban Summary</span>
              </h3>
              <Link
                to="/board"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <span>Full Board</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {['Applied', 'Interview', 'Offer', 'Rejected'].map((st) => {
                const count = stats[st as keyof typeof stats] || 0;
                return (
                  <div
                    key={st}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <StatusBadge status={st as any} size="sm" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {count} {count === 1 ? 'card' : 'cards'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
            <Link
              to="/board"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold transition-colors"
            >
              <span>Manage Drag & Drop Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Applications Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Applications
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest applications you’ve recorded
            </p>
          </div>
          <Link
            to="/applications"
            id="dash-view-all-apps"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>View All ({applications.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500">No applications recorded yet.</p>
            <Link
              to="/applications/new"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add your first application</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition-colors"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 font-bold text-sm">
                    {app.company.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={`/applications/${app.id}`}
                      className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 truncate block"
                    >
                      {app.role}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
                      <Building2 className="w-3 h-3 shrink-0" />
                      <span className="truncate">{app.company}</span>
                      <span className="text-slate-300 dark:text-slate-600">•</span>
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{app.dateApplied}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={app.status} size="sm" />
                  <Link
                    to={`/applications/${app.id}`}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="View details"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
