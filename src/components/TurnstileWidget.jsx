import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

// PurpleBlue House Cloudflare Turnstile Site Key
const DEFAULT_SITE_KEY = '0x4AAAAAAFfI-U0fnXHSlOcO';
let scriptPromise;

const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      const timeout = window.setTimeout(() => {
        script.remove();
        reject(new Error('Turnstile did not load in time.'));
      }, 20000);
      script.onload = () => {
        window.clearTimeout(timeout);
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error('Turnstile is unavailable.'));
      };
      script.onerror = () => {
        window.clearTimeout(timeout);
        script.remove();
        reject(new Error('Turnstile could not be loaded.'));
      };
      document.head.appendChild(script);
    }).catch(error => {
      scriptPromise = undefined;
      throw error;
    });
  }
  return scriptPromise;
};

const TurnstileWidget = forwardRef(({ onVerify, onExpire, onError, theme = 'dark', className = '' }, ref) => {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbacksRef = useRef({ onVerify, onExpire, onError });
  callbacksRef.current = { onVerify, onExpire, onError };

  const siteKey = import.meta.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY || DEFAULT_SITE_KEY;

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }
  }));

  useEffect(() => {
    let isMounted = true;
    // Static publishing never requests or records a visitor's anti-bot challenge.
    if (window.__PBH_PRERENDER__) return undefined;

    const renderWidget = () => {
      if (!isMounted || !containerRef.current || !window.turnstile) return;

      // Avoid double render
      if (widgetIdRef.current !== null) return;

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: theme,
          size: 'flexible',
          callback: (token) => {
            if (isMounted) callbacksRef.current.onVerify?.(token);
          },
          'expired-callback': () => {
            if (isMounted) callbacksRef.current.onExpire?.();
          },
          'error-callback': (err) => {
            console.warn('[Turnstile] Widget error:', err);
            if (isMounted) callbacksRef.current.onError?.(err);
          }
        });
      } catch (err) {
        console.error('[Turnstile] Failed to render widget:', err);
      }
    };

    loadTurnstile().then(renderWidget).catch(error => {
      if (isMounted) callbacksRef.current.onError?.(error.message);
    });

    return () => {
      isMounted = false;
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme]);

  return (
    <div className={`turnstile-wrapper my-3 min-h-[65px] flex items-center justify-start ${className}`}>
      <div ref={containerRef} />
    </div>
  );
});

export default TurnstileWidget;
