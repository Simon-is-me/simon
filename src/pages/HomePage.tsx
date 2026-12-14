import { useState } from 'react';
import { AccountStatusBar } from '../components/AuthCard';
import { MaterialIcon } from '../components/MaterialIcon';
import { useApp } from '../context/AppContext';

const HERO_IMAGE_SRC = '/src/assets/images/rural_auto_rickshaw_1797250584879.jpg';

export function HomePage() {
  const { navigate, t, lang, user } = useApp();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="w-full max-w-xl lg:max-w-6xl mx-auto px-6 py-6 md:py-10 flex flex-col gap-10">
      {user && <AccountStatusBar />}

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-[14px] font-semibold">
              <MaterialIcon name="verified_user" filled className="text-[18px]" />
              <span>{t('सुरक्षित र भरपर्दो', 'Safe & Reliable')}</span>
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-[28px] lg:text-[36px] leading-[36px] lg:leading-[44px] tracking-tight font-bold text-on-surface">
              {lang === 'en' ? (
                'Reliable Village Transport Service'
              ) : lang === 'ne' ? (
                'गाउँघरको भरपर्दो यातायात सेवा'
              ) : (
                <>
                  गाउँघरको भरपर्दो यातायात सेवा
                  <span className="block text-[18px] leading-[26px] text-on-surface-variant mt-1 font-normal">
                    (Reliable Village Transport Service)
                  </span>
                </>
              )}
            </h1>
            <p className="text-[16px] leading-[24px] text-on-surface-variant mt-1">
              {t(
                'सहज, सस्तो र समयमै गन्तव्यमा पुग्नको लागि स्थानीय अटो र सवारी सेवा।',
                'Easy, affordable, and timely local rides across your village.',
                ' '
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('book')}
            className="w-full lg:w-auto lg:self-start min-h-[52px] px-6 py-3.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[16px] font-semibold flex items-center justify-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
          >
            <MaterialIcon name="electric_rickshaw" className="text-[22px]" />
            <span>{t('गाडी बुक गर्नुहोस्', 'Book a Ride', ' / ')}</span>
          </button>
        </div>

        {/* Clean Rural Auto-Rickshaw Photo */}
        <div className="lg:col-span-6 w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low min-h-[208px] lg:min-h-[300px]">
          {!imgError ? (
            <img
              src={HERO_IMAGE_SRC}
              alt="Clean green and white electric auto-rickshaw on a rural paved road in Nepal with terraced hills"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-52 lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-52 lg:h-full flex flex-col items-center justify-center gap-2 p-6 bg-secondary-container/40 text-primary">
              <MaterialIcon name="electric_rickshaw" filled className="text-[48px]" />
              <p className="text-[16px] font-semibold text-center">
                {t('ग्रामीण अटो सेवा', 'Rural Electric Auto Service')}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Choose Your Role & How It Works */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Choose Your Role Section */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <h2 className="text-[22px] leading-[30px] font-semibold text-on-surface">
            {t('सेवा छान्नुहोस्', 'Choose Your Role')}
          </h2>
          <div className="flex flex-col gap-3">
            {/* Passenger Card */}
            <button
              type="button"
              onClick={() => navigate('book')}
              className="w-full p-5 rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-primary hover:bg-surface-container-low flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <MaterialIcon name="person" className="text-[26px]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[18px] leading-[26px] font-semibold text-on-surface">
                    {t('म यात्रु हुँ', 'I am a Passenger', ' / ')}
                  </span>
                  <span className="text-[16px] leading-[24px] text-on-surface-variant">
                    {t('गाडी खोज्नुहोस् र भाडा हेर्नुहोस्', 'Find a vehicle & check fare')}
                  </span>
                </div>
              </div>
              <MaterialIcon name="chevron_right" className="text-on-surface-variant shrink-0" />
            </button>

            {/* Driver Card */}
            <button
              type="button"
              onClick={() => navigate('driver')}
              className="w-full p-5 rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-primary hover:bg-surface-container-low flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-surface-container text-primary flex items-center justify-center shrink-0">
                  <MaterialIcon name="badge" className="text-[26px]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[18px] leading-[26px] font-semibold text-on-surface">
                    {t('म चालक हुँ', 'I am a Driver', ' / ')}
                  </span>
                  <span className="text-[16px] leading-[24px] text-on-surface-variant">
                    {t('यात्रुको अनुरोध स्वीकार गर्नुहोस्', 'Accept nearby passenger requests')}
                  </span>
                </div>
              </div>
              <MaterialIcon name="chevron_right" className="text-on-surface-variant shrink-0" />
            </button>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <h2 className="text-[22px] leading-[30px] font-semibold text-on-surface">
            {t('कसरी प्रयोग गर्ने', 'How It Works', ' / ')}
          </h2>
          <div className="flex flex-col gap-3">
            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary text-on-primary text-[16px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                1
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  {t('स्थान छान्नुहोस्', 'Select Location')}
                </h3>
                <p className="text-[16px] leading-[24px] text-on-surface-variant">
                  {t('आफ्नो जाने र आउने ठाउँ छान्नुहोस्।', 'Choose your pickup and drop-off points.', ' ')}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary text-on-primary text-[16px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                2
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  {t('गाडी बुक गर्नुहोस्', 'Confirm Ride')}
                </h3>
                <p className="text-[16px] leading-[24px] text-on-surface-variant">
                  {t('तोकिएको भाडा हेरेर बुक गर्नुहोस्।', 'View clear fare and confirm your auto.', ' ')}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary text-on-primary text-[16px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                3
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  {t('सुरक्षित यात्रा', 'Safe Journey')}
                </h3>
                <p className="text-[16px] leading-[24px] text-on-surface-variant">
                  {t('नजिकको चालक तुरुन्तै आउनेछन्।', 'Nearby driver arrives right at your spot.', ' ')}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Emergency Contact Banner */}
      <section className="p-5 rounded-xl bg-error-container border border-error/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <MaterialIcon name="emergency" filled className="text-error text-[26px] shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <h2 className="text-[18px] leading-[26px] font-semibold text-on-error-container">
              {t('आपतकालीन सम्पर्क', 'Emergency Contact', ' / ')}
            </h2>
            <p className="text-[16px] leading-[24px] text-on-error-container">
              {t(
                'यात्राको क्रममा कुनै समस्या परेमा तुरुन्तै सम्पर्क गर्नुहोस्।',
                'Need urgent help during a ride?',
                ' '
              )}
            </p>
          </div>
        </div>
        <a
          href="tel:100"
          className="w-full lg:w-auto lg:shrink-0 min-h-[52px] px-5 py-3 rounded-lg bg-error hover:opacity-95 text-on-error text-[16px] font-semibold flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 transition-opacity duration-150"
        >
          <MaterialIcon name="call" className="text-[20px]" />
          <span>Call 100 / +977-9800000000</span>
        </a>
      </section>
    </div>
  );
}
