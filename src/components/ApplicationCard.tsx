import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Draggable } from '@hello-pangea/dnd';
import { JobApplication, ApplicationStatus } from '../types';
import { StatusBadge } from './StatusBadge';
import {
  Calendar,
  Building2,
  MoreVertical,
  Edit,
  Trash2,
  ExternalLink,
  MapPin,
  DollarSign,
  GripVertical,
  BellRing,
  CheckCircle2,
} from 'lucide-react';

interface ApplicationCardProps {
  application: JobApplication;
  index: number;
  onStatusChange: (id: string, newStatus: ApplicationStatus) => void;
  onDelete: (id: string) => void;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  index,
  onStatusChange,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const statuses: ApplicationStatus[] = ['Applied', 'Interview', 'Offer', 'Rejected'];

  const isFollowUpDue = () => {
    if (!application.followUpDate) return false;
    const today = new Date().toISOString().split('T')[0];
    return application.followUpDate <= today && application.status !== 'Offer' && application.status !== 'Rejected';
  };

  // Get status-specific left-border accent and styling
  const getStatusBorderClass = () => {
    switch (application.status) {
      case 'Applied':
        return 'border-l-4 border-l-slate-400 dark:border-l-slate-500';
      case 'Interview':
        return 'border-l-4 border-l-amber-500';
      case 'Offer':
        return 'border-l-4 border-l-emerald-500 bg-emerald-50/25 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/50';
      case 'Rejected':
        return 'border-l-4 border-l-rose-500 opacity-80 hover:opacity-100';
      default:
        return 'border-l-4 border-l-blue-500';
    }
  };

  return (
    <Draggable draggableId={application.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          id={`app-card-${application.id}`}
          className={`group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-200 select-none ${getStatusBorderClass()} ${
            snapshot.isDragging
              ? 'shadow-xl border-blue-500 scale-[1.02] rotate-1 z-50 ring-2 ring-blue-500/20'
              : 'hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="p-4">
            {/* Top Bar: Drag handle + Role/Company + Menu */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5 min-w-0">
                <div
                  {...provided.dragHandleProps}
                  className="mt-0.5 p-0.5 text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300 cursor-grab active:cursor-grabbing rounded transition-colors"
                  title="Drag to reorder or change status"
                  aria-label="Drag handle"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <h4
                    className="text-sm font-bold text-slate-900 dark:text-white truncate leading-snug"
                    title={application.role}
                  >
                    <Link
                      to={`/applications/${application.id}`}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {application.role}
                    </Link>
                  </h4>
                  <p
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 mt-0.5 truncate"
                    title={application.company}
                  >
                    <span>{application.company}</span>
                  </p>
                </div>
              </div>

              {/* Quick Actions Dropdown Menu */}
              <div className="relative shrink-0 flex items-center gap-1">
                {application.status === 'Offer' && (
                  <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-[10px] shadow-xs">
                    ✓
                  </div>
                )}
                <button
                  id={`card-menu-btn-${application.id}`}
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Application options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl py-1 z-30 animate-fade-in text-xs">
                      <Link
                        to={`/applications/${application.id}`}
                        className="flex items-center gap-2 px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                        onClick={() => setMenuOpen(false)}
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                        <span>View Details</span>
                      </Link>
                      <Link
                        to={`/applications/${application.id}/edit`}
                        className="flex items-center gap-2 px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                        onClick={() => setMenuOpen(false)}
                      >
                        <Edit className="w-3.5 h-3.5 text-slate-400" />
                        <span>Edit Application</span>
                      </Link>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onDelete(application.id);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Offer Callout Banner if compensation exists and status is Offer */}
            {application.status === 'Offer' && application.salary && (
              <div className="mt-3 pt-2.5 border-t border-emerald-100 dark:border-emerald-900/40">
                <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-tight">
                  Package Offer
                </p>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {application.salary}
                </p>
              </div>
            )}

            {/* Badges / Details metadata in uppercase letter-spaced format */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-400 uppercase tracking-tighter">
              <span>Applied: {application.dateApplied}</span>
              {application.location && (
                <>
                  <span>•</span>
                  <span className="truncate max-w-[120px]">{application.location}</span>
                </>
              )}
              {application.salary && application.status !== 'Offer' && (
                <>
                  <span>•</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 lowercase text-[11px]">
                    {application.salary}
                  </span>
                </>
              )}
            </div>

            {/* Follow up alert if due */}
            {isFollowUpDue() && (
              <div className="mt-2.5 flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-lg text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                <BellRing className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Follow-up: {application.followUpDate}</span>
              </div>
            )}

            {/* Notes preview if present */}
            {application.notes && (
              <div className="mt-2.5 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                {application.notes}
              </div>
            )}

            {/* Bottom: Keyboard/Accessible Status Switcher Fallback */}
            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Stage:</span>
              <div className="flex items-center gap-1">
                <select
                  id={`status-dropdown-${application.id}`}
                  value={application.status}
                  onChange={(e) => onStatusChange(application.id, e.target.value as ApplicationStatus)}
                  aria-label={`Change status for ${application.role} at ${application.company}`}
                  className="text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 py-0.5 px-2 rounded-md border-0 focus:ring-1 focus:ring-blue-500 cursor-pointer transition-colors"
                >
                  {statuses.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};
