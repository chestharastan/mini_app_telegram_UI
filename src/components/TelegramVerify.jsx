import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { telegramBotUsername } from "../telegram";

export default function TelegramVerify({ onVerified }) {
  const botUsername = telegramBotUsername();
  const containerRef = useRef(null);
  const callbackNameRef = useRef(`__telegramAuth_${Math.random().toString(36).slice(2)}`);
  const [loading, setLoading] = useState(false);
  const [verifiedAs, setVerifiedAs] = useState("");
  const [error, setError] = useState("");
  const onVerifiedRef = useRef(onVerified);

  useEffect(() => {
    onVerifiedRef.current = onVerified;
  }, [onVerified]);

  useEffect(() => {
    if (!botUsername || !containerRef.current) return undefined;

    const callbackName = callbackNameRef.current;
    window[callbackName] = async (telegramUser) => {
      setLoading(true);
      setError("");
      try {
        const { user } = await api.loginWithTelegram(telegramUser);
        const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ");
        setVerifiedAs(displayName || user.username || `Telegram #${user.id}`);
        onVerifiedRef.current?.(user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    containerRef.current.innerHTML = "";
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "8");
    script.setAttribute("data-userpic", "false");
    script.setAttribute("data-request-access", "write");
    script.setAttribute("data-onauth", `${callbackName}(user)`);
    containerRef.current.appendChild(script);

    return () => {
      delete window[callbackName];
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, [botUsername]);

  if (!botUsername) return null;

  return (
    <div className="rounded-xl bg-tg-secondaryBg p-3 ring-1 ring-black/5 dark:ring-white/5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-left">
          <p className="text-sm font-semibold">Verify with Telegram</p>
          {verifiedAs ? (
            <p className="text-xs text-tg-hint">Verified as {verifiedAs}</p>
          ) : (
            <p className="text-xs text-tg-hint">Link orders to your Telegram account.</p>
          )}
        </div>
        <div className="min-h-[36px]" ref={containerRef} />
      </div>
      {loading && <p className="mt-2 text-xs text-tg-hint">Verifying...</p>}
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
