"use client";

import { useEffect, useRef } from "react";
import { trackEvent, type AnalyticsEventName, type AnalyticsEvents } from "@/lib/analytics";

type EventProps<E extends AnalyticsEventName> = { event: E; props: AnalyticsEvents[E] };

/** Link có ghi sự kiện analytics khi bấm. Server Component dùng được bằng cách truyền tên và thuộc tính. */
export default function TrackedLink<E extends AnalyticsEventName>({
  event,
  props,
  ...anchor
}: EventProps<E> & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...anchor}
      onClick={(e) => {
        trackEvent(event, props);
        anchor.onClick?.(e);
      }}
    />
  );
}

/** Ghi sự kiện một lần khi component hiển thị (ví dụ mở trang model). Không gửi gì khi render phía server. */
export function TrackOnMount<E extends AnalyticsEventName>({ event, props }: EventProps<E>) {
  const sent = useRef(false);
  const latest = useRef({ event, props });
  useEffect(() => {
    // StrictMode chạy effect hai lần ở development; chỉ gửi một lần.
    if (sent.current) return;
    sent.current = true;
    trackEvent(latest.current.event, latest.current.props);
  }, []);
  return null;
}
