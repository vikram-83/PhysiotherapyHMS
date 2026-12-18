import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Activity, CalendarDays, Dumbbell, Users } from 'lucide-react';
import api from '@/lib/api';
import { localDateStr } from '@/lib/utils';

export default function PhysiotherapyOverview() {
  const date = localDateStr();
  const staffQuery = useQuery({
    queryKey: ['physiotherapy-overview-staff'],
    queryFn: async () => (await api.get('/api/hospital-admin/staff')).data,
  });
  const queueQuery = useQuery({
    queryKey: ['physiotherapy-overview-appointments', date],
    queryFn: async () => (await api.get('/api/appointments/queue', { params: { date } })).data,
  });
  const exercisesQuery = useQuery({
    queryKey: ['physiotherapy-overview-exercises'],
    queryFn: async () => (await api.get('/api/rehab/exercises')).data,
  });

  const cards = [
    { title: 'Clinical staff', value: staffQuery.data?.filter((item) => item.role === 'doctor').length, icon: Users, href: '/dashboard/physiotherapy/staff', action: 'Manage hospital staff' },
    { title: "Today's appointments", value: queueQuery.data?.length, icon: CalendarDays, href: '/dashboard/appointments', action: 'Open appointment queue' },
    { title: 'Rehab exercises', value: exercisesQuery.data?.length, icon: Dumbbell, href: '/dashboard/physiotherapy/exercises', action: 'Open exercise library' },
  ];
  const hasError = staffQuery.isError || queueQuery.isError || exercisesQuery.isError;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Activity className="h-6 w-6 text-primary" />
          Physiotherapy Services
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Hospital overview of physiotherapy staffing, appointments, and rehab resources.</p>
      </header>

      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          Some physiotherapy information could not be loaded. Try refreshing the page.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ title, value, icon: Icon, href, action }, index) => {
          const query = [staffQuery, queueQuery, exercisesQuery][index];
          return (
            <section key={title} className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{title}</p>
                  <p className="mt-1 text-3xl font-bold">{query.isLoading ? '—' : value ?? 0}</p>
                </div>
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <Link to={href} className="text-sm font-semibold text-primary hover:underline">{action} →</Link>
            </section>
          );
        })}
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-lg font-bold">Physiotherapy team</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Invite and manage staff through the existing hospital administration workflow. Staff accounts remain attached to this hospital.
        </p>
        <Link to="/dashboard/physiotherapy/staff" className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          Open staff directory
        </Link>
      </section>
    </div>
  );
}
