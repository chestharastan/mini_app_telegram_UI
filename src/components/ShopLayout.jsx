import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "../store/cart";
import { isInsideTelegram, telegramShopUrl, tg } from "../telegram";
import { CartIcon, PackageIcon, StoreIcon, TelegramIcon } from "./icons";

const SHOP_NAME = import.meta.env.VITE_SHOP_NAME || "Shop";

const navItems = [
  { to: "/", label: "Shop", Icon: StoreIcon, end: true },
  { to: "/cart", label: "Cart", Icon: CartIcon },
  { to: "/orders", label: "Orders", Icon: PackageIcon },
];

export default function ShopLayout() {
  const { count } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const insideTelegram = isInsideTelegram();
  const tgUrl = telegramShopUrl();

  // Wire the Telegram hardware/back button to in-app navigation.
  useEffect(() => {
    if (!tg?.BackButton) return;
    const atRoot = location.pathname === "/";
    if (atRoot) {
      tg.BackButton.hide();
    } else {
      tg.BackButton.show();
    }
    const handler = () => navigate(-1);
    tg.BackButton.onClick(handler);
    return () => tg.BackButton.offClick(handler);
  }, [location.pathname, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-tg-bg text-tg-text">
      {/* Web-only header: brand + desktop nav + hand-off into Telegram.
          Hidden in the Mini App where Telegram provides its own chrome. */}
      {!insideTelegram && (
        <header className="sticky top-0 z-20 border-b border-black/5 dark:border-white/10 bg-tg-bg/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <NavLink to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-tg-button text-tg-buttonText">
                <StoreIcon className="h-[18px] w-[18px]" />
              </span>
              {SHOP_NAME}
            </NavLink>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-tg-secondaryBg text-tg-text"
                        : "text-tg-hint hover:text-tg-text"
                    }`
                  }
                >
                  <span className="relative" id={label === "Cart" ? "cart-nav-icon-desktop" : undefined}>
                    <Icon className="h-4 w-4" />
                    {label === "Cart" && count > 0 && <Badge count={count} />}
                  </span>
                  {label}
                </NavLink>
              ))}
            </nav>

            {tgUrl && (
              <a
                href={tgUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-[#2AABEE] text-white text-sm font-semibold px-3.5 py-1.5 transition-opacity hover:opacity-90 active:opacity-80"
              >
                <TelegramIcon />
                <span className="hidden sm:inline">Open in Telegram</span>
                <span className="sm:hidden">Telegram</span>
              </a>
            )}
          </div>
        </header>
      )}

      <main className="flex-1 w-full pb-24 md:pb-12">
        <Outlet />
      </main>

      {/* Bottom tab bar: always shown inside Telegram, mobile-only on the web. */}
      <nav
        className={`fixed inset-x-0 bottom-0 z-20 border-t border-black/10 dark:border-white/10 bg-tg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)] ${
          insideTelegram ? "" : "md:hidden"
        }`}
      >
        <div className="mx-auto grid max-w-xl grid-cols-3">
          {navItems.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                  isActive ? "text-tg-link" : "text-tg-hint"
                }`
              }
            >
              <span className="relative" id={label === "Cart" ? "cart-nav-icon" : undefined}>
                <Icon className="h-6 w-6" strokeWidth={1.8} />
                {label === "Cart" && count > 0 && <Badge count={count} />}
              </span>
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Badge({ count }) {
  return (
    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] rounded-full bg-red-500 px-1 py-0.5 text-center text-[10px] font-bold leading-none text-white">
      {count}
    </span>
  );
}
