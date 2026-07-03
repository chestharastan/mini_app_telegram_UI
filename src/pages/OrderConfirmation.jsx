import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api";
import { money } from "../lib/format";
import { isInsideTelegram, telegramShopUrl } from "../telegram";
import { Spinner } from "../components/ui";
import { CheckCircleIcon } from "../components/icons";

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const insideTelegram = isInsideTelegram();
  const tgUrl = telegramShopUrl();

  useEffect(() => {
    if (!order) api.getOrder(id).then(setOrder).catch(() => {});
  }, [id]);

  if (!order) return <Spinner />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-tg-bg text-tg-text max-w-xl mx-auto">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10 text-green-500">
        <CheckCircleIcon className="h-10 w-10" strokeWidth={1.8} />
      </div>
      <h1 className="text-2xl font-bold">Order placed!</h1>
      <p className="text-tg-hint mt-1">
        Order <span className="font-semibold text-tg-text">#{order.id}</span> · {money(order.total)}
      </p>
      <p className="text-tg-hint mt-3 max-w-xs">
        {insideTelegram
          ? "We've sent a confirmation in the chat. You'll get a message when your order ships."
          : "We'll contact you on the phone number you provided. You can check the status anytime under Orders."}
      </p>

      {!insideTelegram && tgUrl && (
        <a
          href={tgUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 text-tg-link font-medium text-sm"
        >
          Get order updates in Telegram
        </a>
      )}

      <div className="mt-8 flex flex-col gap-3 w-full max-w-xs">
        <Link to="/orders" className="rounded-xl bg-tg-button text-tg-buttonText py-3 font-semibold">
          View my orders
        </Link>
        <Link to="/" className="rounded-xl bg-tg-secondaryBg py-3 font-semibold">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
