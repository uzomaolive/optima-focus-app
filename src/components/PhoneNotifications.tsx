'use client';

import React, { useState } from 'react';
import { Bell, Check, Copy, X } from 'lucide-react';
import {
  cancelPhoneNotification,
  generatePhoneTopic,
  loadPhoneNotifications,
  savePhoneNotifications,
  sendTestPhoneNotification,
} from '@/lib/phoneNotifications';
import type { PhoneNotificationSettings } from '@/lib/phoneNotifications';

export default function PhoneNotifications() {
  const [settings, setSettings] = useState<PhoneNotificationSettings>(() =>
    loadPhoneNotifications(),
  );
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');

  const update = (next: PhoneNotificationSettings) => {
    setSettings(next);
    savePhoneNotifications(next);
  };

  const enable = () => {
    const topic = settings.topic || generatePhoneTopic();
    update({ ...settings, enabled: true, topic });
    setStatus('Notifications enabled. Send a test to check your phone.');
  };

  const disable = () => {
    void cancelPhoneNotification(settings);
    update({ ...settings, enabled: false });
    setStatus('Phone notifications are off.');
  };

  const copyTopic = async () => {
    try {
      await navigator.clipboard.writeText(settings.topic);
      setStatus('Topic copied. Paste it into ntfy on your phone.');
    } catch {
      setStatus('Could not copy. Select the topic and copy it manually.');
    }
  };

  const test = async () => {
    setStatus('Sending test...');
    const result = await sendTestPhoneNotification(settings);
    setStatus(result.ok ? 'Test sent. Check your phone.' : result.error ?? 'Test failed.');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open phone notifications"
        aria-expanded={open}
        className="p-2.5 rounded-xl bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100 border border-[var(--border)] transition"
      >
        <Bell className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Phone notifications"
            className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
                  Phone notifications
                </p>
                <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">
                  Know when time is up
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close phone notifications"
                className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--foreground)] opacity-60">
              Get a push when a focus session or break ends, even when this app is closed.
              Reminders are scheduled through ntfy.sh and the free ntfy app.
            </p>

            {!settings.enabled ? (
              <button
                type="button"
                onClick={enable}
                className="mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:shadow-xl"
              >
                Set up phone notifications
              </button>
            ) : (
              <>
                <div className="mt-5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                    Your private topic
                  </p>
                  <div className="mt-2 flex gap-2">
                    <input
                      readOnly
                      value={settings.topic}
                      aria-label="Notification topic"
                      className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 font-mono text-xs text-[var(--foreground)]"
                    />
                    <button
                      type="button"
                      onClick={copyTopic}
                      className="flex items-center gap-1 rounded-xl bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--foreground)] opacity-50">
                    Install ntfy on your phone, then subscribe to this topic. You only do this
                    once. The topic is a secret; anyone with it can read your reminders.
                  </p>
                  <a
                    href={`https://ntfy.sh/${settings.topic}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block break-all text-[11px] font-bold text-[var(--accent)] underline underline-offset-2"
                  >
                    Open ntfy.sh/{settings.topic}
                  </a>
                </div>

                <div className="mt-5 space-y-3">
                  <label className="flex items-start gap-3 rounded-2xl bg-[var(--surface-secondary)] p-3">
                    <input
                      type="checkbox"
                      checked={settings.includeTasks}
                      onChange={(event) =>
                        update({ ...settings, includeTasks: event.target.checked })
                      }
                      className="mt-0.5"
                    />
                    <span className="text-xs text-[var(--foreground)]">
                      Include linked task names in the notification.
                      <span className="mt-0.5 block opacity-50">
                        Off by default. The ntfy server can read the message.
                      </span>
                    </span>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={test}
                      className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-bold text-white transition hover:shadow-md"
                    >
                      <Check className="h-3.5 w-3.5" /> Send test
                    </button>
                    <button
                      type="button"
                      onClick={disable}
                      className="rounded-xl bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
                    >
                      Turn off
                    </button>
                  </div>
                </div>
              </>
            )}

            {status && (
              <p className="mt-4 text-[11px] font-bold text-[var(--foreground)] opacity-60">
                {status}
              </p>
            )}

            <p className="mt-5 text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
              Reminders are scheduled when a session starts and cancelled when you pause or skip.
              The browser can be closed.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
