import { BagIcon } from "./icons";

export function Spinner({ className = "" }) {
  return (
    <div className={`flex justify-center py-10 ${className}`}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-tg-hint/30 border-t-tg-link" />
    </div>
  );
}

export function EmptyState({ icon: Icon = BagIcon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-tg-secondaryBg text-tg-hint">
        <Icon className="h-8 w-8" strokeWidth={1.6} />
      </div>
      <p className="font-semibold text-lg">{title}</p>
      {subtitle && <p className="text-tg-hint mt-1 max-w-sm">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div className="m-4 rounded-xl bg-red-50 text-red-700 px-4 py-3 text-sm">{message}</div>
  );
}

// Image with graceful placeholder fallback.
export function ProductImage({ src, alt, className = "" }) {
  return src ? (
    <img src={src} alt={alt} className={`object-cover ${className}`} loading="lazy" />
  ) : (
    <div className={`flex items-center justify-center bg-tg-secondaryBg text-tg-hint ${className}`}>
      <BagIcon className="h-8 w-8" strokeWidth={1.5} />
    </div>
  );
}
