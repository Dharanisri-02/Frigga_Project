import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createApplication,
  fetchApplicationById,
  updateApplication,
} from '../services/applicationService';
import { ApplicationForm } from '../components/ApplicationForm';
import { Spinner } from '../components/Spinner';
import { getApiErrorMessage } from '../utils/constants';

export function ApplicationFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [initialData, setInitialData] = useState(null);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;

    async function loadRecord() {
      setIsLoading(true);
      setLoadError('');
      try {
        const res = await fetchApplicationById(id);
        if (active) setInitialData(res.data);
      } catch (err) {
        if (active) setLoadError(getApiErrorMessage(err, 'Application not found.'));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadRecord();
    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setServerErrors([]);
    try {
      if (isEditMode) {
        await updateApplication(id, values);
        toast.success('Application updated successfully');
        navigate(`/applications/${id}`, { replace: true });
      } else {
        const res = await createApplication(values);
        toast.success('Application added to your tracker');
        navigate(`/applications/${res.data._id}`, { replace: true });
      }
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (Array.isArray(apiErrors)) setServerErrors(apiErrors);
      toast.error(getApiErrorMessage(err, 'Could not save application.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <Spinner size="lg" label="Loading application details..." />;
  }

  if (loadError) {
    return (
      <div className="glass-card rounded-3xl p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Unable to edit application</h2>
        <p className="mt-1 text-sm text-rose-600">{loadError}</p>
        <Link
          to="/applications"
          className="glass-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={isEditMode ? `/applications/${id}` : '/applications'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {isEditMode ? 'Back to details' : 'Back to applications'}
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          {isEditMode ? 'Edit Application' : 'Add New Application'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEditMode
            ? `Update details, status, or interview notes for ${initialData?.company}.`
            : 'Record a job or internship application to track its progress.'}
        </p>
      </div>

      <ApplicationForm
        defaultValues={initialData}
        onSubmit={handleSubmit}
        onCancel={() => navigate(isEditMode ? `/applications/${id}` : '/applications')}
        submitLabel={isEditMode ? 'Save Changes' : 'Add Application'}
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
      />
    </div>
  );
}
