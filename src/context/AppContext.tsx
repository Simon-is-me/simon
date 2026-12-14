import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { VEHICLE_OPTIONS } from '../data/initialData';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  AccountRole,
  Booking,
  DriverProfile,
  LanguageMode,
  PageId,
  SupportReport,
  UserAccount,
  VehicleType,
} from '../types';

interface NewBookingInput {
  pickup: string;
  destination: string;
  vehicleType: VehicleType;
  passengers: number;
  phone: string;
  fare: number;
}

interface RegisterDriverInput {
  displayName: string;
  vehicleType: VehicleType;
  vehiclePlate: string;
  phone: string;
}

interface AppContextValue {
  activePage: PageId;
  navigate: (page: PageId) => void;
  lang: LanguageMode;
  cycleLang: () => void;
  t: (ne: string, en: string, separator?: string) => string;

  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  user: User | null;
  userAccount: UserAccount | null;
  driverProfile: DriverProfile | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  switchRole: (role: AccountRole) => Promise<void>;
  registerAsDriver: (input: RegisterDriverInput) => Promise<void>;
  toggleDriverOnline: () => Promise<void>;

  bookingsLoading: boolean;
  passengerBookings: Booking[];
  pendingDriverRequests: Booking[];
  driverHandledRides: Booking[];
  todaysEarnings: number;

  createBooking: (input: NewBookingInput) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<void>;
  acceptBooking: (bookingId: string) => Promise<void>;
  rejectBooking: (bookingId: string) => Promise<void>;
  completeBooking: (bookingId: string) => Promise<void>;

  supportReports: SupportReport[];
  submitSupportReport: (phone: string, description: string) => Promise<SupportReport>;
}

const AppContext = createContext<AppContextValue | null>(null);

