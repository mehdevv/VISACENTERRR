'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { GiveawayEntry } from './entry-form';
import { Prize } from './prize-manager';
import { Button } from '@/components/ui/button';
import { Sparkles, Trophy, Maximize2, X, Gift, CheckCircle } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface WinnerPickerProps {
  entries: GiveawayEntry[];
  selectedPrize: Prize | null;
  onPrizeWon?: () => void;
}

export function WinnerPicker({ entries, selectedPrize, onPrizeWon }: WinnerPickerProps) {
  const [winner, setWinner] = useState<GiveawayEntry | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayedName, setDisplayedName] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Reset when prize changes
  useEffect(() => {
    setWinner(null);
    setDisplayedName(null);
    setShowConfetti(false);
  }, [selectedPrize?.id]);

  const saveWinnerToPrize = async (winnerEntry: GiveawayEntry) => {
    if (!selectedPrize) return;
    try {
      await updateDoc(doc(db, 'prizes', selectedPrize.id), {
        winnerId: winnerEntry.id,
        winnerName: winnerEntry.name,
      });
      onPrizeWon?.();
    } catch (err) {
      console.error('Error saving winner:', err);
    }
  };

  const pickWinner = useCallback(() => {
    if (entries.length === 0 || isSpinning) return;

    setIsSpinning(true);
    setWinner(null);
    setShowConfetti(false);

    const finalWinner = entries[Math.floor(Math.random() * entries.length)];
    let tick = 0;
    const totalTicks = 30;

    const runTick = () => {
      const randomEntry = entries[Math.floor(Math.random() * entries.length)];
      setDisplayedName(randomEntry.name);
      tick++;

      if (tick >= totalTicks) {
        setDisplayedName(finalWinner.name);
        setWinner(finalWinner);
        setIsSpinning(false);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      } else {
        const delay = tick < 15 ? 60 : tick < 22 ? 120 : tick < 27 ? 200 : 350;
        intervalRef.current = setTimeout(runTick, delay);
      }
    };

    runTick();
  }, [entries, isSpinning, selectedPrize]);

  const openFullscreen = () => {
    setIsFullscreen(true);
    setWinner(null);
    setDisplayedName(null);
    setShowConfetti(false);
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
    if (intervalRef.current) clearTimeout(intervalRef.current);
    setIsSpinning(false);
    setWinner(null);
    setDisplayedName(null);
  };

  const confirmWinner = async () => {
    if (!winner) return;
    await saveWinnerToPrize(winner);
    closeFullscreen();
  };

  const ConfettiParticles = () => (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      {[...Array(60)].map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 1;
        const duration = 2.5 + Math.random() * 2;
        const size = 6 + Math.random() * 8;
        const colors = ['#1B7A3D', '#C5303C', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#FFFFFF'];
        const color = colors[i % colors.length];
        const rotation = Math.random() * 360;
        return (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${left}%`,
              top: '-12px',
              width: `${size}px`,
              height: `${size}px`,
              backgroundColor: color,
              borderRadius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '0',
              transform: `rotate(${rotation}deg)`,
              animation: `confetti-rain ${duration}s ease-in ${delay}s forwards`,
              opacity: 0.9,
            }}
          />
        );
      })}
    </div>
  );

  const noPrize = !selectedPrize;
  const disabled = entries.length === 0 || isSpinning || noPrize;

  // ── Fullscreen ──
  if (isFullscreen) {
    return (
      <>
        {showConfetti && <ConfettiParticles />}
        <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col items-center justify-center">
          {/* Close button — only show if no winner yet */}
          {!winner && (
            <button
              onClick={closeFullscreen}
              className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
            >
              <X className="h-8 w-8" />
            </button>
          )}

          <img src="/visa.png" alt="VISA Centre" className="h-16 mb-6 opacity-60" />

          {/* Prize badge */}
          {selectedPrize && (
            <div className="mb-6 flex items-center gap-2 bg-white/10 rounded-full px-5 py-2">
              <Gift className="h-4 w-4 text-amber-400" />
              <span className="text-white font-semibold">{selectedPrize.name}</span>
            </div>
          )}

          <div className="text-center px-6 w-full max-w-2xl">
            {!displayedName && !winner && !isSpinning && (
              <div className="mb-12">
                <Trophy className="h-16 w-16 text-amber-400 mx-auto mb-4" />
                <h1 className="text-4xl font-bold text-white mb-2">Winner Picker</h1>
                <p className="text-gray-400 text-lg">{entries.length} participants</p>
              </div>
            )}

            {(displayedName || isSpinning) && (
              <div className="mb-12">
                <p className="text-gray-400 text-sm uppercase tracking-widest mb-4">
                  {isSpinning ? 'Selecting...' : '🏆 Winner'}
                </p>
                <div className={`relative py-8 px-12 rounded-2xl border-2 transition-all duration-500 ${winner && !isSpinning
                  ? 'border-green-500 bg-green-900/20'
                  : 'border-gray-700 bg-gray-800/50'
                  }`}>
                  <h2 className={`text-5xl md:text-6xl font-extrabold transition-all duration-200 ${isSpinning ? 'text-gray-300 blur-[0.5px]' : 'text-white'
                    }`}>
                    {displayedName}
                  </h2>
                  {winner && !isSpinning && (
                    <div className="mt-6 space-y-1">
                      <p className="text-gray-400">{winner.email}</p>
                      <p className="text-gray-500 font-mono">{winner.phone}</p>
                    </div>
                  )}
                </div>
                {winner && !isSpinning && (
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-400" />
                    <span className="text-xl font-semibold text-amber-400">Congratulations!</span>
                    <Sparkles className="h-5 w-5 text-amber-400" />
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            {winner && !isSpinning ? (
              <div className="flex items-center gap-4">
                <Button
                  onClick={pickWinner}
                  variant="outline"
                  size="lg"
                  className="h-14 px-8 rounded-xl border-gray-600 text-gray-300 text-lg font-bold hover:bg-gray-800 transition-all"
                >
                  Pick Again
                </Button>
                <Button
                  onClick={confirmWinner}
                  size="lg"
                  className="h-14 px-12 rounded-xl bg-green-700 text-white text-lg font-bold hover:bg-green-600 transition-all flex items-center gap-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  Done — Confirm Winner
                </Button>
              </div>
            ) : (
              <Button
                onClick={pickWinner}
                disabled={disabled}
                size="lg"
                className="h-14 px-12 rounded-xl bg-green-700 text-white text-lg font-bold hover:bg-green-600 disabled:opacity-30 transition-all"
              >
                {isSpinning ? (
                  <span className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Picking...
                  </span>
                ) : noPrize ? (
                  'Select a Prize First'
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Pick Winner
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>
      </>
    );
  }

  // ── Inline version ──
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          Winner Picker
        </h2>
        <button
          onClick={openFullscreen}
          className="text-gray-400 hover:text-gray-700 transition-colors"
          title="Open fullscreen"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Selected prize indicator */}
      {selectedPrize ? (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <Gift className="h-4 w-4 text-green-700" />
          <span className="text-sm font-medium text-green-800">Drawing for: {selectedPrize.name}</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <Gift className="h-4 w-4 text-amber-600" />
          <span className="text-sm text-amber-700">Select a prize from the list to start</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-5 text-center">
          <div className={`rounded-xl bg-green-700 p-5 text-white min-h-[140px] flex items-center justify-center transition-all duration-300 ${isSpinning ? 'opacity-70' : ''
            }`}>
            {displayedName ? (
              <div className="space-y-2 w-full">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                  {isSpinning ? 'Selecting...' : 'Winner'}
                </p>
                <p className="text-xl font-bold">{displayedName}</p>
                {winner && !isSpinning && (
                  <>
                    <p className="text-sm opacity-80">{winner.email}</p>
                    <p className="text-sm opacity-80 font-mono">{winner.phone}</p>
                  </>
                )}
              </div>
            ) : (
              <p className="text-sm opacity-60">
                {noPrize
                  ? 'Select a prize first'
                  : entries.length === 0
                    ? 'No entries to pick from'
                    : 'Click below to pick a winner'}
              </p>
            )}
          </div>

          {winner && !isSpinning && (
            <div className="mt-3 flex items-center justify-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <p className="font-semibold text-green-700 text-sm">Congratulations!</p>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={pickWinner}
          disabled={disabled}
          size="lg"
          className="h-11 rounded-lg bg-green-700 text-white font-semibold hover:bg-green-800 disabled:opacity-40 transition-colors"
        >
          {isSpinning ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Spinning...
            </span>
          ) : noPrize ? (
            'No Prize'
          ) : entries.length === 0 ? (
            'No Entries'
          ) : (
            'Pick Winner'
          )}
        </Button>
        <Button
          onClick={openFullscreen}
          disabled={entries.length === 0 || noPrize}
          variant="outline"
          size="lg"
          className="h-11 rounded-lg border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-40 transition-colors"
        >
          <Maximize2 className="h-4 w-4 mr-1.5" />
          Fullscreen
        </Button>
      </div>
    </div>
  );
}
