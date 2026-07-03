// Thin wrapper around the Telegram WebApp SDK (window.Telegram.WebApp).
// Falls back gracefully when opened in a normal browser (e.g. local dev / admin panel).

export const tg = window.Telegram?.WebApp;

export function initTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  applyTheme();
  tg.onEvent("themeChanged", applyTheme);
}

function applyTheme() {
  if (!tg) return;
  const p = tg.themeParams || {};
  const root = document.documentElement.style;
  const set = (name, value) => value && root.setProperty(name, value);
  set("--tg-bg", p.bg_color);
  set("--tg-text", p.text_color);
  set("--tg-hint", p.hint_color);
  set("--tg-link", p.link_color);
  set("--tg-button", p.button_color);
  set("--tg-button-text", p.button_text_color);
  set("--tg-secondary-bg", p.secondary_bg_color);
}

// Raw initData string sent to the backend for validation on every request.
export function getInitData() {
  return tg?.initData || "";
}

export function getTelegramUser() {
  return tg?.initDataUnsafe?.user || null;
}

export function isInsideTelegram() {
  return Boolean(tg?.initData);
}

export function telegramBotUsername() {
  const bot = (import.meta.env.VITE_TG_BOT_USERNAME || "").trim().replace(/^@/, "");
  // A bot token in this public env var would leak credentials and create a bad t.me link.
  if (!bot || bot.includes(":")) return "";
  return bot;
}

// Deep link for web visitors to open the shop inside Telegram.
// VITE_TG_BOT_USERNAME is the bot's @username (without @); if the bot has a
// named Mini App, set VITE_TG_APP_NAME too for a direct t.me/bot/app link.
export function telegramShopUrl() {
  const bot = telegramBotUsername();
  if (!bot) return "";
  const app = import.meta.env.VITE_TG_APP_NAME;
  return app ? `https://t.me/${bot}/${app}` : `https://t.me/${bot}`;
}

export function hapticImpact(style = "light") {
  tg?.HapticFeedback?.impactOccurred?.(style);
}

export function showAlert(message) {
  if (tg?.showAlert) tg.showAlert(message);
  else window.alert(message);
}

// ---- MainButton helpers (the big native button at the bottom of the Mini App) ----
export function showMainButton(text, onClick) {
  if (!tg?.MainButton) return () => {};
  const mb = tg.MainButton;
  mb.setText(text);
  mb.show();
  mb.enable();
  mb.onClick(onClick);
  return () => {
    mb.offClick(onClick);
    mb.hide();
  };
}

export function setMainButtonLoading(loading) {
  if (!tg?.MainButton) return;
  if (loading) tg.MainButton.showProgress();
  else tg.MainButton.hideProgress();
}
