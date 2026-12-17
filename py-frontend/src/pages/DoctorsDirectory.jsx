import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  Building2,
  CalendarPlus,
  Clock,
  GraduationCap,
  Loader2,
  MapPin,
  Phone,
  Search,
  Star,
  Stethoscope,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { PHYSIO_SPECIALIZATIONS } from '@/data/physioSeedData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { doctorName, formatCurrency, formatSlotTime, localDateStr } from '@/lib/utils';

const ROLE_LABELS = {
  doctor: 'Doctor / Physiotherapist',
  nurse: 'Nurse',
  receptionist: 'Receptionist',
  lab_technician: 'Lab Technician',
  pharmacist: 'Pharmacist',
  accountant: 'Accountant',
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function Avatar({ photoUrl, name, size = 'h-14 w-14' }) {
  const initials = String(name || 'DR')
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={`${size} rounded-2xl object-cover border border-border shrink-0 bg-muted`}
      />
    );
  }
  return (
    <div
      className={`${size} rounded-2xl bg-primary/15 text-primary flex items-center justify-center font-bold text-base shrink-0 border border-primary/20`}
    >
      {initials || 'DR'}
    </div>
  );
}

function AvailabilityBadge({ status = 'Available' }) {
  const styles =
    status === 'Available'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
      : status === 'In Session'
        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
        : 'bg-muted text-muted-foreground border-border';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {status}
    </span>
  );
}

function summarizeSchedule(weeklyAvailability = []) {
  if (!weeklyAvailability.length) return 'Schedule not published yet';
  const weekday = weeklyAvailability.filter((b) => b.dayOfWeek !== 0);
  const sunday = weeklyAvailability.filter((b) => b.dayOfWeek === 0);
  const formatBlocks = (blocks) => {
    const unique = [...new Set(blocks.map((b) => `${formatSlotTime(b.startTime)}–${formatSlotTime(b.endTime)}`))];
    return unique.join(', ');
  };
  const parts = [];
  if (weekday.length) parts.push(`Mon–Sat: ${formatBlocks(weekday)}`);
  if (sunday.length) parts.push(`Sun: ${formatBlocks(sunday)}`);
  return parts.join(' · ');
}

