import { AccountStatusBar, AuthPromptCard } from '../components/AuthCard';
import { MaterialIcon } from '../components/MaterialIcon';
import { useApp } from '../context/AppContext';
import { VEHICLE_OPTIONS } from '../data/initialData';
import { BookingStatus } from '../types';

function StatusBadge({ status }: { status: BookingStatus }) {
  const { t } = useApp();

  if (status === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-container text-[14px] font-semibold px-3 py-1.5 rounded-full shrink-0">
        <MaterialIcon name="check_circle" className="text-[18px]" />
        <span>{t('स्वीकृत', 'Accepted', ' / ')}</span>
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-surface-container-high text-on-surface text-[14px] font-semibold px-3 py-1.5 rounded-full shrink-0">
        <MaterialIcon name="schedule" className="text-[18px]" />
        <span>{t('पर्खाइमा', 'Pending', ' / ')}</span>
      </span>
    );
  }
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 bg-secondary-container text-on-secondary-container text-[13px] font-medium px-2.5 py-1 rounded-full shrink-0">
        <MaterialIcon name="task_alt" className="text-[16px]" />
        <span>{t('सम्पन्न', 'Completed', ' / ')}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 bg-error-container text-on-error-container text-[13px] font-medium px-2.5 py-1 rounded-full shrink-0">
      <MaterialIcon name="cancel" className="text-[16px]" />
      <span>{status === 'rejected' ? t('अस्वीकृत', 'Rejected', ' / ') : t('रद्द गरिएको', 'Cancelled', ' / ')}</span>
    </span>
  );
}

