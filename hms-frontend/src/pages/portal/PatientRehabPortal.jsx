import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Activity, CalendarPlus, CircleCheck, Dumbbell, FileText } from 'lucide-react';
import api from '@/lib/api';

function usePortalData() {
  const consultations = useQuery({
    queryKey: ['patient-emr-mine'],
    queryFn: async () => (await api.get('/api/consultations/mine')).data,
  });
  const appointments = useQuery({
    queryKey: ['patient-appointments-mine'],
    queryFn: async () => (await api.get('/api/appointments/mine')).data,
  });
  const bills = useQuery({
    queryKey: ['patient-bills-mine'],
    queryFn: async () => (await api.get('/api/billing/mine')).data,
  });

  return { consultations, appointments, bills };
}

export default function PatientRehabPortal() {
  const { consultations, appointments, bills } = usePortalData();
  const visits = consultations.data || [];
  const latestVisit = visits[0];
  const prescribedExercises = visits.flatMap((visit) =>
    (visit.rehabPlan?.exercises || []).map((exercise) => ({
      ...exercise,
      visitId: visit._id,
      visitDate: visit.createdAt,
    }))
  );
  const isLoading = consultations.isLoading || appointments.isLoading || bills.isLoading;
  const isError = consultations.isError || appointments.isError || bills.isError;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Rehab & Recovery</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your appointments, therapist-prescribed exercises, clinical progress, and invoices.
          </p>
        </div>
        <Link
          to="/portal/book-appointment"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <CalendarPlus className="h-4 w-4" />
          Book appointment
        </Link>
      </header>

      {isError && (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Could not load your rehab information. Please refresh and try again.
        </div>
      )}
      {isLoading && <p className="text-sm text-muted-foreground">Loading your records…</p>}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Activity className="h-5 w-5 text-primary" />
            Latest clinical progress
          </h2>
          {latestVisit ? (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                {new Date(latestVisit.createdAt).toLocaleDateString()} · {latestVisit.doctorId?.name || 'Physiotherapist'}
              </p>
              <p className="text-sm"><strong>Diagnosis:</strong> {latestVisit.diagnosis || 'Not recorded'}</p>
              {latestVisit.rehabPlan?.painScore !== undefined && (
                <p className="text-sm"><strong>Pain score:</strong> {latestVisit.rehabPlan.painScore}/10</p>
              )}
              {latestVisit.rehabPlan?.milestone && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">
                  <strong>Rehab milestone:</strong> {latestVisit.rehabPlan.milestone}
                </div>
              )}
              <Link to="/portal/history" className="text-sm font-semibold text-primary hover:underline">
                View medical history
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Your clinician's assessment will appear here after your first visit.</p>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Dumbbell className="h-5 w-5 text-primary" />
            Prescribed home exercises
          </h2>
          {prescribedExercises.length ? (
            <ul className="space-y-3">
              {prescribedExercises.map((exercise, index) => (
                <li key={`${exercise.visitId}-${exercise.title}-${index}`} className="rounded-xl border border-border p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <CircleCheck className="h-4 w-4 text-primary" />
                    {exercise.title}
                  </p>
                  {exercise.dosage && <p className="mt-1 text-xs text-muted-foreground">{exercise.dosage}</p>}
                  {exercise.precautions && <p className="mt-1 text-xs text-warning">{exercise.precautions}</p>}
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Prescribed {new Date(exercise.visitDate).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Your physiotherapist's exercise plan will appear here.</p>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarPlus className="h-5 w-5 text-primary" />
            Appointments
          </h2>
          {(appointments.data || []).slice(0, 5).map((appointment) => (
            <div key={appointment._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 last:border-0">
              <div>
                <p className="text-sm font-semibold">{appointment.doctorId?.name || 'Physiotherapist'}</p>
                <p className="text-xs text-muted-foreground">{appointment.date} {appointment.time || ''}</p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs capitalize">{appointment.status.replace('_', ' ')}</span>
            </div>
          ))}
          {!isLoading && !(appointments.data || []).length && (
            <p className="text-sm text-muted-foreground">You have no appointments yet.</p>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FileText className="h-5 w-5 text-primary" />
            Session invoices
          </h2>
          {(bills.data || []).slice(0, 5).map((bill) => (
            <div key={bill._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 last:border-0">
              <div>
                <p className="text-sm font-semibold">Invoice {String(bill._id).slice(-8).toUpperCase()}</p>
                <p className="text-xs text-muted-foreground">{new Date(bill.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">Rs. {Number(bill.totalAmount || 0).toLocaleString()}</p>
                <p className="text-xs capitalize text-muted-foreground">{bill.paymentStatus}</p>
              </div>
            </div>
          ))}
          {!isLoading && !(bills.data || []).length && (
            <p className="text-sm text-muted-foreground">No invoices are available.</p>
          )}
        </section>
      </div>
    </div>
  );
}
