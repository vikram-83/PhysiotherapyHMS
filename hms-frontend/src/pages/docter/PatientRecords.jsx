import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Dumbbell, Search, User } from 'lucide-react';
import api from '@/lib/api';

export default function PatientRecords() {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');

  const patientsQuery = useQuery({
    queryKey: ['physio-patient-records', query],
    queryFn: async () => (await api.get('/api/patients', { params: { search: query, limit: 50 } })).data,
  });
  const patients = patientsQuery.data?.patients || [];
  const activeId = patients.some((patient) => patient._id === selectedId) ? selectedId : patients[0]?._id;

  const historyQuery = useQuery({
    queryKey: ['patient-emr', activeId],
    queryFn: async () => (await api.get(`/api/consultations/patient/${activeId}`)).data,
    enabled: Boolean(activeId),
  });
  const records = historyQuery.data || [];
  const latest = records[0];
  const selectedPatient = patients.find((patient) => patient._id === activeId);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Physiotherapy Patient Records</h1>
          <p className="mt-1 text-sm text-muted-foreground">Search patient records and view their saved clinical assessments.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, MRN, or phone…" className="w-full rounded-xl border border-input bg-card py-2 pl-10 pr-4 text-sm" />
        </div>
      </header>

      {patientsQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load patient records.</p>}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          {patients.map((patient) => (
            <button key={patient._id} type="button" onClick={() => setSelectedId(patient._id)} className={`w-full rounded-2xl border p-4 text-left transition ${activeId === patient._id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/40'}`}>
              <span className="flex items-center gap-2 font-semibold text-foreground">
                <User className="h-4 w-4 text-primary" />
                {patient.name}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">{patient.mrn} · {patient.phone || 'No phone'}</span>
            </button>
          ))}
          {!patientsQuery.isLoading && !patients.length && !patientsQuery.isError && (
            <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">No matching patients found.</p>
          )}
        </div>

        <section className="space-y-5 lg:col-span-8">
          {selectedPatient && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-xl font-bold">{selectedPatient.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                MRN: {selectedPatient.mrn} · {selectedPatient.gender || 'Gender not recorded'} · {selectedPatient.phone || 'No phone'}
              </p>
              <p className="mt-3 text-sm"><strong>Conditions:</strong> {(selectedPatient.chronicConditions || []).join(', ') || 'None recorded'}</p>
            </div>
          )}

          {historyQuery.isLoading && <p className="text-sm text-muted-foreground">Loading clinical history…</p>}
          {historyQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load this patient's clinical history.</p>}
          {latest && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Latest assessment</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <Activity className="h-3.5 w-3.5" />
                  Pain {latest.rehabPlan?.painScore ?? '—'}/10
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {new Date(latest.createdAt).toLocaleDateString()} · {latest.doctorId?.name || 'Physiotherapist'}
              </p>
              <p className="mt-4 text-sm"><strong>Diagnosis:</strong> {latest.diagnosis || 'Not recorded'}</p>
              {latest.rehabPlan?.milestone && <p className="mt-2 text-sm"><strong>Milestone:</strong> {latest.rehabPlan.milestone}</p>}
              {!!latest.rehabPlan?.exercises?.length && (
                <div className="mt-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold"><Dumbbell className="h-4 w-4 text-primary" />Assigned exercises</h3>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                    {latest.rehabPlan.exercises.map((exercise, index) => <li key={`${exercise.title}-${index}`}>{exercise.title}{exercise.dosage ? ` · ${exercise.dosage}` : ''}</li>)}
                  </ul>
                </div>
              )}
              {latest.notes && <p className="mt-4 whitespace-pre-wrap text-sm">{latest.notes}</p>}
            </div>
          )}

          {records.slice(1).map((record) => (
            <article key={record._id} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-semibold text-primary">{new Date(record.createdAt).toLocaleDateString()}</p>
              <p className="mt-1 text-sm font-semibold">{record.diagnosis || 'Clinical assessment'}</p>
              {record.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{record.notes}</p>}
            </article>
          ))}
          {!historyQuery.isLoading && activeId && !records.length && (
            <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">No clinical assessments recorded yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
