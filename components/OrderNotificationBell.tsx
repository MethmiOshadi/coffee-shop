'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

interface CustomerOrderSummary {
  _id: string;
  status: string;
}

export default function OrderNotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const notifiedStatuses = useRef<Record<string, string>>({});
  const isFetchingRef = useRef(false);

  useEffect(() => {
    let phone: string | null = null;
    try {
      const savedCustomer = localStorage.getItem('brew_customer');
      if (!savedCustomer) return;
      const parsed = JSON.parse(savedCustomer) as { phone?: string };
      phone = parsed?.phone ?? null;
    } catch {
      return;
    }

    if (!phone) return;

    let active = true;
    let activeController: AbortController | null = null;

    const checkStatusUpdates = async () => {
      if (!active || document.hidden || isFetchingRef.current) return;

      isFetchingRef.current = true;
      const controller = new AbortController();
      activeController = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);

      try {
        const res = await fetch(
          `/api/customer/orders?phone=${encodeURIComponent(phone!)}`,
          { signal: controller.signal, cache: 'no-store' }
        );
        if (!res.ok) return;

        const json = await res.json();
        if (!active || !json.success || !Array.isArray(json.data)) return;

        const newAlerts: string[] = [];

        (json.data as CustomerOrderSummary[]).forEach((order) => {
          const orderId = order._id;
          const currentStatus = order.status;
          const previousStatus = notifiedStatuses.current[orderId];

          if (!previousStatus) {
            notifiedStatuses.current[orderId] = currentStatus;
          } else if (previousStatus !== currentStatus) {
            notifiedStatuses.current[orderId] = currentStatus;
            newAlerts.push(`Order #${orderId.slice(-6)} is now ${currentStatus}!`);
          }
        });

        if (newAlerts.length > 0 && active) {
          setNotifications((prev) => [...newAlerts, ...prev]);
          setUnreadCount((prev) => prev + newAlerts.length);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          console.error(err);
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (activeController === controller) {
          activeController = null;
        }
        isFetchingRef.current = false;
      }
    };

    const initialDelay = window.setTimeout(checkStatusUpdates, 1500);
    const interval = window.setInterval(checkStatusUpdates, 20000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        void checkStatusUpdates();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      window.clearTimeout(initialDelay);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      activeController?.abort();
    };
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          setUnreadCount(0);
        }}
        className="relative p-2 bg-[#1C1410] border border-[#2E221B] hover:border-[#D2A072]/50 rounded-xl text-white transition"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-[#1C1410] border border-[#2E221B] rounded-2xl shadow-2xl p-4 z-50 space-y-3">
          <div className="flex justify-between items-center border-b border-[#2E221B] pb-2">
            <h4 className="text-xs font-bold text-white">Order Notifications</h4>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[10px] text-[#A39284]"
            >
              ✕
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-2">
            {notifications.length === 0 ? (
              <p className="text-[11px] text-[#A39284] text-center py-4">
                No recent status updates.
              </p>
            ) : (
              notifications.map((msg, idx) => (
                <div
                  key={idx}
                  className="bg-[#0F0A07] border border-[#2E221B] rounded-xl p-2.5 text-[11px] text-[#D2A072]"
                >
                  {msg}
                </div>
              ))
            )}
          </div>

          <Link
            href="/my-orders"
            className="block text-center text-[11px] text-[#D2A072] font-bold hover:underline pt-1"
          >
            View My Orders ➔
          </Link>
        </div>
      )}
    </div>
  );
}