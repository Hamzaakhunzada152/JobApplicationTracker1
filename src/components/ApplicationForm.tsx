import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { JobApplication, ApplicationStatus } from '../types';
import { Building2, Briefcase, Calendar, FileText, DollarSign, MapPin, Link as LinkIcon, Bell, ArrowLeft } from 'lucide-react';

interface ApplicationFormProps {
  initialData?: Partial<JobApplication>;
  isEditing?: boolean;
  onSubmit: (formData: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  isLoading?: boolean;
}

export const ApplicationForm: React.FC<ApplicationFormProps> = ({
  initialData,
  isEditing = false,
  onSubmit,
  isLoading = false,
}) => {
  const navigate = useNavigate();

  const [company, setCompany] = useState(initialData?.company || '');
  const [role, setRole] = useState(initialData?.role || '');
  const [status, setStatus] = useState<ApplicationStatus>(initialData?.status || 'Applied');
  const [dateApplied, setDateApplied] = useState(
    initialData?.dateApplied || new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [location, setLocation] = useState(initialData?.location || '');
  const [salary, setSalary] = useState(initialData?.salary || '');
  const [jobUrl, setJobUrl] = useState(initialData?.jobUrl || '');
  const [followUpDate, setFollowUpDate] = useState(initialData?.followUpDate || '');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      if (initialData.company) setCompany(initialData.company);
      if (initialData.role) setRole(initialData.role);
      if (initialData.status) setStatus(initialData.status);
      if (initialData.dateApplied) setDateApplied(initialData.dateApplied);
      if (initialData.notes !== undefined) setNotes(initialData.notes);
      if (initialData.location !== undefined) setLocation(initialData.location);
      if (initialData.salary !== undefined) setSalary(initialData.salary);
      if (initialData.jobUrl !== undefined) setJobUrl(initialData.jobUrl);
      if (initialData.followUpDate !== undefined) setFollowUpDate(initialData.followUpDate);
    }
  }, [initialData]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!company.trim()) newErrors.company = 'Company name is required';
    if (!role.trim()) newErrors.role = 'Job role / position is required';
    if (!dateApplied) newErrors.dateApplied = 'Application date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      company: company.trim(),
      role: role.trim(),
      status,
      dateApplied,
      notes: notes.trim(),
      location: location.trim(),
      salary: salary.trim(),
      jobUrl: jobUrl.trim(),
      followUpDate: followUpDate || '',
    });
  };

  const statuses: ApplicationStatus[] = ['Applied', 'Interview', 'Offer', 'Rejected'];

  return (
    <form id="application-form" onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info Section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Primary Application Details
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">* Required fields</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Company Name */}
          <div>
            <label
              htmlFor="app-company"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Company Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Building2 className="w-4 h-4" />
              </div>
              <input
                id="app-company"
                type="text"
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  if (errors.company) setErrors((prev) => ({ ...prev, company: '' }));
                }}
                placeholder="e.g. Stripe, Linear, Airbnb"
                className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.company ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
            {errors.company && <p className="mt-1 text-xs text-rose-500">{errors.company}</p>}
          </div>

          {/* Role / Job Title */}
          <div>
            <label
              htmlFor="app-role"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Job Role / Title *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Briefcase className="w-4 h-4" />
              </div>
              <input
                id="app-role"
                type="text"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  if (errors.role) setErrors((prev) => ({ ...prev, role: '' }));
                }}
                placeholder="e.g. Senior Frontend Engineer"
                className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.role ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
            {errors.role && <p className="mt-1 text-xs text-rose-500">{errors.role}</p>}
          </div>
        </div>

        {/* Status Selection Buttons */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
            Application Pipeline Stage
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {statuses.map((st) => {
              const isSelected = status === st;
              return (
                <button
                  key={st}
                  id={`status-select-${st.toLowerCase()}`}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    isSelected
                      ? st === 'Applied'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20'
                        : st === 'Interview'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20'
                        : st === 'Offer'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/20'
                        : 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Date Applied */}
          <div>
            <label
              htmlFor="app-date-applied"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Date Applied *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-4 h-4" />
              </div>
              <input
                id="app-date-applied"
                type="date"
                value={dateApplied}
                onChange={(e) => {
                  setDateApplied(e.target.value);
                  if (errors.dateApplied) setErrors((prev) => ({ ...prev, dateApplied: '' }));
                }}
                className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.dateApplied ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
            {errors.dateApplied && <p className="mt-1 text-xs text-rose-500">{errors.dateApplied}</p>}
          </div>

          {/* Follow-up Reminder Date */}
          <div>
            <label
              htmlFor="app-follow-up"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Follow-up Reminder Date (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Bell className="w-4 h-4" />
              </div>
              <input
                id="app-follow-up"
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Additional Details Section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Additional Information & Notes
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Location */}
          <div>
            <label
              htmlFor="app-location"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Location / Remote
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <MapPin className="w-4 h-4" />
              </div>
              <input
                id="app-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Remote / San Francisco, CA"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Salary Expectation */}
          <div>
            <label
              htmlFor="app-salary"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Salary / Compensation
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <DollarSign className="w-4 h-4" />
              </div>
              <input
                id="app-salary"
                type="text"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. $140,000 - $160,000"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Job Posting URL */}
          <div>
            <label
              htmlFor="app-url"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
            >
              Job Posting Link
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <LinkIcon className="w-4 h-4" />
              </div>
              <input
                id="app-url"
                type="url"
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="https://..."
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label
            htmlFor="app-notes"
            className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5"
          >
            Notes, Preparation & Interview Details
          </label>
          <div className="relative">
            <div className="absolute top-3 left-3.5 flex items-start pointer-events-none text-slate-400">
              <FileText className="w-4 h-4" />
            </div>
            <textarea
              id="app-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add recruiter contact, tech stack discussed, referral details, or preparation notes..."
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          id="cancel-form-btn"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 rounded-full transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Cancel</span>
        </button>

        <button
          type="submit"
          id="submit-form-btn"
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-full shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <span>{isEditing ? 'Save Changes' : 'Create Application'}</span>
          )}
        </button>
      </div>
    </form>
  );
};
