// src/components/FloatingSocials.tsx
'use client';

import { useState } from 'react';
import { Phone } from 'lucide-react';

export function FloatingSocials() {
  const [showPhones, setShowPhones] = useState(false);

  return (
    <div
      aria-label="Quick Contact & Social Links"
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2"
    >
      {/* Quick Call Popover with Both Numbers */}
      {showPhones && (
        <div className="bg-[#0B1F5B] text-[#FFFFFF] border-2 border-[#DDB24A] rounded-2xl p-2.5 shadow-ink flex flex-col gap-1.5 min-w-[190px]">
          <a
            href="tel:+918610873714"
            onClick={() => setShowPhones(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#07143D] hover:bg-[#DDB24A] hover:text-[#0B1F5B] text-xs font-mono font-bold transition-colors"
          >
            <Phone className="w-3.5 h-3.5 shrink-0" />
            <span>+91 86108 73714</span>
          </a>
          <a
            href="tel:+919345877019"
            onClick={() => setShowPhones(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#07143D] hover:bg-[#DDB24A] hover:text-[#0B1F5B] text-xs font-mono font-bold transition-colors"
          >
            <Phone className="w-3.5 h-3.5 shrink-0" />
            <span>+91 93458 77019</span>
          </a>
        </div>
      )}

      <div className="flex flex-col items-center gap-2">
        {/* Official Call Icon Button */}
        <button
          type="button"
          onClick={() => setShowPhones((prev) => !prev)}
          aria-label="Call Event.updates (+91 86108 73714 / +91 93458 77019)"
          title="Call Event.updates"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#0B1F5B] hover:scale-105 text-[#DDB24A] border-2 border-[#DDB24A] shadow-ink flex items-center justify-center transition-transform cursor-pointer"
        >
          <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
        </button>

        {/* Original Full-Color Instagram Logo */}
        <a
          href="https://www.instagram.com/event.updates_"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Event.updates on Instagram"
          title="Open @event.updates_ on Instagram"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:scale-105 border-2 border-[#FFFFFF] shadow-ink flex items-center justify-center transition-transform"
          style={{
            background:
              'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 sm:w-5 sm:h-5 fill-[#FFFFFF]"
            aria-hidden="true"
          >
            <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.1 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
          </svg>
        </a>

        {/* Original WhatsApp Logo */}
        <a
          href="https://chat.whatsapp.com/GMRmjW49D3IAJ8a50aqV8u"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join Event.updates WhatsApp Community"
          title="Open Event.updates WhatsApp Community"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#25D366] hover:scale-105 border-2 border-[#FFFFFF] shadow-ink flex items-center justify-center transition-transform"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 sm:w-5 sm:h-5 fill-[#FFFFFF]"
            aria-hidden="true"
          >
            <path d="M12.04 2a9.93 9.93 0 0 0-8.55 15.02L2.2 21.8l4.9-1.26A9.93 9.93 0 1 0 12.04 2Zm0 18.14a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.9.75.77-2.82-.2-.3a8.2 8.2 0 1 1 6.81 3.7Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.54.06-.25-.12-1.04-.38-1.99-1.22-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.13.17 1.73 2.64 4.2 3.7.59.25 1.05.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.2-.57.2-1.06.14-1.17-.06-.1-.22-.16-.47-.29Z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
