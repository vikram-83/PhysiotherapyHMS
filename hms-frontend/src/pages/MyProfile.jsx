import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Building2, Clock, GraduationCap, Loader2, Save, Upload, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { PHYSIO_SPECIALIZATIONS } from '@/data/physioSeedData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function MyProfile() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ['my-staff-profile'],
    queryFn: async () => (await api.get('/api/profiles/me')).data,
  });

  const [form, setForm] = useState({
    name: '',
    phone: '',
    photoUrl: '',
    department: '',
    qualifications: '',
    experience: '',
    bio: '',
    clinicName: '',
    city: '',
    area: '',
    shift: '',
    availabilityStatus: 'Available',
    consultationFee: '1500',
    slotDurationMinutes: '20',
  });

  useEffect(() => {
    const p = profileQuery.data;
    if (!p) return;
    setForm({
      name: p.name || '',
      phone: p.phone || '',
      photoUrl: p.photoUrl || '',
      department: p.department || '',
      qualifications: p.qualifications || '',
      experience: p.experience || '',
      bio: p.bio || '',
      clinicName: p.clinicName || p.hospitalName || '',
      city: p.city || '',
      area: p.area || '',
      shift: p.shift || '',
      availabilityStatus: p.availabilityStatus || 'Available',
      consultationFee: String(p.schedule?.consultationFee ?? 1500),
      slotDurationMinutes: String(p.schedule?.slotDurationMinutes ?? 20),
    });
  }, [profileQuery.data]);

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 350 * 1024) {
      toast.error('Please pick an image smaller than 350 KB (or paste an image URL).');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const saveMutation = useMutation({
    mutationFn: async (payload) => (await api.patch('/api/profiles/me', payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-staff-profile'] });
      queryClient.invalidateQueries({ queryKey: ['public-directory'] });
      queryClient.invalidateQueries({ queryKey: ['public-reviews'] });
      toast.success('Your profile & qualifications have been updated.');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not update your profile.');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const isDoctor = profileQuery.data?.role === 'doctor';
    saveMutation.mutate({
      name: form.name.trim(),
      phone: form.phone.trim(),
      photoUrl: form.photoUrl.trim(),
      department: form.department.trim(),
      qualifications: form.qualifications.trim(),
      experience: form.experience.trim(),
      bio: form.bio.trim(),
      clinicName: form.clinicName.trim(),
      city: form.city.trim(),
      area: form.area.trim(),
      shift: form.shift.trim(),
      availabilityStatus: form.availabilityStatus,
      ...(isDoctor && {
        consultationFee: Number(form.consultationFee) || 0,
        slotDurationMinutes: Number(form.slotDurationMinutes) || 20,
      }),
    });
  };

  if (profileQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your profile...
      </div>
    );
  }

  const profile = profileQuery.data;
  const isDoctor = profile?.role === 'doctor';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <GraduationCap className="h-6 w-6 text-primary" />
          My Profile &amp; Qualifications
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your degrees, experience, bio/description, photo, and availability so patients can read your complete profile and book directly.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-8 rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-4 pb-3 border-b border-border">
            {form.photoUrl ? (
              <img src={form.photoUrl} alt={form.name} className="h-16 w-16 rounded-2xl object-cover border border-border" />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center font-bold text-lg">
                {(form.name || 'DR').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-[200px] space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Profile Photo URL or Upload</label>
              <div className="flex gap-2">
                <Input
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="https://... or upload image"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-muted shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Full Name *</label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Phone Number</label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98..." />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">
                Department / Specialization
              </label>
              <Input
                list="physio-specializations"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g. Sports Physiotherapy"
              />
              <datalist id="physio-specializations">
                {PHYSIO_SPECIALIZATIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Availability Status</label>
              <select
                value={form.availabilityStatus}
                onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="Available">Available</option>
                <option value="In Session">In Session</option>
                <option value="Off Duty">Off Duty</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">
                Qualifications &amp; Degrees
              </label>
              <Input
                value={form.qualifications}
                onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                placeholder="e.g. MPT (Sports), BPT, Dry Needling Certified"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Experience</label>
              <Input
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="e.g. 8+ years"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase text-muted-foreground block">
              Full Description / Bio (visible to patients)
            </label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Write about your treatment focus, specializations, certifications, and patient care philosophy..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Hospital / Clinic</label>
              <Input value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">City</label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Satna" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Area</label>
              <Input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="Civil Lines" />
            </div>
          </div>

          {isDoctor ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Consultation Fee (Rs.)</label>
                <Input
                  type="number"
                  min={0}
                  value={form.consultationFee}
                  onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Slot Duration (minutes)</label>
                <Input
                  type="number"
                  min={5}
                  max={240}
                  value={form.slotDurationMinutes}
                  onChange={(e) => setForm({ ...form, slotDurationMinutes: e.target.value })}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Shift Timings</label>
              <Input
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
                placeholder="09:00 AM - 05:00 PM"
              />
            </div>
          )}

          <Button type="submit" disabled={saveMutation.isPending} className="w-full sm:w-auto">
            {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Save className="h-4 w-4 mr-1.5" />}
            Save Profile Details
          </Button>
        </form>

        {/* Live Preview */}
        <aside className="lg:col-span-4 rounded-2xl border border-border bg-card p-5 space-y-3 h-fit">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Public Profile Preview</p>
          <div className="flex items-center gap-3">
            {form.photoUrl ? (
              <img src={form.photoUrl} alt={form.name} className="h-12 w-12 rounded-xl object-cover border border-border" />
            ) : (
              <div className="h-12 w-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-bold">
                {(form.name || 'DR').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-bold text-foreground truncate">{form.name || 'Your Name'}</h2>
              <p className="text-xs font-semibold text-primary truncate">{form.department || profile?.role}</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-muted-foreground pt-2 border-t border-border">
            {form.qualifications && (
              <p className="flex items-start gap-1.5 text-foreground">
                <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span>{form.qualifications}</span>
              </p>
            )}
            {form.experience && (
              <p className="flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Experience: {form.experience}</span>
              </p>
            )}
            <p className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>{form.clinicName || profile?.hospitalName || 'Hospital'}</span>
            </p>
            {isDoctor ? (
              <p className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Fee: Rs. {Number(form.consultationFee || 0).toLocaleString()} · {form.slotDurationMinutes} min</span>
              </p>
            ) : (
              form.shift && (
                <p className="flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>Shift: {form.shift}</span>
                </p>
              )
            )}
            <p className="pt-1 leading-relaxed">{form.bio || 'Your bio/description will appear here.'}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
