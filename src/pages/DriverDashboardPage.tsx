import React, { useState } from 'react';
import { AccountStatusBar, AuthPromptCard } from '../components/AuthCard';
import { MaterialIcon } from '../components/MaterialIcon';
import { useApp } from '../context/AppContext';
import { VEHICLE_OPTIONS } from '../data/initialData';
import { VehicleType } from '../types';

const DRIVER_AVATAR_SRC = '/src/assets/images/driver_portrait_1797250585876.jpg';

export function DriverDashboardPage() {
  const {
    authReady,
    user,
    driverProfile,
    registerAsDriver,
    toggleDriverOnline,
    pendingDriverRequests,
    driverHandledRides,
    acceptBooking,
    rejectBooking,
    completeBooking,
    todaysEarnings,
    t,
  } = useApp();

  const [avatarError, setAvatarError] = useState(false);

  // Driver onboarding form state
  const [driverName, setDriverName] = useState(user?.displayName ?? '');
  const [driverPhone, setDriverPhone] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('auto');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);

  const handleRegisterDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = (driverName || user?.displayName || '').trim();
    const digits = driverPhone.replace(/\D/g, '');
    if (!cleanName || digits.length < 7 || vehiclePlate.trim().length < 2) {
      setRegError(
        t(
          'कृपया पूरा नाम, मान्य फोन नम्बर र गाडी नम्बर लेख्नुहोस्।',
          'Please enter your full name, valid phone number, and vehicle plate number.'
        )
      );
      return;
    }
    setRegError(null);
    setRegistering(true);
    try {
      await registerAsDriver({
        displayName: cleanName,
        vehicleType,
        vehiclePlate,
        phone: driverPhone,
      });
    } catch (error) {
      setRegError(error instanceof Error ? error.message : 'Driver registration failed.');
    } finally {
      setRegistering(false);
    }
  };

  const runAction = async (bookingId: string, fn: (id: string) => Promise<void>) => {
    setBusyBookingId(bookingId);
    try {
      await fn(bookingId);
    } finally {
      setBusyBookingId(null);
    }
  };

  const activeAndRecentRequests = [
    ...pendingDriverRequests,
    ...driverHandledRides.filter((r) => r.status === 'accepted' || r.status === 'rejected'),
  ];
  const completedRides = driverHandledRides.filter((r) => r.status === 'completed');
  const pendingCount = pendingDriverRequests.length;

  const vehicleInfo = VEHICLE_OPTIONS.find((v) => v.id === driverProfile?.vehicleType);

  return (
    <div className="w-full max-w-2xl lg:max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-[28px] leading-[36px] tracking-tight font-bold text-on-background">
          {t('चालक ड्यासबोर्ड', 'Driver Dashboard')}
        </h1>
      </div>

      {!authReady ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-on-surface-variant text-[16px]">
          {t('खाता जाँच हुँदैछ...', 'Checking account session...')}
        </div>
      ) : !user ? (
        <AuthPromptCard
          titleNe="चालक ड्यासबोर्डको लागि साइन इन गर्नुहोस्"
          titleEn="Sign in for Driver Dashboard"
          subtitleNe="सवारी अनुरोधहरू हेर्न, स्वीकार वा अस्वीकार गर्न र कमाइ व्यवस्थापन गर्न चालक खाताबाट साइन इन गर्नुहोस्।"
          subtitleEn="Sign in with your driver account to receive live ride requests, accept or reject trips, and track earnings."
        />
      ) : !driverProfile ? (
        <div className="space-y-6 max-w-xl">
          <AccountStatusBar />
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-[20px] font-semibold text-on-surface">
                {t('चालक दर्ता गर्नुहोस्', 'Register Your Driver Profile')}
              </h2>
              <p className="text-[15px] text-on-surface-variant">
                {t(
                  'यात्रुको बुकिङ अनुरोध स्वीकार गर्न आफ्नो गाडी र सम्पर्क विवरण भर्नुहोस्।',
                  'Enter your vehicle details and phone number once to unlock live ride requests.'
                )}
              </p>
            </div>

            <form onSubmit={(e) => void handleRegisterDriver(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="driver-name" className="block text-[15px] font-semibold text-on-surface">
                  {t('चालकको नाम', 'Driver Full Name')}
                </label>
                <input
                  id="driver-name"
                  type="text"
                  maxLength={80}
                  value={driverName || user.displayName || ''}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="हरि प्रसाद गुरुङ / Hari Prasad Gurung"
                  className="w-full h-12 px-3.5 bg-surface-container-lowest border border-outline rounded-lg text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="driver-phone" className="block text-[15px] font-semibold text-on-surface">
                  {t('सम्पर्क फोन नम्बर', 'Driver Phone Number')}
                </label>
                <input
                  id="driver-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={20}
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full h-12 px-3.5 bg-surface-container-lowest border border-outline rounded-lg text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="driver-vehicle-type" className="block text-[15px] font-semibold text-on-surface">
                    {t('सवारी प्रकार', 'Vehicle Type')}
                  </label>
                  <select
                    id="driver-vehicle-type"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                    className="w-full h-12 px-3 bg-surface-container-lowest border border-outline rounded-lg text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {VEHICLE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {t(v.nameNe, v.nameEn)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="driver-plate" className="block text-[15px] font-semibold text-on-surface">
                    {t('सवारी नं. (प्लेट)', 'Vehicle Plate')}
                  </label>
                  <input
                    id="driver-plate"
                    type="text"
                    maxLength={40}
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    placeholder="बा २ ज १२३४"
                    className="w-full h-12 px-3.5 bg-surface-container-lowest border border-outline rounded-lg text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {regError && (
                <p className="text-[14px] font-medium text-error">{regError}</p>
              )}

              <button
                type="submit"
                disabled={registering}
                className="w-full min-h-[52px] bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[16px] font-semibold rounded-lg px-5 py-3 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MaterialIcon name="verified" />
                <span>
                  {registering
                    ? t('दर्ता हुँदैछ...', 'Activating Driver Account...')
                    : t('चालक खाता सक्रिय गर्नुहोस्', 'Activate Driver Account')}
                </span>
              </button>
            </form>
          </section>
        </div>
      ) : (
        <>
          <AccountStatusBar />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Driver Profile + Completed Rides */}
            <div className="lg:col-span-5 space-y-8">
              <section
                aria-label="Driver Profile"
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 space-y-5"
              >
                <div className="flex items-start gap-4">
                  {!avatarError ? (
                    <img
                      src={DRIVER_AVATAR_SRC}
                      alt="Rural auto driver portrait"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="w-20 h-20 rounded-xl object-cover border border-outline-variant shrink-0 bg-surface-container-low"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl border border-outline-variant shrink-0 bg-secondary-container text-on-secondary-container flex items-center justify-center">
                      <MaterialIcon name="person" filled className="text-[36px]" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded-full">
                      <MaterialIcon name="verified" filled className="text-[16px]" />
                      <span className="text-[13px] font-medium">
                        {t('प्रमाणित चालक', 'Verified Driver')}
                      </span>
                    </div>
                    <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">
                      {driverProfile.displayName}
                    </h2>
                    <p className="text-[16px] text-on-surface-variant flex items-center gap-1.5">
                      <MaterialIcon name={vehicleInfo?.icon ?? 'electric_rickshaw'} className="text-[18px] text-primary" />
                      <span>
                        {vehicleInfo?.nameEn ?? 'Auto Rickshaw'} - {driverProfile.vehiclePlate}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Large Availability Toggle Switch */}
                <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p id="availability-label" className="text-[18px] leading-[26px] font-semibold text-on-surface">
                      {driverProfile.isOnline
                        ? t('उपलब्ध छ', 'Available for Rides', ' / ')
                        : t('उपलब्ध छैन', 'Offline', ' / ')}
                    </p>
                    <p id="availability-sublabel" className="text-[13px] font-medium text-on-surface-variant">
                      {driverProfile.isOnline
                        ? t('नयाँ सवारी अनुरोधहरू प्राप्त भइरहेका छन्', 'Receiving new nearby ride requests')
                        : t('सवारी अनुरोधहरू हाल बन्द छन्', 'New ride requests are paused')}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={driverProfile.isOnline}
                    aria-labelledby="availability-label"
                    onClick={() => void toggleDriverOnline()}
                    className={`relative inline-flex h-9 w-16 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                      driverProfile.isOnline ? 'bg-primary' : 'bg-outline'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-8 w-8 transform rounded-full bg-on-primary transition duration-150 ${
                        driverProfile.isOnline ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </section>

              {/* Completed Rides Section */}
              <section aria-label="Completed Rides" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-[22px] leading-[30px] font-semibold text-on-background">
                    {t('सम्पन्न भएका सवारीहरू', 'Completed Rides', ' / ')}
                  </h2>
                  <div className="inline-flex items-center gap-2 bg-secondary-container text-on-secondary-container px-3.5 py-1.5 rounded-lg self-start sm:self-auto">
                    <MaterialIcon name="payments" className="text-[18px]" />
                    <span className="text-[16px] font-semibold tabular-nums">
                      {t('कमाइ', 'Earnings')}: रु. {todaysEarnings.toLocaleString()}
                    </span>
                  </div>
                </div>

                {completedRides.length === 0 ? (
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 text-[15px] text-on-surface-variant">
                    {t('अहिलेसम्म कुनै यात्रा सम्पन्न भएको छैन।', 'No completed rides yet.')}
                  </div>
                ) : (
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl divide-y divide-outline-variant">
                    {completedRides.map((ride) => (
                      <div key={ride.id} className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <MaterialIcon name="check_circle" className="text-primary mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[16px] text-on-surface font-medium truncate">
                              {ride.pickup} → {ride.destination}
                            </p>
                            <p className="text-[13px] font-medium text-on-surface-variant flex items-center gap-1 mt-0.5 tabular-nums">
                              <MaterialIcon name="schedule" className="text-[14px]" />
                              <span>
                                {ride.bookingCode} · {ride.passengers} {t('यात्रु', 'passengers')}
                              </span>
                            </p>
                          </div>
                        </div>
                        <span className="text-[18px] text-on-surface font-bold shrink-0 tabular-nums">
                          रु. {ride.fare}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Incoming Ride Requests */}
            <section aria-label="Incoming Ride Requests" className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[22px] leading-[30px] font-semibold text-on-background">
                  {t('नयाँ सवारी अनुरोधहरू', 'Incoming Ride Requests', ' / ')}
                </h2>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary text-on-primary text-[14px] font-semibold shrink-0 tabular-nums">
                  {pendingCount} {pendingCount === 1 ? 'New Request' : 'New Requests'}
                </span>
              </div>

              {!driverProfile.isOnline && (
                <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-3">
                  <p className="text-[15px] text-on-surface-variant">
                    {t(
                      'तपाईं हाल अफलाइन हुनुहुन्छ। नयाँ अनुरोध लिन उपलब्ध छ खोल्नुहोस्।',
                      'You are currently offline. Switch availability on to receive new requests.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => void toggleDriverOnline()}
                    className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold shrink-0 cursor-pointer"
                  >
                    {t('अनलाइन हुनुहोस्', 'Go Online')}
                  </button>
                </div>
              )}

              {activeAndRecentRequests.length === 0 ? (
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 text-center space-y-2">
                  <MaterialIcon name="electric_rickshaw" className="text-[36px] text-on-surface-variant" />
                  <p className="text-[17px] font-semibold text-on-surface">
                    {t('अहिले कुनै नयाँ सवारी अनुरोध छैन', 'No incoming ride requests right now')}
                  </p>
                  <p className="text-[15px] text-on-surface-variant">
                    {t(
                      'यात्रुले सवारी बुक गर्नेबित्तिकै यहाँ सिधै देखिनेछ।',
                      'As soon as a passenger books a ride, it will appear here in real time.'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeAndRecentRequests.map((req) => {
                    const isBusy = busyBookingId === req.id;
                    return (
                      <article
                        key={req.id}
                        className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant">
                          <span className="text-[14px] font-semibold text-on-surface-variant tabular-nums">
                            {req.bookingCode} · {t('अनुमानित भाडा', 'Estimated Fare')}
                          </span>
                          <span className="text-[20px] leading-[28px] text-primary font-bold tabular-nums">
                            रु. {req.fare} / NPR {req.fare}
                          </span>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <MaterialIcon name="location_on" className="text-primary mt-0.5 shrink-0" />
                            <div>
                              <p className="text-[13px] font-medium text-on-surface-variant">
                                {t('चढ्ने स्थान', 'Pickup')}
                              </p>
                              <p className="text-[16px] text-on-surface font-medium">{req.pickup}</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <MaterialIcon name="flag" className="text-tertiary mt-0.5 shrink-0" />
                            <div>
                              <p className="text-[13px] font-medium text-on-surface-variant">
                                {t('गन्तव्य', 'Destination')}
                              </p>
                              <p className="text-[16px] text-on-surface font-medium">{req.destination}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2">
                              <MaterialIcon name="group" className="text-on-surface-variant text-[18px]" />
                              <div>
                                <p className="text-[13px] font-medium text-on-surface-variant">
                                  {t('यात्रु', 'Passengers')}
                                </p>
                                <p className="text-[14px] font-semibold text-on-surface tabular-nums">
                                  {req.passengers} {t('जना', 'passengers')}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2">
                              <MaterialIcon name="call" className="text-on-surface-variant text-[18px]" />
                              <div className="min-w-0">
                                <p className="text-[13px] font-medium text-on-surface-variant">
                                  {t('फोन', 'Phone')}
                                </p>
                                <p className="text-[14px] font-semibold text-on-surface truncate tabular-nums">
                                  {req.passengerPhone}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {req.status === 'pending' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void runAction(req.id, acceptBooking)}
                              className="min-h-[52px] w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[16px] font-semibold rounded-lg px-4 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
                            >
                              <MaterialIcon name="check_circle" />
                              <span>{t('स्वीकार गर्नुहोस्', 'Accept', ' / ')}</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void runAction(req.id, rejectBooking)}
                              className="min-h-[52px] w-full flex items-center justify-center gap-2 bg-surface-container-lowest hover:bg-error-container disabled:opacity-60 text-error border-2 border-error text-[16px] font-semibold rounded-lg px-4 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
                            >
                              <MaterialIcon name="cancel" />
                              <span>{t('अस्वीकार गर्नुहोस्', 'Reject', ' / ')}</span>
                            </button>
                          </div>
                        )}

                        {req.status === 'accepted' && (
                          <div className="pt-2 space-y-2.5">
                            <div className="bg-secondary-container text-on-secondary-container rounded-lg px-4 py-3 flex items-center justify-center gap-2 text-[16px] font-semibold">
                              <MaterialIcon name="check_circle" />
                              <span>{t('स्वीकार गरियो', 'Ride Accepted', ' / ')}</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <a
                                href={`tel:${req.passengerPhone.replace(/[^+\d]/g, '')}`}
                                className="min-h-[46px] rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface text-[15px] font-semibold flex items-center justify-center gap-2"
                              >
                                <MaterialIcon name="call" className="text-primary text-[20px]" />
                                <span>{t('यात्रुलाई फोन', 'Call Passenger')}</span>
                              </a>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void runAction(req.id, completeBooking)}
                                className="min-h-[46px] rounded-lg bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <MaterialIcon name="task_alt" className="text-[20px]" />
                                <span>{t('यात्रा सम्पन्न', 'Complete Ride')}</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {req.status === 'rejected' && (
                          <div className="pt-2">
                            <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 flex items-center justify-center gap-2 text-[16px] font-semibold">
                              <MaterialIcon name="cancel" />
                              <span>{t('अस्वीकार गरियो', 'Ride Rejected', ' / ')}</span>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
