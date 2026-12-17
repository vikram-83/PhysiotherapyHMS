import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, HeartPulse, Loader2, Stethoscope, Upload, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { PHYSIO_SPECIALIZATIONS } from '@/data/physioSeedData';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const STAFF_ROLES = [
  ['receptionist', 'Receptionist'],
  ['nurse', 'Nurse'],
  ['lab_technician', 'Lab Technician'],
  ['pharmacist', 'Pharmacist'],
  ['accountant', 'Accountant'],
];

export default function PhysioRegister() {
  const navigate = useNavigate();
  const setAuthSession = useAuthStore((state) => state.setAuthSession);

  const [tab, setTab] = useState('doctor'); // 'doctor' | 'staff'
  const [hospitals, setHospitals] = useState([]);
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    hospitalId: '',
    name: '',
    email: '',
    password: '',
    phone: '',
    photoUrl: '',
    role: 'receptionist',
    department: PHYSIO_SPECIALIZATIONS[0],
    qualifications: 'MPT, BPT',
    experience: '5+ years',
    bio: '',
    city: 'Satna',
    area: 'Civil Lines',
    shift: '09:00 AM - 05:00 PM',
    consultationFee: '1500',
    slotDurationMinutes: '20',
    weekdayStart: '09:00',
    weekdayEnd: '17:00',
  });

  useEffect(() => {
    let active = true;
    api
      .get('/api/public/hospitals')
      .then((res) => {
        if (!active) return;
        const list = res.data || [];
        setHospitals(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, hospitalId: prev.hospitalId || list[0]._id }));
        }
      })
      .catch(() => {
        toast.error('Could not load hospitals list.');
      })
      .finally(() => {
        if (active) setLoadingHospitals(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 350 * 1024) {
      toast.error('Please pick an image under 350 KB or paste a photo URL.');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.hospitalId) {
      toast.error('Please choose a hospital.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        hospitalId: form.hospitalId,
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        photoUrl: form.photoUrl.trim(),
        role: tab === 'doctor' ? 'doctor' : form.role,
        department: tab === 'doctor' ? form.department.trim() : form.department.trim() || 'Administration',
        qualifications: form.qualifications.trim(),
        experience: form.experience.trim(),
        bio: form.bio.trim(),
        city: form.city.trim(),
        area: form.area.trim(),
        ...(tab === 'doctor'
          ? {
              consultationFee: Number(form.consultationFee) || 1500,
              slotDurationMinutes: Number(form.slotDurationMinutes) || 20,
              weekdays: [[form.weekdayStart || '09:00', form.weekdayEnd || '17:00']],
              sunday: [['09:00', '13:00']],
            }
          : {
              shift: form.shift.trim(),
            }),
      };

      const res = await api.post('/api/public/staff-register', payload);
      setAuthSession(res.data.token, res.data.user);
      toast.success('Profile created! You are now registered and signed in.');
      navigate('/dashboard/profile', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not complete registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-foreground">
            <span className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
              <HeartPulse className="h-5 w-5" />
            </span>
            <span>CareFlow HMS</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/doctors" className="text-xs font-semibold text-primary hover:underline">
              Browse Doctors &amp; Staff
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-soft-xl space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight">Doctor &amp; Staff Self-Registration</h1>
            <p className="text-sm text-muted-foreground">
              Add yourself to a hospital with your qualifications, description, experience &amp; schedule. Looking for patient signup?{' '}
              <Link to="/signup" className="font-semibold text-primary hover:underline">
                Register as Patient →
              </Link>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/50 p-1">
            <button
              type="button"
              onClick={() => setTab('doctor')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                tab === 'doctor' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              Register as Doctor
            </button>
            <button
              type="button"
              onClick={() => setTab('staff')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                tab === 'staff' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              Register as Staff
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">Select Hospital *</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <select
                  required
                  disabled={loadingHospitals || submitting}
                  value={form.hospitalId}
                  onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
                  className="h-11 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground"
                >
                  <option value="">{loadingHospitals ? 'Loading hospitals...' : '-- Select hospital --'}</option>
                  {hospitals.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Full Name *</label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={tab === 'doctor' ? 'Dr. Vikash Verma' : 'Full name'}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Email *</label>
                <Input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="doctor@hospital.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Password (8+ chars) *</label>
                <Input
                  required
                  minLength={8}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 8 characters"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Phone Number</label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tab === 'doctor' ? (
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-muted-foreground block">Specialization *</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  >
                    {PHYSIO_SPECIALIZATIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-muted-foreground block">Staff Role *</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  >
                    {STAFF_ROLES.map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Experience</label>
                <Input
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  placeholder="e.g. 6+ years"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">
                Qualifications / Degrees
              </label>
              <Input
                value={form.qualifications}
                onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                placeholder="e.g. MPT (Sports), BPT, Dry Needling Certified"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">
                Profile Bio / Full Description
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Describe your treatment expertise, certifications, and background..."
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">City</label>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Area</label>
                <Input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
              </div>
            </div>

            {tab === 'doctor' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-muted-foreground block">Fee (Rs.)</label>
                  <Input
                    type="number"
                    min={0}
                    value={form.consultationFee}
                    onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-muted-foreground block">Slot (Min)</label>
                  <Input
                    type="number"
                    min={5}
                    max={240}
                    value={form.slotDurationMinutes}
                    onChange={(e) => setForm({ ...form, slotDurationMinutes: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-muted-foreground block">Start</label>
                  <Input
                    type="time"
                    value={form.weekdayStart}
                    onChange={(e) => setForm({ ...form, weekdayStart: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-muted-foreground block">End</label>
                  <Input
                    type="time"
                    value={form.weekdayEnd}
                    onChange={(e) => setForm({ ...form, weekdayEnd: e.target.value })}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-muted-foreground block">Shift Timings</label>
                <Input value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-muted-foreground block">
                Photo URL or Upload (optional)
              </label>
              <div className="flex gap-2 items-center">
                <Input
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="https://... or upload image"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-3 h-10 text-xs font-semibold hover:bg-muted shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full h-11 text-sm font-semibold">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" /> Creating profile...
                </>
              ) : tab === 'doctor' ? (
                'Register & Publish Doctor Profile'
              ) : (
                'Register & Publish Staff Profile'
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
