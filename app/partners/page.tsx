import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BadgePercent,
  Boxes,
  Camera,
  ChevronRight,
  FileSpreadsheet,
  Handshake,
  Headset,
  MonitorSmartphone,
  Package,
  ReceiptText,
  Send,
  Truck,
} from 'lucide-react';
import { BrandMarquee, Faq, FeatureGrid, SectionHead, StatRow, Steps } from '@/components/partners/PartnerBlocks';
import PartnerLeadForm from '@/components/partners/PartnerLeadForm';
import WholesaleCalculator from '@/components/partners/WholesaleCalculator';
import { PARTNER_USD_RATE_FALLBACK, WHOLESALE_MIN_USD, WHOLESALE_TIERS } from '@/data/partnerTerms';
import { getUsdRate } from '@/lib/adminAnalytics';

export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'Оптовим партнерам — аксесуари оптом',
  description:
    'Мобільні аксесуари оптом від MobiStuff: знижки до 15% від суми $300, особистий менеджер, відправка за 1 робочий день, прайс в Excel, PDF і XML.',
  alternates: { canonical: '/partners' },
};

const faq = [
  {
    q: 'Яка мінімальна сума оптового замовлення?',
    a: `Оптові ціни діють від $${WHOLESALE_MIN_USD} за цінами сайту в перерахунку на гривню за поточним курсом. Мінімальної кількості одного артикулу немає — можна збирати асорті з різних категорій.`,
  },
  {
    q: 'Як рахується знижка?',
    a: 'Знижка застосовується до кожного товару в замовленні від ціни на нашому сайті. Рівень визначається сумою замовлення: чим більше замовлення — тим більша знижка на всі позиції одразу.',
  },
  {
    q: 'Як оплатити замовлення?',
    a: 'Оплата на рахунок ФОП або карткою. Постійним партнерам рівня VIP можемо погодити відстрочку платежу. Усі документи — видаткова накладна та рахунок — надаємо разом із замовленням.',
  },
  {
    q: 'Коли відправите товар?',
    a: 'Збираємо й відправляємо протягом 1 робочого дня після оплати. Доставка Новою Поштою по всій Україні на відділення, поштомат, вантажне відділення або курʼєром.',
  },
  {
    q: 'Чи можна повернути або обміняти товар?',
    a: 'Так. Товар з заводським браком обмінюємо або повертаємо кошти. Діє гарантія виробника — деталі на сторінці «Гарантія».',
  },
  {
    q: 'Чи дасте фото та описи для мого магазину?',
    a: 'Так. Вивантажте прайс з фото та описами в Excel, PDF або XML-фід для Prom і Rozetka. Фото та відео новинок також публікуємо в Telegram.',
  },
];

async function rate() {
  try {
    const r = await getUsdRate();
    return r > 0 ? r : PARTNER_USD_RATE_FALLBACK;
  } catch {
    return PARTNER_USD_RATE_FALLBACK;
  }
}

