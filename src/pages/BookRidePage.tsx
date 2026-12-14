import React, { useState } from 'react';
import { AccountStatusBar, AuthPromptCard } from '../components/AuthCard';
import { MaterialIcon } from '../components/MaterialIcon';
import { useApp } from '../context/AppContext';
import { VEHICLE_OPTIONS, VILLAGE_STOPS } from '../data/initialData';
import { Booking, VehicleType } from '../types';

export function BookRidePage() {
  const { authReady, user, createBooking, navigate, t } = useApp();

  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('auto');
  const [passengers, setPassengers] = useState(1);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ pickup?: string; destination?: string; phone?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedVehicle = VEHICLE_OPTIONS.find((v) => v.id === vehicleType) ?? VEHICLE_OPTIONS[0];
  const extraPassengers = Math.max(0, passengers - 1);
  const totalFare = selectedVehicle.baseFare + extraPassengers * 30;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { pickup?: string; destination?: string; phone?: string } = {};

    if (!pickup.trim()) {
      nextErrors.pickup = t('कृपया चढ्ने ठाउँ लेख्नुहोस्।', 'Please enter your pickup location.');
    }
    if (!destination.trim()) {
      nextErrors.destination = t('कृपया जाने ठाउँ लेख्नुहोस्।', 'Please enter your destination.');
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      nextErrors.phone = t('कृपया मान्य फोन नम्बर लेख्नुहोस्।', 'Please enter a valid phone number.');
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await createBooking({
        pickup,
        destination,
        vehicleType,
        passengers,
        phone,
        fare: totalFare,
      });
      setConfirmedBooking(booking);
      setPickup('');
      setDestination('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save booking.';
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-lg lg:max-w-5xl mx-auto px-6 py-5 pb-12 space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-[28px] leading-[36px] tracking-tight font-bold text-on-surface">
            {t('सवारी बुक गर्नुहोस्', 'Book a Ride')}
          </h1>
          <p className="text-[16px] leading-[24px] text-on-surface-variant mt-1">
            {t('छिटो र भरपर्दो ग्रामीण यातायात सेवा', 'Fast & reliable rural transport')}
          </p>
        </div>

        {authReady && user && <AccountStatusBar />}
      </div>

      {!authReady ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-on-surface-variant text-[16px]">
          {t('खाता जाँच हुँदैछ...', 'Checking account session...')}
        </div>
      ) : !user ? (
        <AuthPromptCard
          titleNe="गाडी बुक गर्न साइन इन गर्नुहोस्"
          titleEn="Sign in to Book a Ride"
          subtitleNe="तपाईंको बुकिङ सुरक्षित रूपमा राख्न र चालकबाट लाइभ अपडेट पाउन साइन इन आवश्यक छ।"
          subtitleEn="Sign in so your ride bookings sync across devices and receive real-time driver updates."
        />
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Pickup Location */}
            <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant">
              <label htmlFor="pickupLocation" className="block text-[16px] font-semibold text-on-surface mb-2">
                {t('चढ्ने ठाउँ', 'Pickup Location', ' / ')}
              </label>
              <div className="relative flex items-center">
                <MaterialIcon name="my_location" filled className="absolute left-3.5 text-primary pointer-events-none" />
                <input
                  id="pickupLocation"
                  name="pickupLocation"
                  type="text"
                  maxLength={160}
                  value={pickup}
                  onChange={(e) => {
                    setPickup(e.target.value);
                    if (errors.pickup) setErrors((prev) => ({ ...prev, pickup: undefined }));
                  }}
                  placeholder="उदा. बजार चोक, वडा नं. ४ • e.g. Bazaar Chowk"
                  className="w-full h-14 pl-11 pr-4 bg-surface-container-lowest text-on-surface text-[16px] border border-outline rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-variant/70"
                />
              </div>
              {errors.pickup ? (
                <p className="text-[13px] font-medium text-error mt-1.5">{errors.pickup}</p>
              ) : (
                <p className="text-[13px] font-medium text-on-surface-variant mt-1.5">
                  {t('तपाईं अहिले भएको ठाउँ वा नजिकको चोक लेख्नुहोस्', 'Enter your current chowk or landmark')}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {VILLAGE_STOPS.slice(0, 3).map((stop) => (
                  <button
                    key={stop}
                    type="button"
                    onClick={() => {
                      setPickup(stop);
                      if (errors.pickup) setErrors((prev) => ({ ...prev, pickup: undefined }));
                    }}
                    className="text-[12px] font-medium px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  >
                    {stop.split('•')[0].trim()}
                  </button>
                ))}
              </div>
            </div>

            {/* Destination Location */}
            <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant">
              <label htmlFor="destinationLocation" className="block text-[16px] font-semibold text-on-surface mb-2">
                {t('जाने ठाउँ', 'Destination Location', ' / ')}
              </label>
              <div className="relative flex items-center">
                <MaterialIcon name="location_on" filled className="absolute left-3.5 text-tertiary pointer-events-none" />
                <input
                  id="destinationLocation"
                  name="destinationLocation"
                  type="text"
                  maxLength={160}
                  value={destination}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    if (errors.destination) setErrors((prev) => ({ ...prev, destination: undefined }));
                  }}
                  placeholder="उदा. स्वास्थ्य चौकी, बसपार्क • e.g. Health Post"
                  className="w-full h-14 pl-11 pr-4 bg-surface-container-lowest text-on-surface text-[16px] border border-outline rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-variant/70"
                />
              </div>
              {errors.destination ? (
                <p className="text-[13px] font-medium text-error mt-1.5">{errors.destination}</p>
              ) : (
                <p className="text-[13px] font-medium text-on-surface-variant mt-1.5">
                  {t('तपाईं पुग्न चाहेको गन्तव्य स्थान लेख्नुहोस्', 'Enter the destination stop you want to reach')}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {VILLAGE_STOPS.slice(1, 4).map((stop) => (
                  <button
                    key={stop}
                    type="button"
                    onClick={() => {
                      setDestination(stop);
                      if (errors.destination) setErrors((prev) => ({ ...prev, destination: undefined }));
                    }}
                    className="text-[12px] font-medium px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  >
                    {stop.split('•')[0].trim()}
                  </button>
                ))}
              </div>
            </div>

            {/* Select Vehicle */}
            <div>
              <span className="block text-[16px] font-semibold text-on-surface mb-2.5">
                {t('गाडी छान्नुहोस्', 'Select Vehicle', ' / ')}
              </span>
              <div role="radiogroup" aria-label="Select Vehicle" className="grid grid-cols-1 gap-3">
                {VEHICLE_OPTIONS.map((option) => {
                  const isSelected = vehicleType === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setVehicleType(option.id)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer ${
                        isSelected
                          ? 'border-2 border-primary bg-secondary-container/40'
                          : 'border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface-container-low text-on-surface'
                          }`}
                        >
                          <MaterialIcon name={option.icon} filled={isSelected} />
                        </div>
                        <div>
                          <div className="text-[18px] leading-[26px] font-semibold text-on-surface">
                            {t(option.nameNe, option.nameEn, ' / ')}
                          </div>
                          <div className="text-[13px] font-medium text-on-surface-variant">
                            {t(option.descNe, option.descEn, ' · ')}
                          </div>
                        </div>
                      </div>
                      <MaterialIcon
                        name={isSelected ? 'check_circle' : 'radio_button_unchecked'}
                        filled={isSelected}
                        className={isSelected ? 'text-primary' : 'text-outline-variant'}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Details & Confirmation Column */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            {/* Number of Passengers */}
            <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label htmlFor="passengerCount" className="block text-[16px] font-semibold text-on-surface">
                    {t('यात्रु संख्या', 'Number of Passengers', ' / ')}
                  </label>
                  <p className="text-[13px] font-medium text-on-surface-variant mt-0.5">
                    {t('कति जना यात्रा गर्दै हुनुहुन्छ?', 'How many people are travelling?')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease passengers"
                    onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                    disabled={passengers <= 1}
                    className="w-12 h-12 rounded-lg border border-outline bg-surface-container-lowest text-on-surface flex items-center justify-center hover:bg-surface-container-low active:bg-surface-container disabled:opacity-40 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <MaterialIcon name="remove" />
                  </button>
                  <span
                    id="passengerCount"
                    aria-live="polite"
                    className="text-[22px] leading-[30px] font-semibold text-on-surface w-8 text-center select-none tabular-nums"
                  >
                    {passengers}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase passengers"
                    onClick={() => setPassengers((p) => Math.min(8, p + 1))}
                    disabled={passengers >= 8}
                    className="w-12 h-12 rounded-lg border border-primary bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container disabled:opacity-40 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <MaterialIcon name="add" />
                  </button>
                </div>
              </div>
            </div>

            {/* Phone Number */}
            <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant">
              <label htmlFor="phoneNumber" className="block text-[16px] font-semibold text-on-surface mb-2">
                {t('फोन नम्बर', 'Phone Number', ' / ')}
              </label>
              <div className="relative flex items-center">
                <MaterialIcon name="call" filled className="absolute left-3.5 text-primary pointer-events-none" />
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  inputMode="numeric"
                  maxLength={20}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="98XXXXXXXX"
                  className="w-full h-14 pl-11 pr-4 bg-surface-container-lowest text-on-surface text-[18px] border border-outline rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-variant/70 tabular-nums"
                />
              </div>
              {errors.phone ? (
                <p className="text-[13px] font-medium text-error mt-1.5">{errors.phone}</p>
              ) : (
                <p className="text-[13px] font-medium text-on-surface-variant mt-1.5">
                  {t('ड्राइभरले तपाईंलाई सम्पर्क गर्न यही नम्बरमा फोन गर्नुहुनेछ', 'The driver will call this number to reach you')}
                </p>
              )}
            </div>

            {/* Estimated Fare Summary Box */}
            <div className="bg-secondary-container/60 border border-primary/30 p-5 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <MaterialIcon name="payments" filled className="text-primary shrink-0" />
                <div>
                  <p className="text-[16px] font-semibold text-on-secondary-fixed">
                    {t('अनुमानित भाडा', 'Estimated Fare', ' / ')}:{' '}
                    <span className="font-bold tabular-nums">रु. {totalFare}</span>
                  </p>
                  <p className="text-[13px] font-medium text-on-secondary-fixed-variant">
                    {t('दूरी अनुसार भाडा तय हुनेछ', 'Fare may vary by distance')}
                  </p>
                </div>
              </div>
            </div>

            {submitError && (
              <div role="alert" className="bg-error-container text-on-error-container rounded-lg p-3 text-[14px] font-medium">
                {submitError}
              </div>
            )}

            {/* Confirm Booking Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[56px] bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[18px] font-semibold rounded-xl flex items-center justify-center gap-2.5 px-6 py-3.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
              >
                <MaterialIcon name="check_circle" filled />
                <span>
                  {submitting
                    ? t('पठाउँदैछ...', 'Sending Booking...')
                    : t('बुकिङ पक्का गर्नुहोस्', 'Confirm Booking', ' / ')}
                </span>
              </button>
              <p className="text-[13px] font-medium text-on-surface-variant text-center mt-3 flex items-center justify-center gap-1.5">
                <MaterialIcon name="verified_user" className="text-primary text-[18px]" />
                <span>
                  {t(
                    'कुनै अग्रिम शुल्क लाग्दैन। चालकलाई सिधै तिर्नुहोस्।',
                    'No advance payment required. Pay driver directly.'
                  )}
                </span>
              </p>
            </div>

            {/* Inline Confirmation Banner */}
            {confirmedBooking && (
              <div
                role="status"
                aria-live="polite"
                className="bg-primary-container text-on-primary-container p-5 rounded-xl border border-primary space-y-3"
              >
                <div className="flex items-start gap-3">
                  <MaterialIcon name="task_alt" filled className="shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-[18px] font-semibold">
                      {t('बुकिङ अनुरोध पठाइयो!', 'Booking Request Sent!')} ({confirmedBooking.bookingCode})
                    </h2>
                    <p className="text-[15px] mt-1 opacity-95">
                      {t(
                        'नजिकको ड्राइभरले तपाईंको फोन नम्बरमा छिट्टै सम्पर्क गर्नुहुनेछ।',
                        'Your booking is now live. A nearby driver can accept it from the Driver Dashboard.'
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('bookings')}
                    className="px-4 py-2 rounded-lg bg-on-primary text-primary text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    {t('मेरा बुकिङहरू हेर्नुहोस्', 'View My Bookings')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
