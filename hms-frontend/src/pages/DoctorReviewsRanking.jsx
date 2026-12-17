import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Building2, CalendarPlus, GraduationCap, Loader2, MessageSquarePlus, Star, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { PHYSIO_SPECIALIZATIONS } from '@/data/physioSeedData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { doctorName, formatCurrency } from '@/lib/utils';

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-400">
        <Trophy className="h-3.5 w-3.5" /> #1 Top Ranked
      </span>
    );
  }
  if (rank === 2 || rank === 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/25 px-2.5 py-1 text-xs font-bold text-primary">
        <Award className="h-3.5 w-3.5" /> #{rank}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
      #{rank}
    </span>
  );
}

export default function DoctorReviewsRanking() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();

  const [hospitalId, setHospitalId] = useState('');
  const [department, setDepartment] = useState('All');
  const [minRating, setMinRating] = useState('0');

  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [rating, setRating] = useState(5);
  const [treatmentType, setTreatmentType] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const hospitalsQuery = useQuery({
    queryKey: ['public-hospitals'],
    queryFn: async () => (await api.get('/api/public/hospitals')).data || [],
    staleTime: 5 * 60 * 1000,
  });

  const reviewsQuery = useQuery({
    queryKey: ['public-reviews', hospitalId, department, minRating],
    queryFn: async () => {
      const params = {
        ...(hospitalId && { hospitalId }),
        ...(department !== 'All' && { department }),
        ...(Number(minRating) > 0 && { minRating }),
      };
      return (await api.get('/api/public/reviews', { params })).data || { rankedDoctors: [], reviews: [] };
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (payload) => (await api.post('/api/profiles/reviews', payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['public-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['public-directory'] });
      toast.success('Review submitted! Rankings updated.');
      setTitle('');
      setTreatmentType('');
      setComment('');
      setRating(5);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not submit review.');
    },
  });

  const rankedDoctors = reviewsQuery.data?.rankedDoctors || [];
  const reviews = reviewsQuery.data?.reviews || [];
  const hospitals = hospitalsQuery.data || [];

  const departments = useMemo(() => {
    const fromDocs = rankedDoctors.map((d) => d.department).filter(Boolean);
    return ['All', ...new Set([...PHYSIO_SPECIALIZATIONS, ...fromDocs])];
  }, [rankedDoctors]);

  const directoryPath =
    user?.role === 'patient' ? '/portal/doctors' : isAuthenticated ? '/dashboard/doctors' : '/doctors';

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            <Trophy className="h-7 w-7 text-amber-500" />
            Doctor Rankings &amp; Patient Reviews
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified star ratings, rank-wise physiotherapist leaderboard, and patient feedback across hospitals.
          </p>
        </div>

        <Link
          to={directoryPath}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
        >
          Browse All Doctors &amp; Staff →
        </Link>
      </header>

      {/* Filters */}
      <section className="rounded-2xl border border-border bg-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={hospitalId}
          onChange={(e) => setHospitalId(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="">All Hospitals</option>
          {hospitals.map((h) => (
            <option key={h._id} value={h._id}>
              {h.name}
            </option>
          ))}
        </select>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Specializations' : d}
            </option>
          ))}
        </select>

        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="0">All Star Ratings</option>
          <option value="4.5">4.5+ Stars</option>
          <option value="4">4.0+ Stars</option>
          <option value="3">3.0+ Stars</option>
        </select>
      </section>

      {reviewsQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading rankings and reviews...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Rank-wise Doctors Leaderboard */}
          <section className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold text-foreground">Top Ranked Specialists ({rankedDoctors.length})</h2>
            {rankedDoctors.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                No doctors match this filter.
              </div>
            ) : (
              rankedDoctors.map((doc, index) => {
                const rank = doc.rank || index + 1;
                return (
                  <article
                    key={doc._id}
                    className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft-sm"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {doc.photoUrl ? (
                        <img
                          src={doc.photoUrl}
                          alt={doc.name}
                          className="h-14 w-14 rounded-2xl object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center font-bold shrink-0">
                          #{rank}
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <RankBadge rank={rank} />
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            {doc.avgRating > 0 ? `${doc.avgRating} / 5` : 'New'}
                            <span className="font-normal text-muted-foreground">({doc.reviewCount} reviews)</span>
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-foreground truncate">{doctorName(doc.name)}</h3>
                        <p className="text-xs font-semibold text-primary truncate">{doc.department}</p>
                        {doc.qualifications && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-primary" />
                            <span className="truncate">{doc.qualifications}</span>
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                          <span>{doc.hospitalName}</span>
                          {doc.consultationFee > 0 && <span>· {formatCurrency(doc.consultationFee)}</span>}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          if (isAuthenticated && user?.role === 'patient') {
                            navigate(`/portal/book-appointment?hospitalId=${doc.hospitalId}&doctorId=${doc._id}`);
                          } else {
                            navigate('/login');
                          }
                        }}
                        className="text-xs font-semibold"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 mr-1" />
                        Book
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDoctorId(String(doc._id))}
                        className="text-xs"
                      >
                        Rate
                      </Button>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          {/* Right: Submit Review + Reviews Feed */}
          <section className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 text-primary" />
                Submit a Doctor Review
              </h2>
              {isAuthenticated ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!selectedDoctorId) {
                      toast.error('Please select a doctor to review.');
                      return;
                    }
                    submitMutation.mutate({
                      doctorId: selectedDoctorId,
                      rating,
                      treatmentType,
                      title,
                      comment,
                    });
                  }}
                  className="space-y-3"
                >
                  <select
                    required
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  >
                    <option value="">-- Choose a doctor --</option>
                    {rankedDoctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {doctorName(d.name)} · {d.hospitalName}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 px-3 py-2">
                    <span className="text-xs font-semibold text-foreground">Your Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/40'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <Input
                    value={treatmentType}
                    onChange={(e) => setTreatmentType(e.target.value)}
                    placeholder="Treatment type (e.g. Knee Rehab, Back Pain)"
                  />
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Headline (optional)"
                  />
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your feedback about treatment, clinic and behaviour..."
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
                  />
                  <Button type="submit" disabled={submitMutation.isPending} className="w-full">
                    {submitMutation.isPending ? 'Publishing...' : 'Publish Review'}
                  </Button>
                </form>
              ) : (
                <div className="text-xs text-muted-foreground space-y-3">
                  <p>Log in to post a verified review and help rank our physiotherapy specialists.</p>
                  <div className="flex gap-2">
                    <Link to="/login" className="rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground">
                      Log In
                    </Link>
                    <Link to="/signup" className="rounded-lg border border-border px-3 py-2 font-semibold text-foreground">
                      Patient Sign Up
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-foreground">Recent Patient Reviews ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-5 text-xs text-muted-foreground">
                  No reviews match the selected filters yet.
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {reviews.map((rev) => (
                    <article key={rev._id} className="rounded-2xl border border-border bg-card p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-foreground">{rev.patientName}</p>
                          <p className="text-xs text-primary font-semibold">
                            {doctorName(rev.doctorName)} {rev.doctorRank ? `(#${rev.doctorRank})` : ''} · {rev.hospitalName}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-0.5 text-amber-500 shrink-0">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </span>
                      </div>
                      {rev.title && <p className="text-xs font-bold text-foreground">{rev.title}</p>}
                      {rev.treatmentType && (
                        <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          {rev.treatmentType}
                        </span>
                      )}
                      <p className="text-xs text-muted-foreground leading-relaxed">{rev.comment}</p>
                      <p className="text-[11px] text-muted-foreground/70">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
