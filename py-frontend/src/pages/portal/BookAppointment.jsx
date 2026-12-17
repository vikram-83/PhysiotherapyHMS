import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, CalendarPlus, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { SlotPicker } from '@/components/hospital/SlotPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { localDateStr } from '@/lib/utils';

export default function BookAppointment() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const initialHospitalParam = searchParams.get('hospitalId') || '';
  const initialDoctorParam = searchParams.get('doctorId') || '';
  const userHospitalId = useAuthStore((state) => state.user?.hospitalId);
  const userHospitalName = useAuthStore((state) => state.user?.hospitalName);

  const [selectedHospitalIds, setSelectedHospitalIds] = useState([]);
  const [hasInitializedHospitals, setHasInitializedHospitals] = useState(false);
  const [date, setDate] = useState(localDateStr());
  const [doctorId, setDoctorId] = useState(initialDoctorParam);
  const [selectedDoctorHospitalId, setSelectedDoctorHospitalId] = useState(initialHospitalParam);
  const [selectedDoctorHospitalName, setSelectedDoctorHospitalName] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [fee, setFee] = useState(0);

  const { data: hospitals = [], isLoading: hospitalsLoading } = useQuery({
    queryKey: ['public-hospitals'],
    queryFn: async () => {
      const response = await api.get('/api/public/hospitals');
      return response.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (hasInitializedHospitals || hospitals.length === 0) return;
    if (initialHospitalParam && hospitals.some((h) => String(h._id) === String(initialHospitalParam))) {
      setSelectedHospitalIds([String(initialHospitalParam)]);
      const matched = hospitals.find((h) => String(h._id) === String(initialHospitalParam));
      if (matched) setSelectedDoctorHospitalName(matched.name);
    } else {
      setSelectedHospitalIds(hospitals.map((h) => String(h._id)));
    }
    setHasInitializedHospitals(true);
  }, [hospitals, hasInitializedHospitals, initialHospitalParam]);

  const toggleHospital = (id) => {
    const idStr = String(id);
    setSelectedHospitalIds((prev) => {
      const next = prev.includes(idStr) ? prev.filter((item) => item !== idStr) : [...prev, idStr];
      if (!next.includes(selectedDoctorHospitalId)) {
        setDoctorId('');
        setSelectedDoctorHospitalId('');
        setSelectedDoctorHospitalName('');
        setTime('');
      }
      return next;
    });
  };

  const selectAllHospitals = () => {
    setSelectedHospitalIds(hospitals.map((h) => String(h._id)));
  };

  const selectOnlyMyHospital = () => {
    if (!userHospitalId) return;
    const myId = String(userHospitalId);
    setSelectedHospitalIds([myId]);
    if (selectedDoctorHospitalId && selectedDoctorHospitalId !== myId) {
      setDoctorId('');
      setSelectedDoctorHospitalId('');
      setSelectedDoctorHospitalName('');
      setTime('');
    }
  };

  const booking = useMutation({
    mutationFn: async (payload) => {
      const response = await api.post('/api/appointments/book-mine', payload);
      return response.data;
    },
    onSuccess: (appointment) => {
      queryClient.invalidateQueries({ queryKey: ['patient-appointments-mine'] });
      queryClient.invalidateQueries({ queryKey: ['patient-bills-mine'] });
      queryClient.invalidateQueries({ queryKey: ['available-slots'] });
      toast.success(`Appointment confirmed. Token #${appointment.tokenNumber}`);
      setDoctorId('');
      setSelectedDoctorHospitalId('');
      setSelectedDoctorHospitalName('');
      setTime('');
      setReason('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Could not book this appointment.');
      if (error.response?.status === 409) {
        setTime('');
        queryClient.invalidateQueries({ queryKey: ['available-slots'] });
      }
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!doctorId || !time) {
      toast.error('Choose a doctor and an available time slot.');
      return;
    }
    booking.mutate({
      doctorId,
      hospitalId: selectedDoctorHospitalId || selectedHospitalIds[0] || undefined,
      date,
      time,
      reason: reason.trim() || undefined,
    });
  };

  const allSelected = hospitals.length > 0 && selectedHospitalIds.length === hospitals.length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <CalendarPlus className="h-6 w-6 text-primary" />
          Book Physiotherapy Appointment
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose one or multiple hospitals, pick your physiotherapy specialist, and reserve an available slot.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-foreground/80">
              Select Hospital(s) *
            </label>
            <div className="flex items-center gap-2 text-xs">
              {userHospitalId && (
                <button
                  type="button"
                  onClick={selectOnlyMyHospital}
                  className="font-semibold text-muted-foreground hover:text-foreground"
                >
                  My hospital ({userHospitalName || 'Default'})
                </button>
              )}
              {hospitals.length > 1 && (
                <button
                  type="button"
                  onClick={selectAllHospitals}
                  className={`font-semibold ${allSelected ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Select all ({hospitals.length})
                </button>
              )}
            </div>
          </div>

          {hospitalsLoading ? (
            <div className="flex items-center gap-2 rounded-lg border border-border p-3 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading hospitals...
            </div>
          ) : hospitals.length === 0 ? (
            <div className="rounded-lg border border-border p-3 text-xs text-muted-foreground">
              {userHospitalName || 'Your hospital'}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {hospitals.map((hospital) => {
                const isSelected = selectedHospitalIds.includes(String(hospital._id));
                return (
                  <button
                    key={hospital._id}
                    type="button"
                    disabled={booking.isPending}
                    onClick={() => toggleHospital(hospital._id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary shadow-sm'
                        : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground'
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{hospital.name}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {!hospitalsLoading && hospitals.length > 0 && selectedHospitalIds.length === 0 && (
            <p className="text-xs font-medium text-warning">
              Select at least one hospital above to view available physiotherapy doctors.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="physio-booking-date" className="text-xs font-semibold uppercase tracking-wider text-foreground/80">
            Appointment date *
          </label>
          <Input
            id="physio-booking-date"
            type="date"
            min={localDateStr()}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setDoctorId('');
              setSelectedDoctorHospitalId('');
              setSelectedDoctorHospitalName('');
              setTime('');
            }}
            disabled={booking.isPending}
          />
        </div>

        <SlotPicker
          date={date}
          doctorId={doctorId}
          time={time}
          hospitalIds={selectedHospitalIds}
          selectedDoctorHospitalId={selectedDoctorHospitalId}
          showHospitalBadge
          onDoctorChange={(id, doctorObj) => {
            setDoctorId(id);
            setSelectedDoctorHospitalId(doctorObj?.hospitalId ? String(doctorObj.hospitalId) : '');
            setSelectedDoctorHospitalName(doctorObj?.hospitalName || '');
            setTime('');
          }}
          onTimeChange={setTime}
          onFeeChange={setFee}
          disabled={booking.isPending}
        />

        {doctorId && (selectedDoctorHospitalName || fee > 0) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {selectedDoctorHospitalName && (
              <span>
                Hospital: <strong className="text-foreground">{selectedDoctorHospitalName}</strong>
              </span>
            )}
            {fee > 0 && (
              <span>
                Consultation fee: <strong className="text-foreground">Rs. {fee.toLocaleString()}</strong>
              </span>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="physio-booking-reason" className="text-xs font-semibold uppercase tracking-wider text-foreground/80">
            Reason or symptoms (optional)
          </label>
          <Input
            id="physio-booking-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Describe the reason for your visit"
            maxLength={500}
            disabled={booking.isPending}
          />
        </div>

        <Button type="submit" disabled={booking.isPending || !doctorId || !time} className="w-full">
          {booking.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CalendarPlus className="mr-2 h-4 w-4" />}
          Confirm appointment
        </Button>
      </form>
    </div>
  );
}
