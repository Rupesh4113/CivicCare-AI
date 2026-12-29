'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, ExternalLink, ImagePlus, Loader2, Send, User } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { DUBAI_AREAS } from '@/lib/constants';
import type { SupportedLanguage } from '@/types/civic';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  authorityUrl?: string;
  authorityName?: string;
  authorityContact?: string;
}

const GREETINGS: Record<SupportedLanguage, string> = {
  en: 'Hello! I am CivicCare AI. Describe any civic problem in Dubai (or upload a photo) and I will classify it, estimate priority, and guide you to the right service.',
  ar: 'مرحباً! أنا CivicCare AI. صف أي مشكلة مدنية في دبي (أو أرفق صورة) وسأقوم بتصنيفها وتقدير أولويتها وتوجيهك للجهة المختصة.',
  hi: 'नमस्ते! मैं CivicCare AI हूँ। दुबई में किसी भी नागरिक समस्या का वर्णन करें (या फ़ोटो अपलोड करें) और मैं उसे वर्गीकृत कर सही सेवा तक मार्गदर्शन करूँगा।',
  ur: 'سلام! میں CivicCare AI ہوں۔ دبئی میں کسی بھی شہری مسئلے کی تفصیل بتائیں (یا تصویر اپ لوڈ کریں) اور میں درجہ بندی اور متعلقہ ادارے کی رہنمائی کروں گا۔',
  ml: 'നമസ്കാരം! ഞാൻ CivicCare AI ആണ്. ദുബായിലെ ഏതെങ്കിലും പൗരപ്രശ്നം വിവരിക്കുക (അല്ലെങ്കിൽ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക), ഞാൻ ശരിയായ സേവനത്തിലേക്ക് നയിക്കാം.',
  fil: 'Kumusta! Ako si CivicCare AI. Ilarawan ang anumang problemang sibiko sa Dubai (o mag-upload ng larawan) at tutulungan kitang i-classify at i-route ito.',
};

export default function AssistantPage() {
  const { language, t } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init', role: 'assistant', text: GREETINGS[language] },
  ]);
  const [input, setInput] = useState('');
  const [area, setArea] = useState(DUBAI_AREAS[0].name);
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'init') {
        return [{ id: 'init', role: 'assistant', text: GREETINGS[language] }];
      }
      return prev;
    });
  }, [language]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageBase64(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !imageBase64) return;

    const userText = input.trim() || 'Uploaded an image for civic triage.';
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: userText }]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          language,
          area,
          hasImage: Boolean(imageBase64),
          imageBase64,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Unable to process right now.',
          authorityName: data.authorityName,
          authorityContact: data.authorityContact,
          authorityUrl: data.authorityUrl,
        },
      ]);
      setImageBase64(undefined);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: 'assistant', text: 'Connection error. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[#0B1F3A]">{t.nav.assistant}</h1>
          <p className="text-sm text-slate-600">
            Multilingual conversational triage in 6 languages with photo support.
          </p>
        </div>
        <select
          aria-label="Select Dubai area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          {DUBAI_AREAS.map((a) => (
            <option key={a.name} value={a.name}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="civic-card flex h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-[#0B1F3A] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                {m.text}
                {m.authorityUrl && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200 pt-2">
                    <a
                      href={m.authorityUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      referrerPolicy="no-referrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-500"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {m.authorityName} ({m.authorityContact})
                    </a>
                    <Link
                      href="/report"
                      className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-[#0B1F3A]"
                    >
                      Create Tracked Report
                    </Link>
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                  <User className="h-4 w-4" />
                </span>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="border-t border-slate-200 bg-slate-50 p-3">
          {imageBase64 && (
            <div className="mb-2 flex items-center gap-2 text-xs text-teal-700">
              <span>Photo attached for analysis</span>
              <button
                type="button"
                onClick={() => setImageBase64(undefined)}
                className="text-red-600 underline"
              >
                Remove
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="cursor-pointer rounded-xl border border-slate-300 bg-white p-2.5 text-slate-600 hover:bg-slate-100">
              <ImagePlus className="h-4 w-4" />
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleImage}
                className="sr-only"
              />
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe a civic issue in your language..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#13325c] disabled:opacity-60"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
