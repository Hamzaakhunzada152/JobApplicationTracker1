import React, { useState, useMemo } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useApplications } from '../context/ApplicationsContext';
import { KanbanColumn } from '../components/KanbanColumn';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { ApplicationStatus, JobApplication } from '../types';
import {
  Search,
  Filter,
  PlusCircle,
  X,
  KanbanSquare,
  Sparkles,
  Layers,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const BoardPage: React.FC = () => {
  const { applications, loading, stats, updateStatus, deleteApplication } = useApplications();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const columns: ApplicationStatus[] = ['Applied', 'Interview', 'Offer', 'Rejected'];

  // Client-side search and status filtering
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.notes && app.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (app.location && app.location.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        selectedStatusFilter === 'All' || app.status === selectedStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchQuery, selectedStatusFilter]);

  // Group applications by status column
  const groupedApps = useMemo(() => {
    const grouped: Record<ApplicationStatus, JobApplication[]> = {
      Applied: [],
      Interview: [],
      Offer: [],
      Rejected: [],
    };

    filteredApplications.forEach((app) => {
      if (grouped[app.status]) {
        grouped[app.status].push(app);
      }
    });

    return grouped;
  }, [filteredApplications]);

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a droppable column
    if (!destination) return;

    // Dropped in the same column at the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as ApplicationStatus;
    if (newStatus !== source.droppableId) {
      updateStatus(draggableId, newStatus);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalId) return;
    setIsDeleting(true);
    try {
      await deleteApplication(deleteModalId);
      setDeleteModalId(null);
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const appToDelete = applications.find((a) => a.id === deleteModalId);

  // Compute offer estimate if available
  const activeCount = stats.Applied + stats.Interview + stats.Offer;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & Controls Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Application Pipeline
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {filteredApplications.length} of {applications.length} Total
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage stages with drag-and-drop or status selector dropdowns.
          </p>
        </div>

        {/* Action button & Search controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative min-w-[220px]">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              id="board-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, role..."
              className="w-full pl-9 pr-8 py-2 bg-slate-100 dark:bg-slate-800 border-0 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter dropdown */}
          <div className="relative">
            <select
              id="board-status-filter"
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="py-2 pl-3.5 pr-8 bg-slate-100 dark:bg-slate-800 border-0 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-2xs"
            >
              <option value="All">All Stages</option>
              <option value="Applied">Applied ({stats.Applied})</option>
              <option value="Interview">Interview ({stats.Interview})</option>
              <option value="Offer">Offer ({stats.Offer})</option>
              <option value="Rejected">Rejected ({stats.Rejected})</option>
            </select>
          </div>

          {/* Add New Application Button */}
          <Link
            id="board-add-app-btn"
            to="/applications/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Application</span>
          </Link>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="w-80 h-[550px] bg-slate-100 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 animate-pulse shrink-0"
            />
          ))}
        </div>
      ) : applications.length === 0 ? (
        /* Empty State */
        <div className="p-10 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs space-y-4">
          <div className="w-36 h-28 mx-auto rounded-xl overflow-hidden shadow-xs border border-slate-200 dark:border-slate-800">
            <img
              src="/src/assets/images/empty_applications_1788110487958.jpg"
              alt="Empty Board"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              No applications in your board
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Add your first job application to populate your Kanban pipeline.
            </p>
          </div>
          <Link
            to="/applications/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Application</span>
          </Link>
        </div>
      ) : (
        /* Kanban Drag-and-Drop Area */
        <DragDropContext onDragEnd={handleDragEnd}>
          <div
            id="kanban-board-container"
            className="flex gap-4 overflow-x-auto pb-4 pt-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700"
          >
            {columns
              .filter(
                (col) =>
                    selectedStatusFilter === 'All' || selectedStatusFilter === col
              )
              .map((status) => (
                <KanbanColumn
                  key={status}
                  status={status}
                  applications={groupedApps[status]}
                  onStatusChange={updateStatus}
                  onDelete={(id) => setDeleteModalId(id)}
                />
              ))}
          </div>
        </DragDropContext>
      )}

      {/* Professional Live Telemetry Footer Bar */}
      <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-700 dark:text-slate-300 font-semibold">Live Firestore Sync Active</span>
          </div>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
          <div>
            Active Pipeline: <span className="font-bold text-slate-900 dark:text-white">{activeCount}</span> opportunities
          </div>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
          <div>
            Offers: <span className="font-bold text-emerald-600 dark:text-emerald-400">{stats.Offer}</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 font-medium">
          Drag cards horizontally across stages to transition
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteModalId}
        title="Delete Job Application"
        message={`Are you sure you want to delete the application for "${appToDelete?.role}" at "${appToDelete?.company}"? This action cannot be undone.`}
        confirmText="Delete Application"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalId(null)}
      />
    </div>
  );
};
