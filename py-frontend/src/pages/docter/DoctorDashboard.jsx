import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Activity, CalendarCheck, CheckCircle2, ClipboardList, Clock, UserRound } from 'lucide-react';
import api from '@/lib/api';
import { localDateStr } from '@/lib/utils';

const today = localDateStr();

export default function DoctorDashboard() {
  const queueQuery = useQuery({
    queryKey: ['doctor-physio-dashboard', today],
    queryFn: async () => (await api.get('/api/appointments/queue', { params: { date: today } })).data,
    refetchInterval: 30_000,
  });
  const appointments = queueQuery.data || [];
  const waiting = appointments.filter((appointment) => appointment.status === 'checked_in').length;
  const completed = appointments.filter((appointment) => appointment.status === 'completed').length;

  const metrics = [
    { label: "Today's appointments", value: appointments.length, icon: CalendarCheck },
    { label: 'Waiting for consultation', value: waiting, icon: Clock },
    { label: 'Completed visits', value: completed, icon: CheckCircle2 },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <Activity className="h-6 w-6 text-primary" />
            Physiotherapy Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Your hospital's live appointment queue for {today}.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/physiotherapy/patients" className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold hover:bg-muted">
            <UserRound className="h-4 w-4" /> Patient records
          </Link>
          <Link to="/dashboard/physiotherapy/assessment" className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <ClipboardList className="h-4 w-4" /> New assessment
          </Link>
        </div>
      </header>

      {queueQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load your appointment queue.</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center justify-between rounded-2xl border border-border bg-card p-5">
            <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold">{queueQuery.isLoading ? '—' : value}</p></div>
            <Icon className="h-5 w-5 text-primary" />
          </div>
        ))}
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-lg font-bold">Today's patient queue</h2>
        {queueQuery.isLoading && <p className="text-sm text-muted-foreground">Loading appointments…</p>}
        {!queueQuery.isLoading && !queueQuery.isError && !appointments.length && (
          <p className="text-sm text-muted-foreground">No appointments are scheduled for today.</p>
        )}
        {appointments.map((appointment) => (
          <article key={appointment._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
            <div>
              <p className="font-semibold">{appointment.patientId?.name || 'Patient'} <span className="text-xs font-normal text-muted-foreground">· {appointment.patientId?.mrn || 'No MRN'}</span></p>
              <p className="mt-1 text-xs text-muted-foreground">{appointment.time || 'Walk-in'} · {appointment.doctorId?.name || 'Doctor'}</p>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium capitalize">{appointment.status.replace('_', ' ')}</span>
          </article>
        ))}
      </section>
    </div>
  );
}
