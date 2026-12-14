import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import { TodayMenu, formatMonthDay } from "@/lib/menu-config";

// Login хуудсан дээрх өнөөдрийн цэс. Цэс нэвтрэлтгүй ч үндсэн домэйнээр
// орсон хүн шууд /login-д буудаг тул цэс рүү орох зам энд байх ёстой.
// Login гол үйлдэл хэвээр: desktop дээр хоосон байсан цэнхэр хэсгийг,
// утсан дээр формын доорх жижиг картыг л ашиглана.

const ENTER =
  "animate-in fade-in duration-300 ease-out motion-reduce:animate-none";

/** Desktop: картын баруун цэнхэр хэсэг. */
export function TodayMenuPanel({ menu }: { menu: TodayMenu }) {
  return (
    <section
      aria-labelledby="login-today-menu"
      className={`relative hidden flex-col justify-between gap-6 overflow-hidden bg-brand-500 px-9 pt-9 pb-8 text-white md:flex ${ENTER}`}
    >
      <LogoMark className="pointer-events-none absolute -right-16 -bottom-14 w-72 text-white/[0.05]" />

      <div className="relative flex flex-col gap-1">
        <h2 id="login-today-menu" className="type-h3 font-semibold">
          Өнөөдрийн цэс
        </h2>
        <p className="text-sm text-brand-300">
          {menu.weekday}, {formatMonthDay(menu.date)}
        </p>
      </div>

      <dl className="relative">
        {menu.lines.map((line) => (
          <div
            key={line.key}
            className="grid grid-cols-[88px_minmax(0,1fr)] items-baseline gap-3 border-t border-white/15 py-3"
          >
            <dt className="text-[13px] text-brand-300">{line.label}</dt>
            <dd className="text-base leading-snug font-medium">{line.dish}</dd>
          </div>
        ))}
      </dl>

      <Link
        href="/menu"
        className="relative inline-flex h-11 items-center gap-2 self-start rounded-control bg-white/12 px-4 text-[15px] font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        7 хоногийн цэс харах
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}

/**
 * Утас: цэнхэр хэсэг нуугддаг тул формын доор жижиг карт. Бүхэлдээ холбоос.
 * Нэг нүдэнд таслалаар хэд хэдэн хоол байж болно — мөр бүрийг нэг мөрөнд
 * тасалж, бүтэн жагсаалтыг /menu-д үлдээнэ.
 */
export function TodayMenuCard({ menu }: { menu: TodayMenu }) {
  return (
    <Link
      href="/menu"
      className={`flex items-center gap-3 rounded-xl bg-brand-500 py-4 pr-4 pl-[18px] text-white transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 md:hidden ${ENTER}`}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-[13px] font-medium text-brand-300">
          Өнөөдрийн цэс · {menu.weekday}
        </span>
        <span className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-0.5 text-[15px] leading-snug">
          {menu.lines.slice(0, 2).map((line) => (
            <span key={line.key} className="contents">
              <span className="text-brand-300">{line.short}</span>
              <span className="truncate font-medium">{line.dish}</span>
            </span>
          ))}
        </span>
      </span>
      <span className="grid size-11 shrink-0 place-items-center rounded-control bg-white/12">
        <ChevronRight className="size-[18px]" aria-hidden />
      </span>
    </Link>
  );
}
