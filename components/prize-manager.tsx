'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/firebase';
import {
    collection,
    addDoc,
    onSnapshot,
    deleteDoc,
    doc,
    serverTimestamp,
} from 'firebase/firestore';
import { Gift, Plus, Trash2, Trophy, Check } from 'lucide-react';

export interface Prize {
    id: string;
    name: string;
    winnerId?: string;
    winnerName?: string;
    createdAt: number;
}

interface PrizeManagerProps {
    selectedPrizeId: string | null;
    onSelectPrize: (prize: Prize | null) => void;
}

export function PrizeManager({ selectedPrizeId, onSelectPrize }: PrizeManagerProps) {
    const [prizes, setPrizes] = useState<Prize[]>([]);
    const [newPrizeName, setNewPrizeName] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, 'prizes'),
            (snapshot) => {
                const data = snapshot.docs.map((d) => ({
                    id: d.id,
                    name: d.data().name,
                    winnerId: d.data().winnerId || undefined,
                    winnerName: d.data().winnerName || undefined,
                    createdAt: d.data().createdAt?.toMillis?.() || Date.now(),
                })) as Prize[];
                data.sort((a, b) => b.createdAt - a.createdAt);
                setPrizes(data);
            },
            (error) => {
                console.error('Prizes listener error:', error);
            }
        );
        return () => unsubscribe();
    }, []);

    const handleAddPrize = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPrizeName.trim() || isAdding) return;

        setIsAdding(true);
        try {
            await addDoc(collection(db, 'prizes'), {
                name: newPrizeName.trim(),
                createdAt: serverTimestamp(),
            });
            setNewPrizeName('');
        } catch (err) {
            console.error('Error adding prize:', err);
        } finally {
            setIsAdding(false);
        }
    };

    const handleDeletePrize = async (prizeId: string) => {
        if (!window.confirm('Delete this prize?')) return;
        if (selectedPrizeId === prizeId) onSelectPrize(null);
        await deleteDoc(doc(db, 'prizes', prizeId));
    };

    const availablePrizes = prizes.filter((p) => !p.winnerId);
    const wonPrizes = prizes.filter((p) => p.winnerId);

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Gift className="h-5 w-5 text-green-700" />
                Prizes
            </h2>

            {/* Add prize form */}
            <form onSubmit={handleAddPrize} className="flex gap-2">
                <Input
                    placeholder="Prize name (e.g. iPhone 16)"
                    value={newPrizeName}
                    onChange={(e) => setNewPrizeName(e.target.value)}
                    className="h-10 rounded-lg border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600"
                />
                <Button
                    type="submit"
                    disabled={!newPrizeName.trim() || isAdding}
                    size="sm"
                    className="h-10 px-3 rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-40"
                >
                    <Plus className="h-4 w-4" />
                </Button>
            </form>

            {/* Available prizes */}
            {availablePrizes.length > 0 && (
                <div className="space-y-2">
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Available</p>
                    {availablePrizes.map((prize) => (
                        <div
                            key={prize.id}
                            onClick={() => onSelectPrize(selectedPrizeId === prize.id ? null : prize)}
                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedPrizeId === prize.id
                                ? 'border-green-600 bg-green-50 ring-1 ring-green-600'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                        >
                            <div className="flex items-center gap-2.5">
                                <Gift className={`h-4 w-4 ${selectedPrizeId === prize.id ? 'text-green-700' : 'text-gray-400'}`} />
                                <span className={`font-medium text-sm ${selectedPrizeId === prize.id ? 'text-green-800' : 'text-gray-700'}`}>
                                    {prize.name}
                                </span>
                            </div>
                            <div className="flex items-center gap-1">
                                {selectedPrizeId === prize.id && (
                                    <span className="text-xs text-green-600 font-medium mr-1">Selected</span>
                                )}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeletePrize(prize.id);
                                    }}
                                    className="text-gray-300 hover:text-red-500 transition-colors p-1"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Won prizes */}
            {wonPrizes.length > 0 && (
                <div className="space-y-2">
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Won</p>
                    {wonPrizes.map((prize) => (
                        <div
                            key={prize.id}
                            className="flex items-center justify-between p-3 rounded-lg border border-amber-200 bg-amber-50"
                        >
                            <div className="flex items-center gap-2.5">
                                <Trophy className="h-4 w-4 text-amber-500" />
                                <div>
                                    <span className="font-medium text-sm text-gray-700">{prize.name}</span>
                                    <p className="text-xs text-amber-700 flex items-center gap-1">
                                        <Check className="h-3 w-3" />
                                        Won by {prize.winnerName}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDeletePrize(prize.id)}
                                className="text-gray-300 hover:text-red-500 transition-colors p-1"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {prizes.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">
                    No prizes yet. Add one above to get started.
                </p>
            )}
        </div>
    );
}
