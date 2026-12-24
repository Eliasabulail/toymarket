"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AGE_BUCKETS } from "@toymarket/shared";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { SparkleIcon } from "./Mascot";

/** Age bucket chips: All ages, 0–2, 3–5, 6–8, 9–12 (home filter). */
export function AgeChips({ active }: { active?: string }) {
  const { t } = useLocale();
  const chip = (on: boolean) =>
    `flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-[13.5px] font-bold transition active:scale-95 ${
      on ? "bg-sage-300 text-sage-900 shadow-soft" : "bg-white text-plum-500 shadow-soft hover:text-blush-600"
    }`;
  return (
    <div className="no-scrollbar -mx-6 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <Link href="/" className={chip(!active)} aria-current={!active ? "page" : undefined}>
        {t.common.allAges}
      </Link>
      {AGE_BUCKETS.map((bucket) => (
        <Link
          key={bucket}
          href={`/?age=${bucket}`}
          className={chip(active === bucket)}
          aria-current={active === bucket ? "page" : undefined}
        >
          {fmt(t.common.years, { range: bucket.replace("-", "–") })}
        </Link>
      ))}
    </div>
  );
}

/** Hero Gift Finder entry: type who it's for, land in chat pre-asked. */
export function AiHero() {
  const router = useRouter();
  const { t } = useLocale();
  const [q, setQ] = useState("");
  return (
    <div className="relative z-[2] mx-auto mt-5 max-w-2xl">
      <form
        className="flex overflow-hidden rounded-full bg-white p-1.5 shadow-card"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/chat${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          enterKeyHint="send"
          placeholder={t.home.aiPlaceholder}
          aria-label={t.chat.title}
          className="min-h-[48px] min-w-0 flex-1 bg-transparent px-4 text-base font-semibold text-plum-900 outline-none placeholder:text-plum-300"
        />
        <button className="flex shrink-0 items-center gap-1.5 rounded-full bg-sage-300 px-4 font-bold text-sage-900 transition hover:bg-sage-200 sm:px-5">
          <SparkleIcon className="h-4 w-4" /> {t.home.aiAsk}
        </button>
      </form>
      <div className="no-scrollbar -mx-6 mt-3 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
        {t.home.prompts.map((p) => (
          <Link
            key={p}
            href={`/chat?q=${encodeURIComponent(p)}`}
            className="flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white/85 px-3.5 text-xs font-bold text-plum-600 shadow-soft transition hover:bg-white sm:min-h-0 sm:py-1.5"
          >
            {p}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Sweet-deals countdown to midnight. */
export function Countdown() {
  const { t } = useLocale();
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const ms = end.getTime() - now.getTime();
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      setLeft(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12.5px] font-bold text-blush-600 shadow-soft">
      ⚡ {fmt(t.common.endsIn, { time: left || "--:--:--" })}
    </span>
  );
}
