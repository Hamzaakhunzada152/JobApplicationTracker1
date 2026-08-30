import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApplications } from '../context/ApplicationsContext';
import { ApplicationForm } from '../components/ApplicationForm';
import { JobApplication } from '../types';
import { PlusCircle } from 'lucide-react';

export const AddApplicationPage: React.FC = () => {
  const { addApplication } = useApplications();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (formData: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsLoading(true);
    try {
      const newId = await addApplication(formData);
      navigate(`/applications/${newId}`);
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <span>Add Job Application</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Record a newly submitted application to track its progress across your pipeline.
        </p>
      </div>

      <ApplicationForm isEditing={false} onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
};
