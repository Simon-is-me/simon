import { MaterialIcon } from './MaterialIcon';
import { useApp } from '../context/AppContext';

interface AuthPromptCardProps {
  titleNe: string;
  titleEn: string;
  subtitleNe: string;
  subtitleEn: string;
}

export function AuthPromptCard({
  titleNe,
  titleEn,
  subtitleNe,
  subtitleEn,
}: AuthPromptCardProps) {
  const { signInWithGoogle, authLoading, authError, t } = useApp();

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-5">
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
          <MaterialIcon name="verified_user" filled className="text-[26px]" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">
            {t(titleNe, titleEn)}
          </h2>
          <p className="text-[15px] leading-[22px] text-on-surface-variant">
            {t(subtitleNe, subtitleEn, ' ')}
          </p>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-lg p-3 text-[14px] font-medium"
        >
          {authError}
        </div>
      )}

      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        disabled={authLoading}
        className="w-full min-h-[52px] bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[16px] font-semibold rounded-lg px-5 py-3 flex items-center justify-center gap-2.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
      >
        <MaterialIcon name="login" />
        <span>
          {authLoading
            ? t('साइन इन हुँदैछ...', 'Signing in...')
            : t('Google बाट साइन इन गर्नुहोस्', 'Sign in with Google')}
        </span>
      </button>
    </div>
  );
}

export function AccountStatusBar() {
  const { user, userAccount, driverProfile, signOutUser, switchRole, t } = useApp();

  if (!user) return null;

  const activeRole = userAccount?.activeRole ?? 'passenger';

  return (
    <div className="bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
          <MaterialIcon name={activeRole === 'driver' ? 'badge' : 'person'} filled className="text-[22px]" />
        </div>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-on-surface truncate">
            {userAccount?.displayName || user.displayName || 'Gram Auto User'}
          </p>
          <p className="text-[13px] text-on-surface-variant truncate">
            {activeRole === 'driver'
              ? t('चालक खाता', 'Driver Account')
              : t('यात्रु खाता', 'Passenger Account')}
            {user.email ? ` · ${user.email}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        {driverProfile && (
          <button
            type="button"
            onClick={() => void switchRole(activeRole === 'driver' ? 'passenger' : 'driver')}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest hover:bg-surface-container text-[13px] font-semibold text-primary whitespace-nowrap cursor-pointer"
          >
            {activeRole === 'driver'
              ? t('यात्रु मोडमा जानुहोस्', 'Switch to Passenger')
              : t('चालक मोडमा जानुहोस्', 'Switch to Driver')}
          </button>
        )}
        <button
          type="button"
          onClick={() => void signOutUser()}
          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest hover:bg-error-container hover:text-on-error-container text-[13px] font-semibold text-on-surface-variant whitespace-nowrap cursor-pointer transition-colors"
        >
          {t('साइन आउट', 'Sign Out')}
        </button>
      </div>
    </div>
  );
}
