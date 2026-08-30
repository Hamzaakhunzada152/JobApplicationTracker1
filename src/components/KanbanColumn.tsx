import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { JobApplication, ApplicationStatus } from '../types';
import { ApplicationCard } from './ApplicationCard';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface KanbanColumnProps {
  status: ApplicationStatus;
  applications: JobApplication[];
  onStatusChange: (id: string, newStatus: ApplicationStatus) => void;
  onDelete: (id: string) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  applications,
  onStatusChange,
  onDelete,
}) => {
  const formatCount = (count: number) => {
    return count < 10 ? `0${count}` : `${count}`;
  };

  const getStatusColorDot = () => {
    switch (status) {
      case 'Applied':
        return 'bg-blue-500';
      case 'Interview':
        return 'bg-amber-500';
      case 'Offer':
        return 'bg-emerald-500';
      case 'Rejected':
        return 'bg-rose-500';
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <div
      id={`kanban-column-${status.toLowerCase()}`}
      className="flex flex-col bg-slate-100/70 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 w-80 shrink-0 select-none overflow-hidden"
    >
      {/* Column Header */}
      <div className="p-3.5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/80 backdrop-blur-xs">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${getStatusColorDot()}`} />
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            {status}
          </h3>
          <span
            id={`count-badge-${status.toLowerCase()}`}
            className="w-5 h-5 flex items-center justify-center text-[10px] rounded-full font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
          >
            {formatCount(applications.length)}
          </span>
        </div>

        <Link
          to="/applications/new"
          id={`col-add-btn-${status.toLowerCase()}`}
          className="p-1 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={`Add ${status} application`}
        >
          <Plus className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            id={`droppable-${status.toLowerCase()}`}
            className={`flex-1 p-3 space-y-3 min-h-[520px] transition-colors overflow-y-auto ${
              snapshot.isDraggingOver
                ? 'bg-blue-50/40 dark:bg-blue-950/20 ring-2 ring-blue-500/20 rounded-b-xl'
                : ''
            }`}
          >
            {applications.length === 0 && !snapshot.isDraggingOver && (
              <div className="h-40 flex flex-col items-center justify-center text-center p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400">
                <p className="text-xs font-medium">No applications in {status.toLowerCase()}</p>
                <Link
                  to="/applications/new"
                  className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  + Add application
                </Link>
              </div>
            )}

            {applications.map((app, index) => (
              <ApplicationCard
                key={app.id}
                application={app}
                index={index}
                onStatusChange={onStatusChange}
                onDelete={onDelete}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};
