import React, { useState } from 'react';
import { AuthPromptCard } from '../components/AuthCard';
import { MaterialIcon } from '../components/MaterialIcon';
import { useApp } from '../context/AppContext';

const FAQ_ITEMS = [
  {
    qNe: 'भाडा कसरी तय हुन्छ?',
    qEn: 'How is the auto fare calculated?',
    a: 'Fares are fixed based on distance between village stops. You always see the exact amount before confirming your ride.',
  },
  {
    qNe: 'इन्टरनेट बिना बुक गर्न मिल्छ?',
    qEn: 'Can I book without internet?',
    a: 'Yes! Call our 24/7 helpline at +977-9800000000 and our local dispatch team will book an auto for you.',
  },
  {
    qNe: 'भाडा कसरी तिर्ने?',
    qEn: 'How do I pay for my ride?',
    a: 'You can pay directly in cash to the driver at the end of your trip.',
  },
];

export function ContactHelpPage() {
  const { user, submitSupportReport, supportReports, t } = useApp();

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || !description.trim()) {
      setErrorMsg(
        t(
          'कृपया मान्य फोन नम्बर र समस्याको विवरण लेख्नुहोस्।',
          'Please enter a valid phone number and describe your issue.'
        )
      );
      setSubmittedSuccess(false);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      await submitSupportReport(phone, description);
      setSubmittedSuccess(true);
      setPhone('');
      setDescription('');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to send report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md lg:max-w-6xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-8">
      {/* Page Header */}
      <section className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 self-start bg-secondary-container text-on-secondary-container px-3 py-1.5 rounded-full">
          <MaterialIcon name="support_agent" filled className="text-[18px]" />
          <span className="text-[13px] font-semibold">
            {t('२४ सै घण्टा सहयोग', '24/7 Rural Support')}
          </span>
        </div>
        <h1 className="text-[28px] leading-[36px] tracking-tight font-bold text-on-background">
          {t('सम्पर्क र सहयोग', 'Contact & Help')}
        </h1>
        <p className="text-[16px] leading-[24px] text-on-surface-variant">
          {t(
            'दैनिक गाउँले यात्राको लागि सरल गाइड र तुरुन्त हेल्पलाइन।',
            'Simple guide, instant helpline, and support for your daily village auto rides.'
          )}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Direct Contact + How to Use */}
        <div className="lg:col-span-5 space-y-6">
          <section
            aria-labelledby="direct-contact-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="direct-contact-heading" className="text-[20px] leading-[28px] font-semibold text-on-surface">
                  {t('सिधा सम्पर्क र सहयोग केन्द्र', 'Direct Contact & Support')}
                </h2>
                <p className="text-[14px] font-semibold text-on-surface-variant">
                  सिधा सम्पर्क र सहयोग केन्द्र
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                <MaterialIcon name="call" />
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
              <span className="text-[13px] font-medium text-on-surface-variant">
                Toll-Free / Rural Dispatch Helpline
              </span>
              <a
                href="tel:+9779800000000"
                className="text-[22px] leading-[30px] font-semibold text-primary tracking-tight hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded tabular-nums"
              >
                +977-9800000000
              </a>
            </div>

            <a
              href="tel:+9779800000000"
              className="w-full min-h-[52px] bg-primary hover:bg-primary-container text-on-primary text-[16px] font-semibold rounded-lg px-4 py-3 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150"
            >
              <MaterialIcon name="phone_in_talk" />
              <span>{t('सहयोगको लागि फोन गर्नुहोस्', 'Call Support')}</span>
            </a>
          </section>

          <section aria-labelledby="how-to-use-heading" className="flex flex-col gap-3">
            <div>
              <h2 id="how-to-use-heading" className="text-[20px] leading-[28px] font-semibold text-on-background">
                {t('सेवा कसरी प्रयोग गर्ने', 'How to Use')}
              </h2>
              <p className="text-[16px] text-on-surface-variant">
                Three easy steps to book your auto ride.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container text-[18px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  1
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                    Enter Pickup &amp; Drop
                  </h3>
                  <p className="text-[14px] font-semibold text-primary">पिकअप र गन्तव्य स्थान राख्नुहोस्</p>
                  <p className="text-[15px] text-on-surface-variant">
                    Select your village chowk or landmark and where you want to go.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container text-[18px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  2
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                    Confirm Ride &amp; Fare
                  </h3>
                  <p className="text-[14px] font-semibold text-primary">सवारी र भाडा निश्चित गर्नुहोस्</p>
                  <p className="text-[15px] text-on-surface-variant">
                    Check the fixed local fare upfront and tap to confirm your auto.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container text-[18px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  3
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                    Ride &amp; Pay Cash
                  </h3>
                  <p className="text-[14px] font-semibold text-primary">यात्रा गर्नुहोस् र नगद तिर्नुहोस्</p>
                  <p className="text-[15px] text-on-surface-variant">
                    Reach your destination safely and pay the driver directly in cash.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Report a Problem + FAQ */}
        <div className="lg:col-span-7 space-y-6">
          <section
            aria-labelledby="report-problem-heading"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-5"
          >
            <div>
              <h2 id="report-problem-heading" className="text-[20px] leading-[28px] font-semibold text-on-surface">
                {t('समस्या रिपोर्ट गर्नुहोस्', 'Report a Problem')}
              </h2>
              <p className="text-[16px] text-on-surface-variant">
                Tell us if you faced any issue with a ride, fare, or driver.
              </p>
            </div>

            {!user ? (
              <AuthPromptCard
                titleNe="रिपोर्ट पठाउन साइन इन गर्नुहोस्"
                titleEn="Sign in to Send a Report"
                subtitleNe="तपाईंको समस्या सुरक्षित रूपमा दर्ता गर्न Google बाट साइन इन गर्नुहोस्।"
                subtitleEn="Sign in with Google so our dispatch team can follow up on your report."
              />
            ) : (
              <form onSubmit={(e) => void handleReportSubmit(e)} noValidate className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone-input" className="text-[16px] font-semibold text-on-surface">
                    {t('फोन नम्बर', 'Phone Number')}
                  </label>
                  <input
                    id="phone-input"
                    name="phone"
                    type="tel"
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full min-h-[52px] bg-surface-container-lowest border border-outline rounded-lg px-3.5 py-2.5 text-[16px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary tabular-nums"
                  />
                  <span className="text-[13px] font-medium text-on-surface-variant">
                    We will call you back on this number.
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="problem-input" className="text-[16px] font-semibold text-on-surface">
                    {t('समस्याको विवरण', 'Problem Description')}
                  </label>
                  <textarea
                    id="problem-input"
                    name="description"
                    rows={4}
                    maxLength={1000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write your issue here... / आफ्नो समस्या यहाँ लेख्नुहोस्..."
                    className="w-full bg-surface-container-lowest border border-outline rounded-lg px-3.5 py-2.5 text-[16px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>

                {errorMsg && <p className="text-[14px] font-medium text-error">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[52px] bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[16px] font-semibold rounded-lg px-4 py-3 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
                >
                  <MaterialIcon name="send" />
                  <span>{submitting ? t('पठाउँदैछ...', 'Sending...') : t('पठाउनुहोस्', 'Send Report')}</span>
                </button>

                {submittedSuccess && (
                  <div
                    role="status"
                    className="bg-secondary-container text-on-secondary-container rounded-lg p-3 text-[14px] font-semibold flex items-center gap-2"
                  >
                    <MaterialIcon name="check_circle" />
                    <span>
                      {t(
                        'तपाईंको रिपोर्ट प्राप्त भयो। हाम्रो टोलीले छिट्टै सम्पर्क गर्नेछ।',
                        'Report received! Our team will contact you soon.'
                      )}
                    </span>
                  </div>
                )}

                {supportReports.length > 0 && (
                  <div className="pt-2 border-t border-outline-variant space-y-2">
                    <p className="text-[13px] font-semibold text-on-surface-variant">
                      {t('पठाइएका रिपोर्टहरू', 'Recent Submitted Reports')} ({supportReports.length})
                    </p>
                    <div className="space-y-1.5">
                      {supportReports.slice(0, 3).map((rpt) => (
                        <div
                          key={rpt.id}
                          className="text-[13px] bg-surface-container-low rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <span className="truncate text-on-surface">{rpt.description}</span>
                          <span className="text-on-surface-variant shrink-0 tabular-nums">
                            {new Date(rpt.createdAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            )}
          </section>

          {/* Frequently Asked Questions */}
          <section aria-labelledby="faq-heading" className="flex flex-col gap-3">
            <h2 id="faq-heading" className="text-[20px] leading-[28px] font-semibold text-on-background">
              {t('बारम्बार सोधिने प्रश्नहरू', 'Frequently Asked Questions')}
            </h2>

            <div className="flex flex-col gap-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.qEn}
                    className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset cursor-pointer"
                    >
                      <span className="text-[18px] leading-[26px] font-semibold text-on-surface">
                        {t(item.qNe, item.qEn)}
                      </span>
                      <MaterialIcon
                        name="expand_more"
                        className={`text-primary shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-[16px] text-on-surface-variant border-t border-outline-variant pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
