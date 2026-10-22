import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

// PurpleBlue House Cloudflare Turnstile Site Key
const DEFAULT_SITE_KEY = '0x4AAAAAAFfI-U0fnXHSlOcO';

const TurnstileWidget = forwardRef(({ onVerify, onExpire, onError, theme = 'dark', className = '' }, ref) => {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);

  const siteKey = import.meta.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY || DEFAULT_SITE_KEY;

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }
  }));

  useEffect(() => {
    let checkInterval = null;
    let isMounted = true;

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
            if (isMounted && onVerify) onVerify(token);
          },
          'expired-callback': () => {
            if (isMounted && onExpire) onExpire();
          },
          'error-callback': (err) => {
            console.warn('[Turnstile] Widget error:', err);
            if (isMounted && onError) onError(err);
          }
        });
      } catch (err) {
        console.error('[Turnstile] Failed to render widget:', err);
      }
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      let attempts = 0;
      checkInterval = setInterval(() => {
        attempts++;
        if (window.turnstile) {
          clearInterval(checkInterval);
          renderWidget();
        } else if (attempts > 30) {
          clearInterval(checkInterval);
          console.warn('[Turnstile] Script did not load in time.');
        }
      }, 150);
    }

    return () => {
      isMounted = false;
      if (checkInterval) clearInterval(checkInterval);
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme, onVerify, onExpire, onError]);

  return (
    <div className={`turnstile-wrapper my-3 min-h-[65px] flex items-center justify-start ${className}`}>
      <div ref={containerRef} />
    </div>
  );
});

export default TurnstileWidget;
