import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApplications } from '../context/ApplicationsContext';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { ApplicationStatus } from '../types';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  DollarSign,
  ExternalLink,
  Edit,
  Trash2,
  Bell,
  CheckCircle2,
  FileText,
  XCircle,
  Sparkles,
} from 'lucide-react';

export const DetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { applications, loading, updateStatus, deleteApplication } = useApplications();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const application = useMemo(() => {
    return applications.find((app) => app.id === id);
  }, [applications, id]);

  const stages: ApplicationStatus[] = ['Applied', 'Interview', 'Offer', 'Rejected'];

  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await deleteApplication(id);
      navigate('/applications', { replace: true });
    } catch (err) {
      console.error('Delete error:', err);
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-60 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <XCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Application Not Found
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The requested application could not be found or may have been deleted.
        </p>
        <Link
          to="/applications"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-500/20"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
        </Link>
      </div>
    );
  }

  const isFollowUpDue = () => {
    if (!application.followUpDate) return false;
    const today = new Date().toISOString().split('T')[0];
    return application.followUpDate <= today && application.status !== 'Offer' && application.status !== 'Rejected';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <button
          id="detail-back-btn"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            id="detail-ask-ai-btn"
            onClick={() =>
              navigate('/coach', {
                state: {
                  preselectedAppId: application.id,
                  initialRole:
                    application.status === 'Interview'
                      ? 'interviewer'
                      : application.status === 'Offer'
                      ? 'outreach'
                      : 'advisor',
                },
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/80 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>AI Career Coach</span>
          </button>
          <Link
            id="detail-edit-btn"
            to={`/applications/${application.id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-full shadow-2xs transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
          <button
            id="detail-delete-btn"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-100 text-rose-700 dark:text-rose-400 text-xs font-semibold rounded-full transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Job Opportunity
              </span>
              <StatusBadge status={application.status} size="sm" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {application.role}
            </h1>
            <p className="text-base font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              <span>{application.company}</span>
            </p>
          </div>

          {application.jobUrl && (
            <a
              href={application.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-full transition-colors self-start"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Job Posting</span>
            </a>
          )}
        </div>

        {/* Stage Timeline Progression */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">
            Pipeline Stage
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {stages.map((st) => {
              const isCurrent = application.status === st;
              return (
                <button
                  key={st}
                  onClick={() => updateStatus(application.id, st)}
                  className={`p-3 rounded-xl border text-xs font-bold text-left transition-all flex flex-col justify-between gap-1.5 ${
                    isCurrent
                      ? st === 'Applied'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20'
                        : st === 'Interview'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20'
                        : st === 'Offer'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/20'
                        : 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{st}</span>
                    {isCurrent && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <span className={`text-[10px] font-normal opacity-80 ${isCurrent ? 'text-white' : 'text-slate-400'}`}>
                    {isCurrent ? 'Current Stage' : 'Click to move'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Date Applied</span>
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {application.dateApplied}
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Location</span>
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {application.location || 'Not specified'}
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5" />
            <span>Compensation</span>
          </span>
          <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {application.salary || 'Not specified'}
          </p>
        </div>
      </div>

      {/* Follow-up Reminder Banner if configured */}
      {application.followUpDate && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            isFollowUpDue()
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200'
              : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="text-xs">
            <span className="font-bold">Follow-up Reminder Date: </span>
            <span>{application.followUpDate}</span>
            {isFollowUpDue() && (
              <span className="ml-2 font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                (Action Required)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Notes Section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Application & Interview Notes
          </h3>
        </div>

        {application.notes ? (
          <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            {application.notes}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            No notes added yet. Click &apos;Edit&apos; to add recruiter details, interview rounds, or questions asked.
          </p>
        )}
      </div>

      {/* Confirmation Modal for Deletion */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        title="Delete Application"
        message={`Are you sure you want to delete the application for "${application.role}" at "${application.company}"? This cannot be undone.`}
        confirmText="Delete"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};
