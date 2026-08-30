import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApplications } from '../context/ApplicationsContext';
import { ApplicationForm } from '../components/ApplicationForm';
import { JobApplication } from '../types';
import { Edit, ArrowLeft } from 'lucide-react';

export const EditApplicationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { applications, loading, updateApplication } = useApplications();
  const [isLoading, setIsLoading] = useState(false);

  const application = useMemo(() => {
    return applications.find((app) => app.id === id);
  }, [applications, id]);

  const handleSubmit = async (formData: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!id) return;
    setIsLoading(true);
    try {
      await updateApplication(id, formData);
      navigate(`/applications/${id}`);
    } catch (err) {
      console.error('Update error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Application not found</h2>
        <Link
          to="/applications"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Edit className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>Edit Application</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Updating details for {application.role} at {application.company}
          </p>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <ApplicationForm
        initialData={application}
        isEditing={true}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </div>
  );
};
