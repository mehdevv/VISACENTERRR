'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface GiveawayEntry {
  id: string;
  name: string;
  email: string;
  phone: string;
  timestamp: number;
}

const COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes

export function EntryForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  // Check cooldown on mount and tick every second
  useEffect(() => {
    const checkCooldown = () => {
      const lastSubmit = localStorage.getItem('giveaway_last_submit');
      if (lastSubmit) {
        const elapsed = Date.now() - parseInt(lastSubmit, 10);
        if (elapsed < COOLDOWN_MS) {
          setCooldownRemaining(COOLDOWN_MS - elapsed);
        } else {
          setCooldownRemaining(0);
        }
      }
    };

    checkCooldown();
    const timer = setInterval(checkCooldown, 1000);
    return () => clearInterval(timer);
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'الاسم الكامل مطلوب';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'يرجى إدخال بريد إلكتروني صالح';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'رقم الهاتف مطلوب';
    } else if (!/^\d{10,}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'يرجى إدخال رقم هاتف صالح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'entries'), {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        createdAt: serverTimestamp(),
      });

      // Save cooldown timestamp
      localStorage.setItem('giveaway_last_submit', Date.now().toString());
      setCooldownRemaining(COOLDOWN_MS);

      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '' });
      setErrors({});

      setTimeout(() => {
        setSubmitted(false);
      }, 4000);
    } catch (error) {
      console.error('Error adding entry:', error);
      alert('حدث خطأ. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  // Cooldown screen
  if (cooldownRemaining > 0 && !submitted) {
    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center shadow-sm">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-amber-100 p-3">
              <Loader2 className="h-6 w-6 text-amber-600" />
            </div>
          </div>
          <h2 className="mb-2 text-xl font-bold text-gray-900">
            لقد سجّلت بالفعل ⏳
          </h2>
          <p className="text-gray-500">
            يمكنك التسجيل مرة أخرى بعد
          </p>
          <p className="text-3xl font-bold text-green-700 mt-3 font-mono">
            {formatTime(cooldownRemaining)}
          </p>
          <p className="text-gray-400 text-sm mt-3">
            You can enter again after the time above.
          </p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center shadow-sm">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-green-700 p-3">
              <Check className="h-6 w-6 text-white" strokeWidth={3} />
            </div>
          </div>
          <h2 className="mb-2 text-2xl font-bold text-gray-900">
            تم التسجيل بنجاح! ✅
          </h2>
          <p className="text-gray-500">
            شكراً لمشاركتك. سيتم الإعلان عن الفائزين قريباً.
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Thank you for entering. Winners will be announced soon!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Card header */}
        <div className="bg-green-700 px-6 py-5">
          <h1 className="text-xl font-bold text-white">
            🎁 سجّل للفوز
          </h1>
          <p className="text-green-100 text-sm mt-1">
            أدخل معلوماتك أدناه للمشاركة في السحب
          </p>
        </div>

        {/* Form */}
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                الاسم الكامل / Full Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="أدخل اسمك الكامل"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="h-11 rounded-lg border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600"
              />
              {errors.name && (
                <p className="text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                البريد الإلكتروني / Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="h-11 rounded-lg border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600"
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                رقم الهاتف / Phone Number
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="07XX XXX XXX"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="h-11 rounded-lg border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600"
              />
              {errors.phone && (
                <p className="text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full h-12 rounded-lg bg-green-700 text-white font-semibold text-base hover:bg-green-800 transition-colors disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التسجيل...
                </span>
              ) : (
                'سجّل الآن — Enter Now'
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-gray-400">
            🔒 معلوماتك آمنة ولن يتم مشاركتها
          </p>
        </div>
      </div>
    </div>
  );
}
