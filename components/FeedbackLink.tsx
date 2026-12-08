import type { AnalyticsEvents } from "@/lib/analytics";
import { prefilledFormUrl, type FeedbackField, type FormConfig } from "@/lib/feedback";
import TrackedLink from "./TrackedLink";
import styles from "./FeedbackLink.module.css";

/** Link tới Google Form phản hồi (điền sẵn nếu được). Chưa có form thì nói rõ, không hiện link hỏng. */
export default function FeedbackLink({
  form,
  values,
  children,
  variant = "link",
  track,
}: {
  form: FormConfig | null;
  values?: Partial<Record<FeedbackField, string>>;
  children: React.ReactNode;
  variant?: "link" | "button";
  /** Sự kiện analytics ghi khi bấm link. */
  track?:
    | { event: "report_click"; props: AnalyticsEvents["report_click"] }
    | { event: "model_request_click"; props: AnalyticsEvents["model_request_click"] };
}) {
  const href = prefilledFormUrl(form, values);
  if (!href) {
    return (
      <span className={styles.unavailable}>
        {children} <span className={styles.note}>(kênh phản hồi chưa mở)</span>
      </span>
    );
  }
  const anchor = {
    href,
    target: "_blank",
    rel: "noreferrer",
    className: variant === "button" ? styles.button : undefined,
    children: (
      <>
        {children}
        <span className={styles.srOnly}> (mở trong thẻ mới)</span>
      </>
    ),
  };
  if (!track) return <a {...anchor} />;
  return track.event === "report_click" ? (
    <TrackedLink event="report_click" props={track.props} {...anchor} />
  ) : (
    <TrackedLink event="model_request_click" props={track.props} {...anchor} />
  );
}
