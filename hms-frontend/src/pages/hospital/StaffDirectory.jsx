import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Mail, Plus, UserCheck } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const STAFF_ROLES = [
  ['doctor', 'Physiotherapist / Doctor'],
  ['receptionist', 'Receptionist'],
  ['nurse', 'Nurse'],
  ['lab_technician', 'Lab Technician'],
  ['pharmacist', 'Pharmacist'],
  ['accountant', 'Accountant'],
];

const EMPTY_MEMBER = {
  name: '',
  email: '',
  password: '',
  role: 'doctor',
  department: '',
  phone: '',
  qualifications: '',
  experience: '',
  bio: '',
};

export default function StaffDirectory() {
  const queryClient = useQueryClient();
  const hospitalName = useAuthStore((state) => state.user?.hospitalName);
  const [showAdd, setShowAdd] = useState(false);
  const [newMember, setNewMember] = useState(EMPTY_MEMBER);
  const [error, setError] = useState('');
  const staffQuery = useQuery({
    queryKey: ['physiotherapy-staff'],
    queryFn: async () => (await api.get('/api/hospital-admin/staff')).data,
  });

  const addStaff = useMutation({
    mutationFn: async (member) => (await api.post('/api/hospital-admin/staff', member)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['physiotherapy-staff'] });
      setNewMember(EMPTY_MEMBER);
      setShowAdd(false);
      setError('');
    },
    onError: (requestError) => setError(requestError.response?.data?.message || 'Could not add this staff member.'),
  });
  const updateStatus = useMutation({
    mutationFn: async ({ id, status }) => api.patch(`/api/hospital-admin/staff/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['physiotherapy-staff'] }),
    onError: (requestError) => setError(requestError.response?.data?.message || 'Could not update staff status.'),
  });

  const handleAddMember = (event) => {
    event.preventDefault();
    setError('');
    addStaff.mutate({
      name: newMember.name.trim(),
      email: newMember.email.trim(),
      password: newMember.password,
      role: newMember.role,
      department: newMember.department.trim(),
      phone: newMember.phone.trim(),
      qualifications: newMember.qualifications.trim(),
      experience: newMember.experience.trim(),
      bio: newMember.bio.trim(),
    });
  };

  const staff = staffQuery.data || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Clinic Staff & Physiotherapist Directory</h1>
          <p className="text-sm text-muted-foreground">
            {hospitalName || 'Your hospital'} staff directory, managed through the hospital account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setShowAdd((value) => !value); setError(''); }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Add Staff Member
        </button>
      </header>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {staffQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load the hospital staff directory.</p>}

      {showAdd && (
        <form onSubmit={handleAddMember} className="grid gap-3.5 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3">
          <input required value={newMember.name} onChange={(event) => setNewMember({ ...newMember, name: event.target.value })} placeholder="Staff full name" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <input required type="email" value={newMember.email} onChange={(event) => setNewMember({ ...newMember, email: event.target.value })} placeholder="Email address" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <input required minLength={8} type="password" value={newMember.password} onChange={(event) => setNewMember({ ...newMember, password: event.target.value })} placeholder="Temporary password (8+ characters)" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <select value={newMember.role} onChange={(event) => setNewMember({ ...newMember, role: event.target.value })} className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm">
            {STAFF_ROLES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <input value={newMember.department} onChange={(event) => setNewMember({ ...newMember, department: event.target.value })} placeholder="Department / Specialization (optional)" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <input value={newMember.phone} onChange={(event) => setNewMember({ ...newMember, phone: event.target.value })} placeholder="Phone number (optional)" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <input value={newMember.qualifications} onChange={(event) => setNewMember({ ...newMember, qualifications: event.target.value })} placeholder="Qualifications (e.g. MPT, BPT)" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <input value={newMember.experience} onChange={(event) => setNewMember({ ...newMember, experience: event.target.value })} placeholder="Experience (e.g. 5+ years)" className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <textarea rows={2} value={newMember.bio} onChange={(event) => setNewMember({ ...newMember, bio: event.target.value })} placeholder="Description / Bio (optional)" className="sm:col-span-2 lg:col-span-3 rounded-xl border border-input bg-background px-3.5 py-2 text-sm" />
          <button type="submit" disabled={addStaff.isPending} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {addStaff.isPending ? 'Saving…' : 'Save Staff'}
          </button>
        </form>
      )}

      {staffQuery.isLoading && <p className="text-sm text-muted-foreground">Loading staff…</p>}
      {!staffQuery.isLoading && !staffQuery.isError && staff.length === 0 && (
        <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">No staff members are registered at this hospital yet.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {staff.map((member) => {
          const active = member.status === 'active';
          const roleLabel = STAFF_ROLES.find(([value]) => value === member.role)?.[1] || member.role;
          return (
            <article key={member._id} className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-1.5 font-bold">
                    <UserCheck className="h-4 w-4 text-primary" /> {member.name}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-primary">{roleLabel}</p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold capitalize">{member.status || 'active'}</span>
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{member.department || 'Department not specified'}</p>
                <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{member.email}</p>
              </div>
              <button
                type="button"
                disabled={updateStatus.isPending}
                onClick={() => { setError(''); updateStatus.mutate({ id: member._id, status: active ? 'disabled' : 'active' }); }}
                className="pt-1 text-xs font-semibold text-primary hover:underline disabled:opacity-60"
              >
                {active ? 'Disable account' : 'Reactivate account'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
