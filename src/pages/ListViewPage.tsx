import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApplications } from '../context/ApplicationsContext';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { ApplicationStatus, JobApplication } from '../types';
import {
  Search,
  PlusCircle,
  Download,
  Edit,
  Trash2,
  ExternalLink,
  Building2,
  Calendar,
  MapPin,
  DollarSign,
  ArrowUpDown,
  X,
  ListFilter,
  Bell,
} from 'lucide-react';

export const ListViewPage: React.FC = () => {
  const { applications, loading, deleteApplication, updateStatus } = useApplications();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<'dateApplied' | 'company' | 'role' | 'status'>('dateApplied');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Search & Filter
  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.notes && app.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (app.location && app.location.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchQuery, statusFilter]);

  // Sorting
  const sortedApps = useMemo(() => {
    return [...filteredApps].sort((a, b) => {
      let fieldA = a[sortField] || '';
      let fieldB = b[sortField] || '';

      if (typeof fieldA === 'string') fieldA = fieldA.toLowerCase();
      if (typeof fieldB === 'string') fieldB = fieldB.toLowerCase();

      if (fieldA < fieldB) return sortDirection === 'asc' ? -1 : 1;
      if (fieldA > fieldB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredApps, sortField, sortDirection]);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // CSV Export implementation
  const exportToCSV = () => {
    if (applications.length === 0) return;

    const headers = ['Company', 'Role', 'Status', 'Date Applied', 'Follow-up Date', 'Location', 'Salary', 'Job URL', 'Notes'];
    const rows = applications.map((app) => [
      `"${(app.company || '').replace(/"/g, '""')}"`,
      `"${(app.role || '').replace(/"/g, '""')}"`,
      `"${app.status}"`,
      `"${app.dateApplied}"`,
      `"${app.followUpDate || ''}"`,
      `"${(app.location || '').replace(/"/g, '""')}"`,
      `"${(app.salary || '').replace(/"/g, '""')}"`,
      `"${(app.jobUrl || '').replace(/"/g, '""')}"`,
      `"${(app.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `job_applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Application Records
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {filteredApps.length} Entries
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Searchable data log with sorting, inline filtering, and CSV export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* CSV Export */}
          <button
            id="export-csv-btn"
            onClick={exportToCSV}
            disabled={applications.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-full shadow-2xs transition-colors disabled:opacity-50"
            title="Download full application list as CSV"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>

          {/* Add New Application */}
          <Link
            id="list-add-app-btn"
            to="/applications/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Application</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="list-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by company, role, location, or notes..."
            className="w-full pl-10 pr-9 py-2 bg-slate-100 dark:bg-slate-800 border-0 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        {/* Status filter */}
        <div className="sm:w-48">
          <select
            id="list-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-4 bg-slate-100 dark:bg-slate-800 border-0 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Stages</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4 animate-pulse">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded-lg" />
            ))}
          </div>
        ) : sortedApps.length === 0 ? (
          <div className="py-12 px-4 text-center">
            {applications.length === 0 ? (
              <div className="w-36 h-28 mx-auto mb-4 rounded-xl overflow-hidden shadow-xs border border-slate-200 dark:border-slate-800">
                <img
                  src="/src/assets/images/empty_applications_1788110487958.jpg"
                  alt="Empty Workspace"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            )}
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {applications.length === 0 ? 'No applications logged yet' : 'No matching applications found'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {applications.length === 0
                ? 'Create your first job entry to start tracking your applications, interview notes, and follow-ups.'
                : 'Try adjusting your search query or status filter.'}
            </p>
            {applications.length === 0 && (
              <Link
                to="/applications/new"
                className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 text-white text-xs font-semibold rounded-full hover:bg-blue-700 shadow-md shadow-blue-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Application</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 select-none"
                    onClick={() => toggleSort('company')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Company</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 select-none"
                    onClick={() => toggleSort('role')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Role</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 select-none"
                    onClick={() => toggleSort('status')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Status</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 select-none"
                    onClick={() => toggleSort('dateApplied')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Date Applied</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Location & Salary</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {sortedApps.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors group"
                  >
                    {/* Company */}
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/applications/${app.id}`}
                        className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 block"
                      >
                        {app.company}
                      </Link>
                    </td>

                    {/* Role */}
                    <td className="py-3.5 px-4 font-semibold text-blue-600 dark:text-blue-400">
                      <Link
                        to={`/applications/${app.id}`}
                        className="hover:underline"
                      >
                        {app.role}
                      </Link>
                      {app.followUpDate && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5 uppercase tracking-tight">
                          <Bell className="w-3 h-3" />
                          <span>Follow up: {app.followUpDate}</span>
                        </span>
                      )}
                    </td>

                    {/* Status with badge */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={app.status} size="sm" />
                      </div>
                    </td>

                    {/* Date Applied */}
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{app.dateApplied}</span>
                      </span>
                    </td>

                    {/* Details */}
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                      {app.location && (
                        <div className="flex items-center gap-1 truncate max-w-[150px]">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{app.location}</span>
                        </div>
                      )}
                      {app.salary && (
                        <div className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                          <DollarSign className="w-3 h-3 shrink-0" />
                          <span>{app.salary}</span>
                        </div>
                      )}
                      {!app.location && !app.salary && (
                        <span className="text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/applications/${app.id}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/applications/${app.id}/edit`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteModalId(app.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteModalId}
        title="Delete Job Application"
        message={`Are you sure you want to delete the application for "${appToDelete?.role}" at "${appToDelete?.company}"?`}
        confirmText="Delete"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalId(null)}
      />
    </div>
  );
};
