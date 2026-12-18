import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

const fieldClass =
  'w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground';

export default function ClinicalAssessment() {
  const queryClient = useQueryClient();
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [painScore, setPainScore] = useState(5);
  const [milestone, setMilestone] = useState('');
  const [notes, setNotes] = useState('');
  const [exerciseId, setExerciseId] = useState('');

  const patientsQuery = useQuery({
    queryKey: ['hospital-patients', '', 1],
    queryFn: async () => (await api.get('/api/patients', { params: { limit: 100 } })).data,
  });
  const exercisesQuery = useQuery({
    queryKey: ['rehab-exercises'],
    queryFn: async () => (await api.get('/api/rehab/exercises')).data,
  });
  const patients = patientsQuery.data?.patients || [];
  const exercises = exercisesQuery.data || [];

  const saveAssessment = useMutation({
    mutationFn: async (payload) => (await api.post('/api/consultations', payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-emr'] });
      queryClient.invalidateQueries({ queryKey: ['hospital-patients'] });
      toast.success('Clinical assessment and rehab plan saved.');
      setDiagnosis('');
      setMilestone('');
      setNotes('');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Could not save this assessment.'),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const exercise = exercises.find((item) => item._id === exerciseId);
    saveAssessment.mutate({
      patientId,
      diagnosis: diagnosis.trim(),
      notes: notes.trim(),
      rehabPlan: {
        painScore: Number(painScore),
        milestone: milestone.trim(),
        exercises: exercise
          ? [{ exerciseId: exercise._id, title: exercise.title, dosage: exercise.dosage, precautions: exercise.precautions }]
          : [],
      },
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex items-center gap-3 border-b border-border pb-4">
        <ClipboardCheck className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-foreground">Clinical Assessment & Rehab Plan</h1>
          <p className="mt-1 text-sm text-muted-foreground">Save the assessment to this hospital's patient record.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        {patientsQuery.isError || exercisesQuery.isError ? (
          <p role="alert" className="text-sm text-destructive">Could not load patients or exercises. Refresh and try again.</p>
        ) : null}
        <div>
          <label htmlFor="assessment-patient" className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
            Select patient *
          </label>
          <select
            id="assessment-patient"
            required
            value={patientId}
            onChange={(event) => setPatientId(event.target.value)}
            className={fieldClass}
            disabled={patientsQuery.isLoading || saveAssessment.isPending}
          >
            <option value="">Choose a patient</option>
            {patients.map((patient) => (
              <option key={patient._id} value={patient._id}>{patient.name} · {patient.mrn}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="assessment-diagnosis" className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
            Diagnosis / physiotherapy condition
          </label>
          <input id="assessment-diagnosis" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} className={fieldClass} maxLength={1000} />
        </div>

        <div>
          <label htmlFor="assessment-pain" className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
            Pain score: {painScore}/10
          </label>
          <input id="assessment-pain" type="range" min="0" max="10" value={painScore} onChange={(event) => setPainScore(event.target.value)} className="w-full accent-primary" />
        </div>

        <div>
          <label htmlFor="assessment-exercise" className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
            Prescribe exercise
          </label>
          <select id="assessment-exercise" value={exerciseId} onChange={(event) => setExerciseId(event.target.value)} className={fieldClass} disabled={exercisesQuery.isLoading}>
            <option value="">No exercise prescription</option>
            {exercises.map((exercise) => (
              <option key={exercise._id} value={exercise._id}>{exercise.title}{exercise.dosage ? ` · ${exercise.dosage}` : ''}</option>
            ))}
          </select>
          {!exercisesQuery.isLoading && !exercises.length && (
            <p className="mt-1 text-xs text-muted-foreground">Add an exercise in the Exercise Library before prescribing one.</p>
          )}
        </div>

        <div>
          <label htmlFor="assessment-milestone" className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
            Rehab milestone
          </label>
          <input id="assessment-milestone" value={milestone} onChange={(event) => setMilestone(event.target.value)} className={fieldClass} maxLength={500} />
        </div>

        <div>
          <label htmlFor="assessment-notes" className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
            Clinical notes
          </label>
          <textarea id="assessment-notes" rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} className={fieldClass} maxLength={5000} />
        </div>

        <button type="submit" disabled={!patientId || saveAssessment.isPending || patientsQuery.isError} className="flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">
          {saveAssessment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save assessment
        </button>
      </form>
    </div>
  );
}
