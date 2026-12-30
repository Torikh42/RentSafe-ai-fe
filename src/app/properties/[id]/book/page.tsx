'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePropertyDetail } from '@/hooks/use-property-discovery';
import { useCreateBooking } from '@/hooks/queries/use-bookings';
import { getApiErrorMessage } from '@/lib/api-error';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { BookingDetailHero } from '@/components/properties/BookingDetailHero';
import { BookingForm } from '@/components/properties/BookingForm';

interface BookingPageProps {
  params: Promise<{ id: string }>;
}

function getDefaultBookingDates() {
  const today = new Date();
  const nextYear = new Date(today);
  nextYear.setFullYear(today.getFullYear() + 1);
  return {
    start: today.toISOString().split('T')[0],
    end: nextYear.toISOString().split('T')[0],
  };
}

export default function BookingPage({ params }: BookingPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading, error } = usePropertyDetail(id);
  const property = data?.data;
  const createBookingMutation = useCreateBooking();

  const [startDate, setStartDate] = useState(
    () => getDefaultBookingDates().start
  );
  const [endDate, setEndDate] = useState(() => getDefaultBookingDates().end);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const isSubmitting = createBookingMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setErrorMessage('Tanggal Mulai dan Tanggal Berakhir wajib diisi');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    try {
      await createBookingMutation.mutateAsync({
        propertyId: id,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
      });

      setSuccessMessage('Permohonan sewa Anda berhasil dikirim!');
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err: unknown) {
      setErrorMessage(
        getApiErrorMessage(err) || 'Gagal mengirim permohonan sewa'
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 selection:bg-primary-500 selection:text-white antialiased">
        <Navbar />
        <div className="flex flex-grow items-center justify-center">
          <div className="font-mono text-sm text-secondary-500">
            MEMUAT DATA...
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 selection:bg-primary-500 selection:text-white antialiased">
        <Navbar />
        <div className="flex flex-grow items-center justify-center">
          <div className="text-center">
            <h2 className="mb-2 font-display text-2xl font-bold text-primary-900">
              Properti Tidak Ditemukan
            </h2>
            <Link
              href="/properties"
              className="mt-4 inline-flex min-h-11 items-center font-mono text-xs font-bold uppercase tracking-widest text-accent-700 hover:text-accent-800"
            >
              Kembali ke Daftar Properti
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const monthlyRent = property.price;
  const securityDeposit = property.price; // default to 1 month rent
  const totalInitialPayment = monthlyRent + securityDeposit;

  return (
    <div className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 selection:bg-primary-500 selection:text-white antialiased">
      <Navbar />

      <main className="flex-grow">
        <BookingDetailHero property={property} />

        <BookingForm
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          errorMessage={errorMessage}
          successMessage={successMessage}
          isSubmitting={isSubmitting}
          monthlyRent={monthlyRent}
          securityDeposit={securityDeposit}
          totalInitialPayment={totalInitialPayment}
          onSubmit={handleSubmit}
        />
      </main>

      <Footer />
    </div>
  );
}