function parseHashPage(): PageId {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'book' || hash === 'bookings' || hash === 'driver' || hash === 'help' || hash === 'home') {
    return hash;
  }
  return 'home';
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function mapBookingDoc(id: string, data: Record<string, unknown>): Booking {
  return {
    id,
    bookingCode: String(data.bookingCode ?? '#GAS-0000'),
    passengerId: String(data.passengerId ?? ''),
    passengerName: String(data.passengerName ?? 'Passenger'),
    passengerPhone: String(data.passengerPhone ?? ''),
    pickup: String(data.pickup ?? ''),
    destination: String(data.destination ?? ''),
    vehicleType: (data.vehicleType as VehicleType) ?? 'auto',
    passengers: Number(data.passengers ?? 1),
    fare: Number(data.fare ?? 250),
    status: (data.status as Booking['status']) ?? 'pending',
    driverId: data.driverId ? String(data.driverId) : null,
    driverName: data.driverName ? String(data.driverName) : null,
    driverPhone: data.driverPhone ? String(data.driverPhone) : null,
    driverVehicle: data.driverVehicle ? String(data.driverVehicle) : null,
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>(() => parseHashPage());
  const [lang, setLang] = useState<LanguageMode>('both');

  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [driverProfile, setDriverProfile] = useState<DriverProfile | null>(null);

  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [passengerBookings, setPassengerBookings] = useState<Booking[]>([]);
  const [pendingDriverRequests, setPendingDriverRequests] = useState<Booking[]>([]);
  const [driverHandledRides, setDriverHandledRides] = useState<Booking[]>([]);
  const [supportReports, setSupportReports] = useState<SupportReport[]>([]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseHashPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Auth listener & user account bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setUserAccount(null);
        setDriverProfile(null);
        setPassengerBookings([]);
        setPendingDriverRequests([]);
        setDriverHandledRides([]);
        setSupportReports([]);
        setAuthReady(true);
        return;
      }

      const uid = firebaseUser.uid;
      const safeName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Gram Auto User')
        .trim()
        .slice(0, 80);
      const safeEmail = (firebaseUser.email || 'user@gramautosewa.local').trim().slice(0, 160);

      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid,
            displayName: safeName,
            activeRole: 'passenger',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const privateRef = doc(db, 'users', uid, 'private', 'info');
        const privateSnap = await getDoc(privateRef);
        if (!privateSnap.exists()) {
          await setDoc(privateRef, {
            uid,
            email: safeEmail,
            phone: '',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        console.error('Error initializing user account:', error);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  // Subscribe to user account & driver profile documents
  useEffect(() => {
    if (!authReady || !uid) return;

    const userPath = `users/${uid}`;
    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setUserAccount({
            uid: String(d.uid),
            displayName: String(d.displayName ?? 'User'),
            activeRole: d.activeRole === 'driver' ? 'driver' : 'passenger',
          });
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, userPath)
    );

    const driverPath = `driverProfiles/${uid}`;
    const unsubDriver = onSnapshot(
      doc(db, 'driverProfiles', uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setDriverProfile({
            driverId: String(d.driverId),
            displayName: String(d.displayName ?? 'Driver'),
            vehicleType: (d.vehicleType as VehicleType) ?? 'auto',
            vehiclePlate: String(d.vehiclePlate ?? ''),
            phone: String(d.phone ?? ''),
            isOnline: Boolean(d.isOnline),
          });
        } else {
          setDriverProfile(null);
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, driverPath)
    );

    return () => {
      unsubUser();
      unsubDriver();
    };
  }, [authReady, uid]);

  // Subscribe to passenger's own bookings & support reports
  useEffect(() => {
    if (!authReady || !uid) return;

    setBookingsLoading(true);
    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('passengerId', '==', uid),
      limit(50)
    );

    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => mapBookingDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setPassengerBookings(list);
        setBookingsLoading(false);
      },
      (error) => {
        setBookingsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      }
    );

    const reportsQuery = query(
      collection(db, 'supportReports'),
      where('userId', '==', uid),
      limit(20)
    );

    const unsubReports = onSnapshot(
      reportsQuery,
      (snapshot) => {
        const items: SupportReport[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId ?? uid),
              phone: String(data.phone ?? ''),
              description: String(data.description ?? ''),
              createdAtMs: toMillis(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setSupportReports(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'supportReports')
    );

    return () => {
      unsubBookings();
      unsubReports();
    };
  }, [authReady, uid]);

  const isDriverRegistered = Boolean(driverProfile);

  // Subscribe to Driver Dashboard live queries ONLY when user has a registered driver profile
  useEffect(() => {
    if (!authReady || !uid || !isDriverRegistered) {
      setPendingDriverRequests([]);
      setDriverHandledRides([]);
      return;
    }

    const pendingQuery = query(
      collection(db, 'bookings'),
      where('status', '==', 'pending'),
      limit(50)
    );

    const unsubPending = onSnapshot(
      pendingQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => mapBookingDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setPendingDriverRequests(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
    );

    const handledQuery = query(
      collection(db, 'bookings'),
      where('driverId', '==', uid),
      limit(50)
    );

    const unsubHandled = onSnapshot(
      handledQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => mapBookingDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        setDriverHandledRides(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
    );

    return () => {
      unsubPending();
      unsubHandled();
    };
  }, [authReady, uid, isDriverRegistered]);

  const navigate = (page: PageId) => {
    setActivePage(page);
    window.location.hash = page === 'home' ? '' : `#${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cycleLang = () => {
    setLang((prev) => (prev === 'both' ? 'ne' : prev === 'ne' ? 'en' : 'both'));
  };

  const t = (ne: string, en: string, separator = ' • ') => {
    if (lang === 'ne') return ne;
    if (lang === 'en') return en;
    return `${ne}${separator}${en}`;
  };

  const signInWithGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const switchRole = async (role: AccountRole) => {
    if (!uid) return;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        activeRole: role,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const registerAsDriver = async (input: RegisterDriverInput) => {
    if (!uid) throw new Error('Authentication required');
    const cleanName = input.displayName.trim().slice(0, 80);
    const cleanPlate = input.vehiclePlate.trim().slice(0, 40);
    const cleanPhone = input.phone.trim().slice(0, 20);

    const driverPath = `driverProfiles/${uid}`;
    try {
      await setDoc(doc(db, 'driverProfiles', uid), {
        driverId: uid,
        displayName: cleanName,
        vehicleType: input.vehicleType,
        vehiclePlate: cleanPlate,
        phone: cleanPhone,
        isOnline: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, driverPath);
    }

    try {
      await updateDoc(doc(db, 'users', uid), {
        displayName: cleanName,
        activeRole: 'driver',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }

    try {
      await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
        phone: cleanPhone,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/private/info`);
    }
  };

  const toggleDriverOnline = async () => {
    if (!uid || !driverProfile) return;
    const path = `driverProfiles/${uid}`;
    try {
      await updateDoc(doc(db, 'driverProfiles', uid), {
        isOnline: !driverProfile.isOnline,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const createBooking = async (input: NewBookingInput): Promise<Booking> => {
    if (!uid) throw new Error('Authentication required');
    const randomDigits = Math.floor(1000 + Math.random() * 8999);
    const bookingId = `gas_${Date.now()}_${randomDigits}`;
    const bookingCode = `#GAS-${randomDigits}`;
    const cleanPickup = input.pickup.trim().slice(0, 160);
    const cleanDestination = input.destination.trim().slice(0, 160);
    const cleanPhone = input.phone.trim().slice(0, 20);
    const cleanName = (userAccount?.displayName || user?.displayName || 'Passenger')
      .trim()
      .slice(0, 80);
    const cleanPassengers = Math.min(8, Math.max(1, Math.round(input.passengers)));
    const cleanFare = Math.min(50000, Math.max(50, Math.round(input.fare)));

    const path = `bookings/${bookingId}`;
    try {
      await setDoc(doc(db, 'bookings', bookingId), {
        bookingCode,
        passengerId: uid,
        passengerName: cleanName,
        passengerPhone: cleanPhone,
        pickup: cleanPickup,
        destination: cleanDestination,
        vehicleType: input.vehicleType,
        passengers: cleanPassengers,
        fare: cleanFare,
        status: 'pending',
        driverId: null,
        driverName: null,
        driverPhone: null,
        driverVehicle: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    return {
      id: bookingId,
      bookingCode,
      passengerId: uid,
      passengerName: cleanName,
      passengerPhone: cleanPhone,
      pickup: cleanPickup,
      destination: cleanDestination,
      vehicleType: input.vehicleType,
      passengers: cleanPassengers,
      fare: cleanFare,
      status: 'pending',
      driverId: null,
      driverName: null,
      driverPhone: null,
      driverVehicle: null,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  };

  const cancelBooking = async (bookingId: string) => {
    const path = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const acceptBooking = async (bookingId: string) => {
    if (!uid || !driverProfile) return;
    const vehicleOption = VEHICLE_OPTIONS.find((v) => v.id === driverProfile.vehicleType);
    const vehicleLabel = `${vehicleOption?.nameEn ?? 'Auto Rickshaw'} - ${driverProfile.vehiclePlate}`.slice(0, 80);

    const path = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'accepted',
        driverId: uid,
        driverName: driverProfile.displayName.slice(0, 80),
        driverPhone: driverProfile.phone.slice(0, 20),
        driverVehicle: vehicleLabel,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const rejectBooking = async (bookingId: string) => {
    if (!uid || !driverProfile) return;
    const path = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'rejected',
        driverId: uid,
        driverName: driverProfile.displayName.slice(0, 80),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const completeBooking = async (bookingId: string) => {
    const path = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'completed',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const submitSupportReport = async (phone: string, description: string): Promise<SupportReport> => {
    if (!uid) throw new Error('Authentication required');
    const id = `rpt_${Date.now()}_${Math.floor(1000 + Math.random() * 8999)}`;
    const cleanPhone = phone.trim().slice(0, 20);
    const cleanDesc = description.trim().slice(0, 1000);
    const path = `supportReports/${id}`;

    try {
      await setDoc(doc(db, 'supportReports', id), {
        userId: uid,
        phone: cleanPhone,
        description: cleanDesc,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    return {
      id,
      userId: uid,
      phone: cleanPhone,
      description: cleanDesc,
      createdAtMs: Date.now(),
    };
  };

  const todaysEarnings = driverHandledRides
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.fare, 0);

  return (
    <AppContext.Provider
      value={{
        activePage,
        navigate,
        lang,
        cycleLang,
        t,
        authReady,
        authLoading,
        authError,
        user,
        userAccount,
        driverProfile,
        signInWithGoogle,
        signOutUser,
        switchRole,
        registerAsDriver,
        toggleDriverOnline,
        bookingsLoading,
        passengerBookings,
        pendingDriverRequests,
        driverHandledRides,
        todaysEarnings,
        createBooking,
        cancelBooking,
        acceptBooking,
        rejectBooking,
        completeBooking,
        supportReports,
        submitSupportReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