export default function DoctorsDirectory() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();

  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all' | 'doctor' | 'staff'
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeProfileId, setActiveProfileId] = useState(null);

  // Direct booking inside profile modal (for logged-in patients)
  const [bookDate, setBookDate] = useState(localDateStr());
  const [bookSlot, setBookSlot] = useState('');
  const [bookReason, setBookReason] = useState('');

  // Quick review inside profile modal
  const [revRating, setRevRating] = useState(5);
  const [revTreatment, setRevTreatment] = useState('');
  const [revComment, setRevComment] = useState('');

  const hospitalsQuery = useQuery({
    queryKey: ['public-hospitals'],
    queryFn: async () => (await api.get('/api/public/hospitals')).data || [],
    staleTime: 5 * 60 * 1000,
  });

  const directoryQuery = useQuery({
    queryKey: ['public-directory', selectedHospitalId, roleFilter, departmentFilter, search.trim()],
    queryFn: async () => {
      const params = {
        role: roleFilter,
        ...(selectedHospitalId && { hospitalId: selectedHospitalId }),
        ...(departmentFilter !== 'All' && { department: departmentFilter }),
        ...(search.trim() && { search: search.trim() }),
      };
      return (await api.get('/api/public/directory', { params })).data || [];
    },
  });

  const profileDetailQuery = useQuery({
    queryKey: ['public-profile-detail', activeProfileId],
    queryFn: async () => (await api.get(`/api/public/directory/${activeProfileId}`)).data,
    enabled: !!activeProfileId,
  });

  const activeProfile = profileDetailQuery.data;

  const slotsQuery = useQuery({
    queryKey: ['profile-modal-slots', activeProfile?._id, bookDate, activeProfile?.hospitalId],
    queryFn: async () =>
      (
        await api.get('/api/doctor-schedules/available-slots', {
          params: {
            doctorId: activeProfile._id,
            date: bookDate,
            hospitalId: activeProfile.hospitalId,
          },
        })
      ).data,
    enabled: Boolean(
      isAuthenticated &&
        user?.role === 'patient' &&
        activeProfile?.role === 'doctor' &&
        activeProfile?._id &&
        bookDate
    ),
    staleTime: 0,
  });

  const directBookMutation = useMutation({
    mutationFn: async (payload) => (await api.post('/api/appointments/book-mine', payload)).data,
    onSuccess: (apt) => {
      queryClient.invalidateQueries({ queryKey: ['patient-appointments-mine'] });
      queryClient.invalidateQueries({ queryKey: ['patient-bills-mine'] });
      queryClient.invalidateQueries({ queryKey: ['profile-modal-slots'] });
      toast.success(`Appointment confirmed with ${activeProfile?.name}! Token #${apt.tokenNumber}`);
      setBookSlot('');
      setBookReason('');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not complete booking.');
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (payload) => (await api.post('/api/profiles/reviews', payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['public-profile-detail', activeProfileId] });
      queryClient.invalidateQueries({ queryKey: ['public-directory'] });
      queryClient.invalidateQueries({ queryKey: ['public-reviews'] });
      toast.success('Thank you! Your review has been published.');
      setRevComment('');
      setRevTreatment('');
      setRevRating(5);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not submit review.');
    },
  });

  const hospitals = hospitalsQuery.data || [];
  const members = directoryQuery.data || [];

  const departments = useMemo(() => {
    const fromMembers = members.map((m) => m.department).filter(Boolean);
    return ['All', ...new Set([...PHYSIO_SPECIALIZATIONS, ...fromMembers])];
  }, [members]);

  const reviewsLink =
    user?.role === 'patient' ? '/portal/reviews' : isAuthenticated ? '/dashboard/reviews' : '/reviews';

  const handleBookClick = (member) => {
    if (isAuthenticated && user?.role === 'patient') {
      navigate(`/portal/book-appointment?hospitalId=${member.hospitalId}&doctorId=${member._id}`);
      return;
    }
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toast.info('Open this from a patient portal account to book a patient slot.');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            <Stethoscope className="h-7 w-7 text-primary" />
            Doctors &amp; Staff Profiles
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore registered specialists &amp; clinic staff, read qualifications, descriptions &amp; reviews, or book directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={reviewsLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <Award className="h-4 w-4 text-amber-500" />
            Ranked Reviews
          </Link>
          {isAuthenticated && user?.role !== 'patient' && user?.role !== 'platform_super_admin' ? (
            <Link
              to="/dashboard/profile"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <GraduationCap className="h-4 w-4" />
              Edit My Profile
            </Link>
          ) : (
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <UserPlus className="h-4 w-4" />
              Join as Doctor / Staff
            </Link>
          )}
        </div>
      </header>

      {/* Filters */}
      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, degree, hospital, city..."
              className="pl-9 h-10"
            />
          </div>

          <select
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          >
            <option value="">All Hospitals ({hospitals.length})</option>
            {hospitals.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Departments / Specializations' : d}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-border bg-muted/40 p-1">
            {[
              ['all', 'All'],
              ['doctor', 'Doctors'],
              ['staff', 'Staff'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setRoleFilter(val)}
                className={`flex-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  roleFilter === val ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      {directoryQuery.isLoading ? (
        <div className="flex items-center gap-2 p-8 text-sm text-muted-foreground justify-center">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading profiles...
        </div>
      ) : directoryQuery.isError ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
          Could not load the directory right now. Please refresh.
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No doctors or staff match your current filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => {
            const isDoc = member.role === 'doctor';
            return (
              <article
                key={member._id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-soft-sm hover:border-primary/40 transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar photoUrl={member.photoUrl} name={member.name} />
                      <div className="min-w-0">
                        <h2 className="font-bold text-base text-foreground truncate">
                          {isDoc ? doctorName(member.name) : member.name}
                        </h2>
                        <p className="text-xs font-semibold text-primary truncate">
                          {member.department || ROLE_LABELS[member.role] || member.role}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <AvailabilityBadge status={member.availabilityStatus} />
                          {isDoc && member.rank && member.reviewCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                              #{member.rank} · <Star className="h-3 w-3 fill-current" /> {member.avgRating} ({member.reviewCount})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {member.qualifications && (
                    <p className="flex items-start gap-1.5 text-xs text-foreground/90 font-medium">
                      <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{member.qualifications}</span>
                    </p>
                  )}

                  {member.bio && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{member.bio}</p>
                  )}

                  <div className="space-y-1 text-xs text-muted-foreground pt-1 border-t border-border/50">
                    <p className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="font-medium text-foreground/80 truncate">{member.hospitalName || member.clinicName}</span>
                    </p>
                    {(member.city || member.area) && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{[member.area, member.city].filter(Boolean).join(', ')}</span>
                      </p>
                    )}
                    {isDoc ? (
                      <div className="flex items-center justify-between pt-1">
                        <span>{member.experience ? `Experience: ${member.experience}` : 'Physiotherapy Specialist'}</span>
                        <span className="font-bold text-foreground">
                          {member.consultationFee > 0 ? formatCurrency(member.consultationFee) : 'No fee'}
                        </span>
                      </div>
                    ) : (
                      <p className="flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {ROLE_LABELS[member.role] || member.role}
                          {member.shift ? ` · ${member.shift}` : ''}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveProfileId(member._id);
                      setBookSlot('');
                      setBookReason('');
                    }}
                    className="flex-1 text-xs font-semibold"
                  >
                    View Full Profile
                  </Button>
                  {isDoc && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleBookClick(member)}
                      className="flex-1 text-xs font-semibold"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 mr-1" />
                      Book Now
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Profile Detail & Direct Booking Modal */}
      {activeProfileId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                {activeProfile && <Avatar photoUrl={activeProfile.photoUrl} name={activeProfile.name} size="h-16 w-16" />}
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {activeProfile ? (activeProfile.role === 'doctor' ? doctorName(activeProfile.name) : activeProfile.name) : 'Loading profile...'}
                  </h2>
                  {activeProfile && (
                    <>
                      <p className="text-xs font-semibold text-primary">
                        {activeProfile.department || ROLE_LABELS[activeProfile.role] || activeProfile.role}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <AvailabilityBadge status={activeProfile.availabilityStatus} />
                        {activeProfile.rank && activeProfile.reviewCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                            Rank #{activeProfile.rank} · <Star className="h-3.5 w-3.5 fill-current" /> {activeProfile.avgRating} ({activeProfile.reviewCount} reviews)
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveProfileId(null)}
                aria-label="Close profile"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {profileDetailQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 justify-center text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading details...
              </div>
            ) : activeProfile ? (
              <>
                {/* Qualifications & Bio */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4 text-sm">
                  {activeProfile.qualifications && (
                    <div className="flex items-start gap-2">
                      <GraduationCap className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-bold uppercase text-muted-foreground block">Qualifications</span>
                        <span className="font-semibold text-foreground">{activeProfile.qualifications}</span>
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-bold uppercase text-muted-foreground block">About / Description</span>
                    <p className="mt-1 text-sm text-foreground/90 leading-relaxed">
                      {activeProfile.bio || 'No detailed description added yet.'}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-border/60 text-xs">
                    <p className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-primary" />
                      <span><strong>Hospital:</strong> {activeProfile.hospitalName}</span>
                    </p>
                    {activeProfile.experience && (
                      <p className="flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-primary" />
                        <span><strong>Experience:</strong> {activeProfile.experience}</span>
                      </p>
                    )}
                    {(activeProfile.city || activeProfile.area) && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span><strong>Location:</strong> {[activeProfile.area, activeProfile.city].filter(Boolean).join(', ')}</span>
                      </p>
                    )}
                    {activeProfile.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-primary" />
                        <span><strong>Contact:</strong> {activeProfile.phone}</span>
                      </p>
                    )}
                  </div>
                  {activeProfile.role === 'doctor' && (
                    <div className="pt-2 border-t border-border/60 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {summarizeSchedule(activeProfile.weeklyAvailability)}
                      </span>
                      <span className="font-bold text-foreground">
                        Fee: {activeProfile.consultationFee > 0 ? formatCurrency(activeProfile.consultationFee) : 'Free'} ({activeProfile.slotDurationMinutes} min)
                      </span>
                    </div>
                  )}
                </div>

                {/* Direct Booking Section (for Doctors) */}
                {activeProfile.role === 'doctor' && (
                  <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                        <CalendarPlus className="h-4 w-4 text-primary" />
                        Direct Appointment Booking
                      </h3>
                      {isAuthenticated && user?.role === 'patient' && (
                        <button
                          type="button"
                          onClick={() => handleBookClick(activeProfile)}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Open in full booking page →
                        </button>
                      )}
                    </div>

                    {isAuthenticated && user?.role === 'patient' ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold uppercase text-muted-foreground block mb-1">
                              Date
                            </label>
                            <Input
                              type="date"
                              min={localDateStr()}
                              value={bookDate}
                              onChange={(e) => {
                                setBookDate(e.target.value);
                                setBookSlot('');
                              }}
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold uppercase text-muted-foreground block mb-1">
                              Symptoms / Reason (optional)
                            </label>
                            <Input
                              value={bookReason}
                              onChange={(e) => setBookReason(e.target.value)}
                              placeholder="e.g. Knee pain, back stiffness"
                            />
                          </div>
                        </div>

                        {slotsQuery.isLoading ? (
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading open slots...
                          </p>
                        ) : (slotsQuery.data?.slots || []).length === 0 ? (
                          <p className="text-xs text-amber-600 dark:text-amber-400">
                            {slotsQuery.data?.message || 'No open slots on this date.'}
                          </p>
                        ) : (
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 max-h-32 overflow-y-auto">
                            {slotsQuery.data.slots.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setBookSlot(slot)}
                                className={`h-8 rounded-lg border text-xs font-semibold transition ${
                                  bookSlot === slot
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-card border-border hover:border-primary/50'
                                }`}
                              >
                                {formatSlotTime(slot)}
                              </button>
                            ))}
                          </div>
                        )}

                        <Button
                          type="button"
                          size="sm"
                          disabled={!bookSlot || directBookMutation.isPending}
                          onClick={() =>
                            directBookMutation.mutate({
                              doctorId: activeProfile._id,
                              hospitalId: activeProfile.hospitalId,
                              date: bookDate,
                              time: bookSlot,
                              reason: bookReason.trim() || undefined,
                            })
                          }
                          className="w-full"
                        >
                          {directBookMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                          ) : (
                            <CalendarPlus className="h-4 w-4 mr-1.5" />
                          )}
                          Confirm Booking at {activeProfile.hospitalName}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>Log in or create a patient account to book an appointment directly with {doctorName(activeProfile.name)}.</span>
                        <div className="flex gap-2">
                          <Link to="/login" className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground">
                            Log In
                          </Link>
                          <Link to="/signup" className="rounded-lg border border-border bg-card px-3 py-1.5 font-semibold text-foreground">
                            Patient Sign Up
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Patient Reviews for this Doctor */}
                {activeProfile.role === 'doctor' && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      Patient Reviews ({activeProfile.reviews?.length || 0})
                    </h3>

                    {isAuthenticated && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitReviewMutation.mutate({
                            doctorId: activeProfile._id,
                            rating: revRating,
                            treatmentType: revTreatment,
                            comment: revComment,
                          });
                        }}
                        className="rounded-xl border border-border bg-muted/20 p-3 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground">Write a review</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRevRating(star)}
                                aria-label={`${star} stars`}
                                className="p-0.5"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    star <= revRating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/40'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <Input
                          value={revTreatment}
                          onChange={(e) => setRevTreatment(e.target.value)}
                          placeholder="Treatment / condition (optional)"
                          className="h-8 text-xs"
                        />
                        <textarea
                          required
                          rows={2}
                          value={revComment}
                          onChange={(e) => setRevComment(e.target.value)}
                          placeholder="Share your experience with this doctor..."
                          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground"
                        />
                        <Button type="submit" size="sm" disabled={submitReviewMutation.isPending}>
                          {submitReviewMutation.isPending ? 'Posting...' : 'Post Review'}
                        </Button>
                      </form>
                    )}

                    {(activeProfile.reviews || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground">No reviews yet for this doctor.</p>
                    ) : (
                      <div className="space-y-2">
                        {activeProfile.reviews.map((rev) => (
                          <div key={rev._id} className="rounded-xl border border-border p-3 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <strong className="text-foreground">{rev.patientName}</strong>
                              <span className="inline-flex items-center gap-0.5 font-bold text-amber-500">
                                {Array.from({ length: rev.rating }).map((_, idx) => (
                                  <Star key={idx} className="h-3 w-3 fill-current" />
                                ))}
                              </span>
                            </div>
                            {rev.treatmentType && (
                              <span className="inline-block rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                {rev.treatmentType}
                              </span>
                            )}
                            <p className="text-muted-foreground leading-relaxed">{rev.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
