'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { GiveawayEntry } from '@/components/entry-form';
import { EntriesTable } from '@/components/entries-table';
import { WinnerPicker } from '@/components/winner-picker';
import { PrizeManager, Prize } from '@/components/prize-manager';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Trash2, Users, Clock, TrendingUp, Lock } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, deleteDoc, getDocs } from 'firebase/firestore';

const ADMIN_CODE = '0505';

export default function AdminDashboard() {
  const [entries, setEntries] = useState<GiveawayEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  // Passcode state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  // Prize state
  const [selectedPrize, setSelectedPrize] = useState<Prize | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('admin_auth');
    if (stored === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    const q = query(collection(db, 'entries'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
        email: doc.data().email,
        phone: doc.data().phone,
        timestamp: doc.data().createdAt?.toMillis?.() || Date.now(),
      })) as GiveawayEntry[];
      setEntries(data);
      setIsLoaded(true);
    });

    return () => unsubscribe();
  }, [isAuthenticated]);

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_CODE) {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_auth', 'true');
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
      setPasscode('');
    }
  };

  const clearAllEntries = async () => {
    if (
      window.confirm('Are you sure you want to delete all entries? This cannot be undone.')
    ) {
      const snapshot = await getDocs(collection(db, 'entries'));
      const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    }
  };

  const latestEntry = entries.length > 0
    ? entries.reduce((latest, entry) => entry.timestamp > latest.timestamp ? entry : latest)
    : null;

  const getTimeSince = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  // ── Passcode Gate ──
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-green-700 px-6 py-5 text-center">
              <Lock className="h-8 w-8 text-white mx-auto mb-2" />
              <h1 className="text-lg font-bold text-white">Admin Access</h1>
              <p className="text-green-100 text-sm mt-1">Enter the passcode to continue</p>
            </div>
            <div className="p-6">
              <form onSubmit={handlePasscodeSubmit} className="space-y-4">
                <Input
                  type="password"
                  placeholder="Enter passcode"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setPasscodeError(false);
                  }}
                  className={`h-12 rounded-lg text-center text-xl tracking-[0.3em] bg-gray-50 border-gray-300 focus-visible:ring-green-600 ${passcodeError ? 'border-red-400 ring-1 ring-red-400' : ''
                    }`}
                  autoFocus
                />
                {passcodeError && (
                  <p className="text-sm text-red-600 text-center">Incorrect passcode</p>
                )}
                <Button
                  type="submit"
                  className="w-full h-11 rounded-lg bg-green-700 text-white font-semibold hover:bg-green-800"
                >
                  Unlock
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Dashboard ──
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="h-1 bg-green-700" />

      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon" className="rounded-lg text-gray-500 hover:bg-gray-100">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-500">Manage giveaway entries & prizes</p>
              </div>
            </div>
            {entries.length > 0 && (
              <Button
                onClick={clearAllEntries}
                variant="outline"
                size="sm"
                className="rounded-lg text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Clear All
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {!isLoaded ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-5 h-5 border-2 border-green-200 border-t-green-700 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-50 p-2">
                    <Users className="h-5 w-5 text-green-700" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Total Entries</p>
                    <p className="text-2xl font-bold text-gray-900">{entries.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Latest Entry</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {latestEntry ? getTimeSince(latestEntry.timestamp) : '—'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-amber-50 p-2">
                    <TrendingUp className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Today</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {entries.filter(e => {
                        const today = new Date();
                        const entryDate = new Date(e.timestamp);
                        return entryDate.toDateString() === today.toDateString();
                      }).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Entries Table */}
            <EntriesTable
              entries={entries}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {/* Prizes + Winner Picker side by side */}
            <div className="grid gap-6 lg:grid-cols-2">
              <PrizeManager
                selectedPrizeId={selectedPrize?.id || null}
                onSelectPrize={setSelectedPrize}
              />
              <WinnerPicker
                entries={entries}
                selectedPrize={selectedPrize}
                onPrizeWon={() => setSelectedPrize(null)}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 py-6 mt-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-xs text-gray-400 sm:px-6 lg:px-8">
          <p>VISA Centre — Admin Dashboard • Real-time updates via Firebase</p>
        </div>
      </footer>
    </div>
  );
}
