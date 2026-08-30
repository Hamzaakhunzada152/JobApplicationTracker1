import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { JobApplication, ApplicationStatus, StatusCounts } from '../types';

interface ApplicationsContextType {
  applications: JobApplication[];
  loading: boolean;
  error: string | null;
  addApplication: (appData: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateApplication: (id: string, updates: Partial<JobApplication>) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  updateStatus: (id: string, newStatus: ApplicationStatus) => Promise<void>;
  stats: StatusCounts;
  followUpsDue: JobApplication[];
}

const ApplicationsContext = createContext<ApplicationsContextType | undefined>(undefined);

export const ApplicationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { success, error: toastError } = useToast();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setApplications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const userAppsRef = collection(db, 'users', currentUser.uid, 'applications');
    const q = query(userAppsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const apps: JobApplication[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            company: data.company || 'Unknown Company',
            role: data.role || 'Unknown Role',
            status: (data.status as ApplicationStatus) || 'Applied',
            dateApplied: data.dateApplied || new Date().toISOString().split('T')[0],
            notes: data.notes || '',
            location: data.location || '',
            salary: data.salary || '',
            jobUrl: data.jobUrl || '',
            followUpDate: data.followUpDate || '',
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setApplications(apps);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Firestore onSnapshot error:', err);
        // Fallback without ordering in case index is creating
        const fallbackSub = onSnapshot(
          userAppsRef,
          (snapshot) => {
            const apps: JobApplication[] = snapshot.docs.map((docSnap) => {
              const data = docSnap.data();
              return {
                id: docSnap.id,
                company: data.company || 'Unknown Company',
                role: data.role || 'Unknown Role',
                status: (data.status as ApplicationStatus) || 'Applied',
                dateApplied: data.dateApplied || new Date().toISOString().split('T')[0],
                notes: data.notes || '',
                location: data.location || '',
                salary: data.salary || '',
                jobUrl: data.jobUrl || '',
                followUpDate: data.followUpDate || '',
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
              };
            });
            setApplications(apps);
            setLoading(false);
            setError(null);
          },
          (fallbackErr) => {
            console.error('Fallback fetch error:', fallbackErr);
            setError('Failed to sync applications. Please check your connection.');
            setLoading(false);
          }
        );
        return () => fallbackSub();
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const addApplication = useCallback(
    async (appData: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (!currentUser) throw new Error('You must be logged in to add an application');

      try {
        const userAppsRef = collection(db, 'users', currentUser.uid, 'applications');
        const docRef = await addDoc(userAppsRef, {
          company: appData.company.trim(),
          role: appData.role.trim(),
          status: appData.status || 'Applied',
          dateApplied: appData.dateApplied || new Date().toISOString().split('T')[0],
          notes: appData.notes ? appData.notes.trim() : '',
          location: appData.location?.trim() || '',
          salary: appData.salary?.trim() || '',
          jobUrl: appData.jobUrl?.trim() || '',
          followUpDate: appData.followUpDate || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        success(`Added "${appData.role}" at ${appData.company}`);
        return docRef.id;
      } catch (err: any) {
        console.error('Error adding application:', err);
        toastError(err.message || 'Failed to add application');
        throw err;
      }
    },
    [currentUser, success, toastError]
  );

  const updateApplication = useCallback(
    async (id: string, updates: Partial<JobApplication>) => {
      if (!currentUser) throw new Error('You must be logged in to update an application');

      // Optimistic update
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, ...updates, updatedAt: new Date() } : app))
      );

      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', id);
        const cleanUpdates: Record<string, any> = { ...updates, updatedAt: serverTimestamp() };
        delete cleanUpdates.id;
        delete cleanUpdates.createdAt;

        await updateDoc(appDocRef, cleanUpdates);
        success('Application updated successfully');
      } catch (err: any) {
        console.error('Error updating application:', err);
        toastError(err.message || 'Failed to update application');
        throw err;
      }
    },
    [currentUser, success, toastError]
  );

  const updateStatus = useCallback(
    async (id: string, newStatus: ApplicationStatus) => {
      if (!currentUser) throw new Error('You must be logged in');

      // Immediate optimistic update
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
      );

      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', id);
        await updateDoc(appDocRef, {
          status: newStatus,
          updatedAt: serverTimestamp(),
        });
        success(`Moved to ${newStatus}`);
      } catch (err: any) {
        console.error('Error updating status:', err);
        toastError('Failed to move application status');
      }
    },
    [currentUser, success, toastError]
  );

  const deleteApplication = useCallback(
    async (id: string) => {
      if (!currentUser) throw new Error('You must be logged in to delete');

      const target = applications.find((a) => a.id === id);

      // Optimistic removal
      setApplications((prev) => prev.filter((app) => app.id !== id));

      try {
        const appDocRef = doc(db, 'users', currentUser.uid, 'applications', id);
        await deleteDoc(appDocRef);
        success(`Deleted application for ${target ? target.company : 'job'}`);
      } catch (err: any) {
        console.error('Error deleting application:', err);
        toastError(err.message || 'Failed to delete application');
        throw err;
      }
    },
    [currentUser, applications, success, toastError]
  );

  const stats = useMemo<StatusCounts>(() => {
    const counts = {
      Applied: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
      Total: applications.length,
    };

    applications.forEach((app) => {
      if (counts[app.status] !== undefined) {
        counts[app.status]++;
      }
    });

    return counts;
  }, [applications]);

  const followUpsDue = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return applications.filter((app) => {
      if (!app.followUpDate || app.status === 'Offer' || app.status === 'Rejected') return false;
      return app.followUpDate <= today;
    });
  }, [applications]);

  const value = {
    applications,
    loading,
    error,
    addApplication,
    updateApplication,
    deleteApplication,
    updateStatus,
    stats,
    followUpsDue,
  };

  return <ApplicationsContext.Provider value={value}>{children}</ApplicationsContext.Provider>;
};

export const useApplications = () => {
  const context = useContext(ApplicationsContext);
  if (!context) {
    throw new Error('useApplications must be used within an ApplicationsProvider');
  }
  return context;
};
