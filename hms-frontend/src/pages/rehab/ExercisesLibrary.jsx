import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Plus, Search, X } from 'lucide-react';
import api from '@/lib/api';
import { PHYSIO_SPECIALIZATIONS } from '@/physio-module/physioSeedData';

const EMPTY_EXERCISE = {
  title: '',
  category: PHYSIO_SPECIALIZATIONS[0],
  targetArea: '',
  dosage: '3 sets x 10 reps',
  image: '',
  stepsText: '',
  benefits: '',
  precautions: 'Stop if sharp pain occurs.',
};

export default function ExercisesLibrary() {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [exercise, setExercise] = useState(EMPTY_EXERCISE);
  const [error, setError] = useState('');
  const exercisesQuery = useQuery({
    queryKey: ['rehab-exercises', category, search.trim()],
    queryFn: async () => (await api.get('/api/rehab/exercises', {
      params: { category, search: search.trim() || undefined },
    })).data,
  });

  const createExercise = useMutation({
    mutationFn: async (payload) => (await api.post('/api/rehab/exercises', payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rehab-exercises'] });
      setExercise(EMPTY_EXERCISE);
      setShowAddModal(false);
      setError('');
    },
    onError: (requestError) => setError(requestError.response?.data?.message || 'Could not save this exercise.'),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    createExercise.mutate({
      title: exercise.title.trim(),
      category: exercise.category,
      targetArea: exercise.targetArea.trim(),
      dosage: exercise.dosage.trim(),
      image: exercise.image.trim(),
      steps: exercise.stepsText.split('\n').map((step) => step.trim()).filter(Boolean),
      benefits: exercise.benefits.trim(),
      precautions: exercise.precautions.trim(),
    });
  };

  const exercises = exercisesQuery.data || [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Physiotherapy Exercise & Rehab Hub</h1>
          <p className="text-sm text-muted-foreground">Hospital exercise library with persisted therapy instructions.</p>
        </div>
        <button
          type="button"
          onClick={() => { setShowAddModal(true); setError(''); }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Add Exercise
        </button>
      </header>

      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search exercise, body part, benefit..." className="w-full rounded-xl border border-input bg-background py-2 pl-10 pr-4 text-sm" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['All', ...PHYSIO_SPECIALIZATIONS].map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${category === item ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground'}`}>
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {exercisesQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load the exercise library.</p>}
      {exercisesQuery.isLoading && <p className="text-sm text-muted-foreground">Loading exercises…</p>}
      {!exercisesQuery.isLoading && !exercisesQuery.isError && exercises.length === 0 && (
        <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">No exercises match your search. Add one to start this hospital's library.</p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {exercises.map((item) => (
          <article key={item._id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
            {item.image && <img src={item.image} alt="" className="h-44 w-full object-cover" loading="lazy" />}
            <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">{item.category}</span>
                  {item.dosage && <span className="text-xs font-semibold text-muted-foreground">{item.dosage}</span>}
                </div>
                <div>
                  <h2 className="text-lg font-bold">{item.title}</h2>
                  {item.targetArea && <p className="text-xs text-muted-foreground">Target: <strong>{item.targetArea}</strong></p>}
                </div>
                {item.steps?.length > 0 && (
                  <div>
                    <h3 className="mb-1 text-xs font-bold uppercase text-muted-foreground">How to perform</h3>
                    <ol className="list-inside list-decimal space-y-1 text-xs text-foreground/80">
                      {item.steps.map((step, index) => <li key={`${item._id}-${index}`}>{step}</li>)}
                    </ol>
                  </div>
                )}
                {item.benefits && (
                  <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div><strong>Therapy benefits:</strong> {item.benefits}</div>
                  </div>
                )}
              </div>
              {item.precautions && <p className="flex items-center gap-1.5 border-t border-border pt-3 text-[11px] text-amber-700 dark:text-amber-300"><AlertTriangle className="h-3.5 w-3.5 shrink-0" />{item.precautions}</p>}
            </div>
          </article>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSubmit} className="max-h-[90vh] w-full max-w-lg space-y-3.5 overflow-y-auto rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Add Physiotherapy Exercise</h2>
              <button type="button" onClick={() => setShowAddModal(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <input required maxLength={120} value={exercise.title} onChange={(event) => setExercise({ ...exercise, title: event.target.value })} placeholder="Exercise title" className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
            <select value={exercise.category} onChange={(event) => setExercise({ ...exercise, category: event.target.value })} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
              {PHYSIO_SPECIALIZATIONS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input maxLength={120} value={exercise.targetArea} onChange={(event) => setExercise({ ...exercise, targetArea: event.target.value })} placeholder="Target body part" className="min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-sm" />
              <input maxLength={120} value={exercise.dosage} onChange={(event) => setExercise({ ...exercise, dosage: event.target.value })} placeholder="Sets / reps / hold" className="min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <input type="url" maxLength={1000} value={exercise.image} onChange={(event) => setExercise({ ...exercise, image: event.target.value })} placeholder="Image URL (optional)" className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
            <textarea maxLength={2500} rows={3} value={exercise.stepsText} onChange={(event) => setExercise({ ...exercise, stepsText: event.target.value })} placeholder="How to perform (one step per line)" className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
            <textarea maxLength={1000} rows={2} value={exercise.benefits} onChange={(event) => setExercise({ ...exercise, benefits: event.target.value })} placeholder="Therapy benefits" className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
            <textarea maxLength={1000} rows={2} value={exercise.precautions} onChange={(event) => setExercise({ ...exercise, precautions: event.target.value })} placeholder="Precautions" className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
            <button type="submit" disabled={createExercise.isPending} className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {createExercise.isPending ? 'Saving…' : 'Save Exercise'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
