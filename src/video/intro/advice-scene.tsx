import { CalendarCheck, EyeOff, Hand, Target } from "lucide-react";
import type { ComponentType } from "react";
import { useCurrentFrame } from "remotion";
import { Tag } from "@/components/lesson-ui/primitives";
import { cn } from "@/lib/utils";
import { Pop } from "./motion";
import type { SceneProps } from "./scenes";

interface Advice {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  detail: string;
  at: number;
}

const ADVICE: readonly Advice[] = [
  {
    icon: Target,
    title: "الدقة أولًا",
    detail: "السرعة تأتي مع التمرين",
    at: 0.1,
  },
  {
    icon: EyeOff,
    title: "لا تنظر إلى المفاتيح",
    detail: "انظر إلى الشاشة فقط",
    at: 0.36,
  },
  {
    icon: Hand,
    title: "عُد إلى الصف الأوسط",
    detail: "بعد كل حرف",
    at: 0.53,
  },
  {
    icon: CalendarCheck,
    title: "قليل كل يوم",
    detail: "أفضل من كثير مرة واحدة",
    at: 0.8,
  },
];

export function AdviceScene({ frames }: SceneProps) {
  const frame = useCurrentFrame();
  const active = ADVICE.findLastIndex(
    (item) => frame >= Math.round(frames * item.at),
  );
  return (
    <div className="bg-page flex size-full flex-col items-center justify-center gap-8 px-20 pb-24">
      <Tag>نصائح للبداية</Tag>
      <div className="grid w-full max-w-[980px] grid-cols-2 gap-5">
        {ADVICE.map((item, index) => {
          const Icon = item.icon;
          const shown = index <= active;
          return (
            <div key={item.title} className={cn(!shown && "invisible")}>
              <Pop delay={Math.round(frames * item.at)}>
                <div
                  className={cn(
                    "flex items-center gap-5 rounded-3xl border-2 bg-white px-7 py-6 transition-none",
                    index === active
                      ? "border-brand-deep shadow-[0_14px_34px_rgba(29,78,216,0.18)]"
                      : "border-line",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-16 shrink-0 items-center justify-center rounded-2xl",
                      index === active
                        ? "bg-brand-deep text-white"
                        : "bg-brand-wash text-brand-deep",
                    )}
                  >
                    <Icon className="size-8" strokeWidth={2.2} />
                  </span>
                  <span className="flex flex-col gap-1">
                    <b className="text-[26px] font-extrabold">{item.title}</b>
                    <span className="text-ink-soft text-lg">{item.detail}</span>
                  </span>
                </div>
              </Pop>
            </div>
          );
        })}
      </div>
    </div>
  );
}
