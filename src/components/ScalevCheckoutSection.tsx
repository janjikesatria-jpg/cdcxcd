import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Lock, Sparkles } from 'lucide-react';

export const ScalevCheckoutSection: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeHeight, setIframeHeight] = useState<number>(420);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    // Fallback: hide spinner after 3s even if onLoad/postMessage is slow
    const loadingTimer = window.setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    const resizeIframe = (height: number) => {
      if (!Number.isFinite(height) || height <= 0) return;
      const nextHeight = Math.max(Math.ceil(height) + 16, 360);
      setIframeHeight(nextHeight);
      if (iframe) {
        iframe.style.height = `${nextHeight}px`;
      }
    };

    const isUrl = (value: unknown): value is string => {
      if (typeof value !== 'string') return false;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch (_) {
        return false;
      }
    };

    const parseMessage = (data: unknown): { type?: string; height?: number } | null => {
      if (typeof data === 'object' && data !== null) {
        return data as { type?: string; height?: number };
      }
      if (typeof data === 'string') {
        try {
          const parsed = JSON.parse(data);
          if (typeof parsed === 'object' && parsed !== null) {
            return parsed as { type?: string; height?: number };
          }
        } catch (_) {
          return null;
        }
      }
      return null;
    };

    const handleMessage = (e: MessageEvent) => {
      if (e.origin === 'https://pria-seratus-persen.myscalev.com') {
        if (isUrl(e.data)) {
          window.location.href = e.data;
          return;
        }
        const message = parseMessage(e.data);
        if (message && message.type === 'resize' && message.height) {
          resizeIframe(Number(message.height));
          setIsLoading(false);
        }
      }
    };

    window.addEventListener('message', handleMessage, false);

    return () => {
      window.clearTimeout(loadingTimer);
      window.removeEventListener('message', handleMessage, false);
    };
  }, []);

  return (
    <section id="order-section" className="w-full py-6 px-3 sm:px-4 bg-[#F7F8FA] scroll-mt-4">
      <div className="w-full max-w-[540px] mx-auto space-y-4">
        {/* Header Title */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 text-[11px] font-extrabold uppercase px-3 py-1 rounded-full border border-red-200">
            <Sparkles className="w-3.5 h-3.5 text-red-600" /> Formulir Pemesanan Resmi
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
            Amankan Akses Ebook &amp; 3 Bonus Lo
          </h2>
          <p className="text-xs text-gray-500 max-w-[420px] mx-auto">
            Silakan lengkapi formulir di bawah ini untuk menyelesaikan pembayaran dan mendapatkan akses instan.
          </p>
        </div>

        {/* Scalev Iframe Container */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden relative min-h-[380px]">
          {isLoading && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/85 z-10 space-y-2">
              <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-bold text-gray-600">Memuat formulir pemesanan Scalev...</p>
            </div>
          )}

          <iframe
            id="myiframe"
            ref={iframeRef}
            src="https://pria-seratus-persen.myscalev.com/checkout-flow-baru"
            width="100%"
            allow="payment *; clipboard-write *"
            style={{
              height: `${iframeHeight}px`,
              border: 0,
              minHeight: '380px',
              display: 'block',
              transition: 'height 0.2s ease',
            }}
            title="Formulir Checkout Scalev"
            onLoad={() => setIsLoading(false)}
          />
        </div>

        {/* Direct Fallback Link */}
        <div className="text-center">
          <a
            href="https://pria-seratus-persen.myscalev.com/checkout-flow-baru"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 underline underline-offset-2"
          >
            Formulir tidak muncul? Buka halaman pemesanan langsung ↗
          </a>
        </div>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-4 text-xs text-gray-400 pt-1">
          <span className="flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-emerald-500" /> Transaksi Enkripsi 256-bit
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Garansi Akses Instan
          </span>
        </div>
      </div>
    </section>
  );
};