export default async function PartnersPage() {
  const usdRate = await rate();
  const maxDiscount = WHOLESALE_TIERS.at(-1)?.discount ?? 0;

  return (
    <div className="space-y-20 pb-6 sm:space-y-28">
      {/* ───── Hero ───── */}
      <section className="partner-glow relative overflow-hidden rounded-[28px] px-6 pt-8 pb-10 text-white sm:rounded-[36px] sm:px-12 sm:pt-10 sm:pb-14 lg:px-16">
        <nav aria-label="Навігація" className="flex items-center gap-1.5 text-[13px] text-white/55">
          <Link href="/" className="hover:text-white">Головна</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-white/85">Оптовим партнерам</span>
        </nav>

        <div className="mt-10 grid items-center gap-12 lg:mt-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="rise inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[14px] font-medium ring-1 ring-white/15 backdrop-blur">
              <Handshake className="h-4 w-4 text-accent-bright" />
              Співпраця у форматі опту
            </p>
            <h1 className="display-xl rise mt-6" style={{ '--d': '80ms' } as React.CSSProperties}>
              Бізнес з надійним <span className="text-accent-bright">партнером</span>
            </h1>
            <p className="rise mt-6 max-w-xl text-[17px] leading-relaxed text-white/70 sm:text-[19px]" style={{ '--d': '180ms' } as React.CSSProperties}>
              Збільшуйте прибуток з аксесуарами, які купують щодня. Широкий асортимент, гнучкі умови,
              знижка до {maxDiscount}% на кожен товар і особистий менеджер на всіх етапах співпраці.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ '--d': '280ms' } as React.CSSProperties}>
              <a href="#join" className="btn-primary btn-lg">
                Стати партнером
                <ArrowRight className="h-5 w-5" />
              </a>
              <a href="#prices" className="inline-flex items-center gap-1 text-[17px] font-medium text-white/85 hover:text-white">
                Дивитися умови
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Візуал: рівні знижок, що «плавають» */}
          <div className="relative mx-auto h-[300px] w-full max-w-[440px] sm:h-[380px]" aria-hidden>
            <div className="absolute inset-x-6 bottom-0 flex h-[85%] items-end justify-between gap-3 sm:inset-x-10">
              {[34, 52, 66, 100].map((h, i) => (
                <div
                  key={h}
                  className="rise w-full rounded-t-2xl bg-gradient-to-t from-white/5 to-white/25 ring-1 ring-white/15 backdrop-blur"
                  style={{ height: `${h}%`, '--d': `${300 + i * 110}ms` } as React.CSSProperties}
                />
              ))}
            </div>
            {WHOLESALE_TIERS.map((t, i) => (
              <div
                key={t.id}
                className="float-y absolute rounded-2xl bg-white px-4 py-3 text-ink shadow-[0_20px_50px_-15px_rgb(0_0_0/0.6)]"
                style={{ '--fd': `${i * 700}ms`, left: ['0%', '30%', '58%'][i], top: ['48%', '20%', '-2%'][i] } as React.CSSProperties}
              >
                <div className="text-[12px] font-medium text-ink-2">від ${t.fromUsd}</div>
                <div className="text-[22px] font-semibold leading-tight tracking-tight text-accent sm:text-[26px]">−{t.discount}%</div>
                <div className="text-[13px] font-semibold">{t.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StatRow
        items={[
          { value: '5000+', label: 'товарів у наявності' },
          { value: '1 день', label: 'збірка й відправка' },
          { value: `до ${maxDiscount}%`, label: 'знижка на кожен товар' },
          { value: '9+', label: 'перевірених брендів' },
        ]}
      />

      {/* ───── Кроки ───── */}
      <section>
        <SectionHead
          eyebrow="Як почати"
          title="3 простих кроки — і замовлення вже в дорозі"
          text="Без складних договорів і довгих погоджень. Особистий менеджер супроводжує вас на кожному етапі співпраці."
        />
        <Steps
          items={[
            { title: 'Залиште заявку', text: 'Заповніть коротку форму або напишіть нам. Займає до 2 хвилин, реєстрація ФОП для старту не потрібна.' },
            { title: 'Погодимо умови', text: 'Менеджер звʼяжеться протягом 30 хвилин у робочий час, підбере асортимент і зафіксує ваш рівень знижки.' },
            { title: 'Збираємо й відправляємо', text: 'Після оплати збираємо замовлення та відправляємо Новою Поштою протягом 1 робочого дня.' },
          ]}
        />
        <div className="mt-6 flex items-center gap-4 rounded-[22px] bg-accent-soft px-6 py-5 sm:px-8">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white">
            <Headset className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <p className="text-[16px] font-medium text-ink sm:text-[18px]">Особистий менеджер супроводжує вас на всіх етапах співпраці з нашою компанією.</p>
        </div>
      </section>

      {/* ───── Ціни ───── */}
      <section id="prices" className="partner-glow scroll-mt-24 overflow-hidden rounded-[28px] px-6 py-12 text-white sm:rounded-[36px] sm:px-12 sm:py-16 lg:px-16">
        <SectionHead
          dark
          eyebrow="Ціни"
          title="Гнучка система цін і відстрочка платежу"
          text="Працюємо з оптовими клієнтами та дропшиперами. Для нових партнерів ціна залежить від суми замовлення, для постійних — індивідуальні умови, які погоджує менеджер."
        />
        <p className="mb-6 text-center text-[19px] font-semibold sm:text-[22px]">Знижка від ціни сайту залежить від суми замовлення:</p>
        <div className="grid gap-4 md:grid-cols-3">
          {WHOLESALE_TIERS.map((t, i) => {
            const top = i === WHOLESALE_TIERS.length - 1;
            return (
              <div
                key={t.id}
                className={`flex flex-col rounded-[24px] p-7 sm:p-8 ${top ? 'bg-accent text-white' : 'bg-white text-ink'}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className={`text-[13px] font-semibold uppercase tracking-wide ${top ? 'text-white/75' : 'text-accent'}`}>від</div>
                    <div className="text-[52px] font-semibold leading-none tracking-tight sm:text-[64px]">${t.fromUsd}</div>
                  </div>
                  <span className={`rounded-full px-3.5 py-1.5 text-[17px] font-semibold ${top ? 'bg-white text-accent' : 'bg-accent-soft text-accent'}`}>−{t.discount}%</span>
                </div>
                <div className="mt-10 text-[26px] font-semibold tracking-tight">{t.name}</div>
                <p className={`mt-1 text-[14px] ${top ? 'text-white/80' : 'text-ink-2'}`}>{t.note}</p>
                <ul className={`mt-6 space-y-2.5 border-t pt-6 text-[15px] ${top ? 'border-white/25' : 'border-line-soft'}`}>
                  {t.perks.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <BadgePercent className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${top ? 'text-white' : 'text-accent'}`} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-center text-[14px] text-white/55">
          Сума рахується за цінами сайту в гривнях за поточним курсом. Спецумови для мереж і великих обсягів — у менеджера.
        </p>
      </section>

      <WholesaleCalculator usdRate={usdRate} />

      {/* ───── Інструменти ───── */}
      <section>
        <SectionHead
          eyebrow="Що ви отримуєте"
          title="Інструменти для зручної роботи"
          text="Усе, щоб ви продавали більше й витрачали менше часу на рутину."
        />
        <FeatureGrid
          items={[
            { icon: <MonitorSmartphone />, title: 'Сайт і застосунок', text: 'Обирайте позиції, оформлюйте замовлення в кілька кліків і відстежуйте статус посилки онлайн.' },
            { icon: <FileSpreadsheet />, title: 'Прайс в Excel, PDF і XML', text: 'Актуальні ціни й наявність у зручному форматі. XML-фід підключається до Prom, Rozetka та CRM.' },
            { icon: <Send />, title: 'Telegram з новинками', text: 'Першими дізнавайтесь про нові надходження та акції, забирайте фото й відео для своїх соцмереж.' },
            { icon: <ReceiptText />, title: 'Документи від ФОП', text: 'Рахунок і видаткова накладна до кожного замовлення. Консультуємо щодо оплати та звітності.' },
            { icon: <Camera />, title: 'Контент для продажу', text: 'Якісні фото, описи та характеристики товарів — просто завантажте у свій магазин.' },
            { icon: <Truck />, title: 'Швидка логістика', text: 'Відправка за 1 робочий день Новою Поштою: відділення, поштомат, вантажне або курʼєр.' },
          ]}
        />
      </section>

      {/* ───── Асортимент ───── */}
      <section className="panel grid items-center gap-10 overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p className="text-[15px] font-semibold text-accent">Асортимент</p>
          <h2 className="display-lg mt-2">Усе, що купують до смартфона</h2>
          <p className="mt-5 text-[17px] leading-relaxed text-ink-2">
            Навушники, павербанки, зарядки й кабелі, чохли, захисне скло, автотримачі, колонки, смарт-годинники.
            Ходові позиції завжди в наявності, новинки зʼявляються щотижня.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/catalog" className="btn-dark">
              <Boxes className="h-5 w-5" />
              Відкрити каталог
            </Link>
            <Link href="/dropshipping#export" className="btn-ghost">
              <Package className="h-5 w-5" />
              Завантажити прайс
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ['Навушники', '/category/category-naushniki/category-bluetooth-stereo-garnituri-tws', '/images/besprovodnye-nausniki.webp'],
            ['Павербанки', '/category/category-akkumulyatori-i-powerbank/category-portativnie-batarei', '/images/cifrovoe-ustroistvo-black-power-bank.webp'],
            ['Кабелі', '/category/category-zaryadki-i-kabeli/category-lightning', '/images/usb-kabel-tipa-c-na-sinem-fone.webp'],
            ['Чохли й тримачі', '/category/category-chehli/category-apple', '/images/zensina-s-pomos-u-smartfona-s-rozetkoi.webp'],
          ].map(([label, href, img]) => (
            <Link key={href} href={href} className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[22px] p-5 text-white">
              <Image src={img} alt="" fill sizes="(max-width: 1024px) 50vw, 320px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <span className="relative text-[18px] font-semibold">{label}</span>
              <span className="relative mt-0.5 inline-flex items-center text-[14px] text-white/80">
                Дивитись <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ───── Бренди ───── */}
      <section>
        <SectionHead
          eyebrow="Бренди"
          title="Наші партнери"
          text="Працюємо з офіційними брендами мобільних аксесуарів, які мають великий досвід на ринку та стабільну якість продукції."
        />
        <BrandMarquee />
      </section>

      {/* ───── FAQ ───── */}
      <section>
        <SectionHead eyebrow="Питання" title="Відповіді на популярні питання" />
        <Faq items={faq} />
      </section>

      {/* ───── Заявка ───── */}
      <section id="join" className="scroll-mt-24 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="partner-glow flex flex-col justify-between overflow-hidden rounded-[28px] p-8 text-white sm:p-12">
          <div>
            <p className="text-[15px] font-semibold text-accent-bright">Почніть сьогодні</p>
            <h2 className="display-lg mt-2">Приєднуйтесь і заробляйте разом з нами</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-white/70">
              Залиште заявку — менеджер підбере асортимент під ваш формат і зафіксує персональні умови.
            </p>
          </div>
          <div className="mt-10 rounded-[20px] bg-white/[0.07] p-5 ring-1 ring-white/10">
            <div className="text-[14px] text-white/60">Продаєте онлайн без складу?</div>
            <Link href="/dropshipping" className="mt-1 inline-flex items-center gap-1 text-[18px] font-semibold text-white hover:underline">
              Спробуйте дропшипінг <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <div className="panel p-6 sm:p-10">
          <h3 className="mb-6 text-[24px] font-semibold tracking-tight">Заявка на оптову співпрацю</h3>
          <PartnerLeadForm
            type="wholesale"
            volumes={[`до $${WHOLESALE_MIN_USD}`, ...WHOLESALE_TIERS.map((t) => `від $${t.fromUsd} (${t.name})`)]}
            channelPlaceholder="Магазин, кіоск, Prom, Rozetka, Instagram…"
            submitLabel="Стати партнером"
          />
        </div>
      </section>
    </div>
  );
}