function formatCreatedAt(ms: number): string {
  return new Date(ms).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MyBookingsPage() {
  const {
    authReady,
    user,
    bookingsLoading,
    passengerBookings,
    navigate,
    cancelBooking,
    completeBooking,
    t,
  } = useApp();

  const activeBookings = passengerBookings.filter(
    (b) => b.status === 'pending' || b.status === 'accepted'
  );
  const historyBookings = passengerBookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled' || b.status === 'rejected'
  );

  const latestBooking = passengerBookings[0];
  const showRejectedAlert = latestBooking?.status === 'rejected';

  const getVehicleLabel = (vehicleType: string) => {
    const v = VEHICLE_OPTIONS.find((opt) => opt.id === vehicleType) ?? VEHICLE_OPTIONS[0];
    return { label: t(v.nameNe, v.nameEn), icon: v.icon };
  };

  return (
    <div className="w-full max-w-lg lg:max-w-5xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Page Header + Book New Ride CTA */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] tracking-tight font-bold text-on-surface">
            {t('मेरा बुकिङहरू', 'My Bookings', ' / ')}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('book')}
          className="w-full sm:w-auto min-h-[52px] bg-primary hover:bg-primary-container text-on-primary text-[16px] font-semibold rounded-lg px-5 py-3 flex items-center justify-center gap-2 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
        >
          <MaterialIcon name="add_circle" />
          <span>{t('नयाँ बुकिङ', 'Book New Ride')}</span>
        </button>
      </section>

      {!authReady ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-on-surface-variant text-[16px]">
          {t('खाता जाँच हुँदैछ...', 'Checking account session...')}
        </div>
      ) : !user ? (
        <AuthPromptCard
          titleNe="आफ्ना बुकिङहरू हेर्न साइन इन गर्नुहोस्"
          titleEn="Sign in to View My Bookings"
          subtitleNe="तपाईंको खातामा भएका हालका र पुराना सबै बुकिङहरू यहाँ सुरक्षित रूपमा देखिन्छन्।"
          subtitleEn="Sign in to view your live active rides and complete booking history from any device."
        />
      ) : (
        <>
          <AccountStatusBar />

          {showRejectedAlert && latestBooking && (
            <div
              role="status"
              className="bg-error-container border border-error/30 text-on-error-container rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <MaterialIcon name="cancel" className="text-error mt-0.5 shrink-0" />
                <div>
                  <p className="text-[16px] font-semibold">
                    {t('बुकिङ अस्वीकृत भयो', 'Booking Rejected')} ({latestBooking.bookingCode})
                  </p>
                  <p className="text-[14px]">
                    {t(
                      'चालकले यो अनुरोध अस्वीकार गर्नुभएको छ। कृपया अर्को सवारी बुक गर्नुहोस्।',
                      'The driver rejected this request. You can book another ride anytime.'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('book')}
                className="px-4 py-2 rounded-lg bg-error text-on-error text-[14px] font-semibold shrink-0 cursor-pointer"
              >
                {t('फेरि बुक गर्नुहोस्', 'Book Again')}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Current Bookings */}
            <section aria-labelledby="current-booking-heading" className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 id="current-booking-heading" className="text-[22px] leading-[30px] font-semibold text-on-surface">
                  {t('हालको बुकिङ', 'Current Booking', ' / ')}
                </h2>
                {activeBookings.length > 0 && (
                  <span className="text-[13px] font-semibold text-primary tabular-nums">
                    {activeBookings.length} {t('सक्रिय', 'Active')}
                  </span>
                )}
              </div>

              {bookingsLoading ? (
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-on-surface-variant text-[16px]">
                  {t('बुकिङहरू लोड हुँदैछन्...', 'Loading bookings...')}
                </div>
              ) : activeBookings.length === 0 ? (
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-center space-y-3">
                  <p className="text-[16px] text-on-surface-variant">
                    {t('हाल कुनै सक्रिय बुकिङ छैन।', 'No active booking right now.')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('book')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary text-[14px] font-semibold cursor-pointer"
                  >
                    <MaterialIcon name="electric_rickshaw" className="text-[18px]" />
                    <span>{t('गाडी बुक गर्नुहोस्', 'Book a Ride')}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 space-y-5"
                    >
                      <div className="flex items-center justify-between gap-3 border-b border-outline-variant pb-4">
                        <div>
                          <span className="text-[13px] font-medium text-on-surface-variant block">
                            {t('बुकिङ नं.', 'Booking ID')}
                          </span>
                          <span className="text-[20px] leading-[28px] text-on-surface font-bold tabular-nums">
                            {booking.bookingCode}
                          </span>
                        </div>
                        <StatusBadge status={booking.status} />
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <MaterialIcon name="trip_origin" className="text-primary mt-0.5 shrink-0" />
                          <div>
                            <span className="text-[13px] font-medium text-on-surface-variant block">
                              {t('चढ्ने स्थान', 'Pickup')}
                            </span>
                            <p className="text-[18px] leading-[26px] font-semibold text-on-surface">
                              {booking.pickup}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <MaterialIcon name="location_on" className="text-tertiary mt-0.5 shrink-0" />
                          <div>
                            <span className="text-[13px] font-medium text-on-surface-variant block">
                              {t('पुग्ने स्थान', 'Destination')}
                            </span>
                            <p className="text-[18px] leading-[26px] font-semibold text-on-surface">
                              {booking.destination}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 bg-surface-container-low rounded-lg p-3.5 border border-outline-variant">
                        <div>
                          <span className="text-[13px] font-medium text-on-surface-variant block">
                            {t('सवारी प्रकार', 'Vehicle Type')}
                          </span>
                          <div className="flex items-center gap-1.5 mt-1">
                            <MaterialIcon
                              name={getVehicleLabel(booking.vehicleType).icon}
                              className="text-primary text-[20px]"
                            />
                            <span className="text-[14px] font-semibold text-on-surface">
                              {getVehicleLabel(booking.vehicleType).label}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[13px] font-medium text-on-surface-variant block">
                            {t('अनुमानित भाडा', 'Estimated Fare')}
                          </span>
                          <span className="text-[20px] leading-[28px] text-primary font-bold mt-1 block tabular-nums">
                            रु. {booking.fare}
                          </span>
                        </div>
                      </div>

                      {booking.status === 'accepted' && booking.driverName ? (
                        <div className="border-t border-outline-variant pt-4 space-y-4">
                          <h3 className="text-[16px] font-semibold text-on-surface">
                            {t('चालकको विवरण', 'Driver Assigned', ' / ')}
                          </h3>
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                              <MaterialIcon name="person" className="text-[28px]" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[18px] leading-[26px] font-semibold text-on-surface truncate">
                                {booking.driverName}
                              </p>
                              <p className="text-[14px] text-on-surface-variant truncate">
                                {booking.driverVehicle}
                              </p>
                              {booking.driverPhone && (
                                <p className="text-[16px] text-on-surface-variant tabular-nums">
                                  {booking.driverPhone}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {booking.driverPhone && (
                              <a
                                href={`tel:${booking.driverPhone.replace(/[^+\d]/g, '')}`}
                                className="w-full min-h-[54px] bg-primary hover:bg-primary-container text-on-primary text-[16px] font-semibold rounded-lg px-5 py-3.5 flex items-center justify-center gap-2.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                              >
                                <MaterialIcon name="call" />
                                <span>{t('चालकलाई फोन गर्नुहोस्', 'Call Driver')}</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => void completeBooking(booking.id)}
                              className="w-full min-h-[54px] bg-surface-container-low hover:bg-surface-container border border-outline-variant text-on-surface text-[16px] font-semibold rounded-lg px-4 py-3 flex items-center justify-center gap-2 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                            >
                              <MaterialIcon name="task_alt" className="text-primary" />
                              <span>{t('यात्रा सम्पन्न भयो', 'Mark Completed')}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-t border-outline-variant pt-4 space-y-3">
                          <p className="text-[15px] text-on-surface-variant">
                            {t(
                              'नजिकको चालकले तपाईंको अनुरोध हेर्दै हुनुहुन्छ।',
                              'Waiting for a nearby driver to accept your ride request.'
                            )}
                          </p>
                          <button
                            type="button"
                            onClick={() => void cancelBooking(booking.id)}
                            className="w-full min-h-[48px] px-4 py-2.5 rounded-lg border border-error text-error text-[15px] font-semibold flex items-center justify-center gap-2 hover:bg-error-container/50 transition-colors cursor-pointer"
                          >
                            <MaterialIcon name="cancel" className="text-[20px]" />
                            <span>{t('बुकिङ रद्द गर्नुहोस्', 'Cancel Booking')}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Booking History + Helpline Column */}
            <div className="lg:col-span-5 space-y-6">
              <section aria-labelledby="booking-history-heading" className="space-y-3">
                <h2 id="booking-history-heading" className="text-[22px] leading-[30px] font-semibold text-on-surface">
                  {t('पुराना बुकिङहरू', 'Booking History', ' / ')}
                </h2>
                {historyBookings.length === 0 ? (
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 text-[15px] text-on-surface-variant">
                    {t('अहिलेसम्म कुनै पूरा वा रद्द गरिएको बुकिङ छैन।', 'No completed, rejected, or cancelled rides yet.')}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {historyBookings.map((item) => {
                      const vInfo = getVehicleLabel(item.vehicleType);
                      return (
                        <article
                          key={item.id}
                          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[14px] font-semibold text-on-surface-variant tabular-nums">
                              {item.bookingCode} · {formatCreatedAt(item.createdAtMs)}
                            </span>
                            <StatusBadge status={item.status} />
                          </div>
                          <div className="space-y-1.5">
                            <p className="text-[16px] text-on-surface font-semibold">
                              {item.pickup} → {item.destination}
                            </p>
                            <p className="text-[13px] font-medium text-on-surface-variant">{vInfo.label}</p>
                            {item.driverName && (
                              <p className="text-[13px] text-on-surface-variant">
                                {t('चालक', 'Driver')}: {item.driverName}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between border-t border-outline-variant pt-3">
                            <span className="text-[13px] font-medium text-on-surface-variant">
                              {item.status === 'completed'
                                ? t('जम्मा भाडा', 'Total Fare')
                                : t('अनुमानित भाडा', 'Estimated Fare')}
                            </span>
                            <span
                              className={`text-[18px] font-bold tabular-nums ${
                                item.status === 'completed' ? 'text-on-surface' : 'text-on-surface-variant'
                              }`}
                            >
                              रु. {item.fare}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Helpline Support Banner */}
              <section
                aria-label="Helpline Support"
                className="bg-surface-container-low border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <MaterialIcon name="support_agent" className="text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[16px] font-semibold text-on-surface">
                      {t('सहायता चाहियो?', 'Need Help?')}
                    </p>
                    <p className="text-[15px] text-on-surface-variant tabular-nums">
                      Call Dispatch · +977-1-6600123
                    </p>
                  </div>
                </div>
                <a
                  href="tel:+97716600123"
                  className="min-h-[44px] px-4 py-2 bg-surface-container-lowest border border-outline-variant text-primary text-[14px] font-semibold rounded-lg flex items-center justify-center shrink-0 hover:bg-surface-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {t('फोन', 'Call')}
                </a>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
