import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Boxes,
  ChevronRight,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FileCheck2,
  Globe,
  Headset,
  Instagram,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Wallet,
} from 'lucide-react';
import { BrandMarquee, Faq, FeatureGrid, SectionHead, StatRow, Steps } from '@/components/partners/PartnerBlocks';
import DropIncomeCalculator from '@/components/partners/DropIncomeCalculator';
import DropOrderLink from '@/components/partners/DropOrderLink';
import PriceListExport from '@/components/partners/PriceListExport';
import { catalogCategory } from '@/data/catalogCategory';
import { DROP_SERVICE_PERCENT, dropPrice } from '@/data/partnerTerms';

export const metadata: Metadata = {
  title: 'Дропшипінг аксесуарів без ФОП',
  description: `Дропшипінг мобільних аксесуарів з MobiStuff: без складу та без реєстрації ФОП. Відправляємо від нашого ФОП, дроп-ціна — ціна сайту +${DROP_SERVICE_PERCENT}%. Прайс в Excel, PDF і XML для Prom та Rozetka.`,
  alternates: { canonical: '/dropshipping' },
};

const examplePrice = 499;
const exampleSell = 749;

const faq = [
  {
    q: 'Як оформити дроп-замовлення?',
    a: 'Додайте товар у кошик і в оформленні, у розділі «Оплата», виберіть «Дропшипінг». Вкажіть отримувача й відділення, від кого замовлення та ціну для клієнта. Окрема заявка чи реєстрація не потрібні.',
  },
  {
    q: 'Чи потрібно реєструвати ФОП?',
    a: 'Ні. Усі посилки оформлюємо та відправляємо від нашого ФОП: створюємо ТТН, пакуємо й приймаємо оплату. Вам достатньо знайти покупця й оформити замовлення на сайті.',
  },
  {
    q: 'Як формується дроп-ціна?',
    a: `Дроп-ціна — це ціна товару на нашому сайті плюс ${DROP_SERVICE_PERCENT}% за оформлення через наш ФОП, пакування та відправку. Ціну для свого клієнта ви встановлюєте самі, а різниця — ваш заробіток.`,
  },
  {
    q: 'Як я отримаю свої гроші?',
    a: 'Спочатку ви оплачуєте нам дроп-ціну товару. Ми відправляємо посилку з накладеним платежем на вашу ціну для клієнта, а після того як клієнт забрав посилку, перераховуємо ці гроші вам на картку. Якщо клієнт заплатив вам наперед, відправляємо без накладеного платежу.',
  },
  {
    q: 'Чиє імʼя бачить покупець?',
    a: 'Відправник — наш ФОП, але в посилці немає наших цін, реклами чи візиток. Клієнт отримує тільки товар.',
  },
  {
    q: 'Що робити, якщо клієнт не забрав посилку або повернув товар?',
    a: 'Повернення приймаємо протягом 14 днів за правилами магазину. Якщо клієнт не забрав посилку, оплачуєте лише вартість доставки в обидва боки за тарифами Нової Пошти.',
  },
  {
    q: 'Як отримати фото й описи товарів?',
    a: 'Кнопками вгорі сторінки: Excel з описами, фото та посиланнями, PDF для клієнтів або XML-фід, який імпортується в Prom, Rozetka, Хорошоп чи OpenCart і щогодини оновлює ціни та наявність.',
  },
];

export default function DropshippingPage() {
  const categories = catalogCategory.map((c) => ({
    slug: c.slug,
    title: c.title,
    subcategories: c.subcategories.map((s) => ({ slug: s.slug, title: s.title })),
  }));
  const exampleDrop = dropPrice(examplePrice);

  return (
    <div className="space-y-20 pb-6 sm:space-y-28">
      {/* ───── Hero ───── */}
      <section className="partner-glow relative overflow-hidden rounded-[28px] px-6 pt-8 pb-10 text-white sm:rounded-[36px] sm:px-12 sm:pt-10 sm:pb-14 lg:px-16">
        <nav aria-label="Навігація" className="flex items-center gap-1.5 text-[13px] text-white/55">
          <Link href="/" className="hover:text-white">Головна</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/partners" className="hover:text-white">Партнерам</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-white/85">Дропшипінг</span>
        </nav>

        <div className="mt-10 grid items-center gap-12 lg:mt-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="rise inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[14px] font-medium ring-1 ring-white/15 backdrop-blur">
              <PackageCheck className="h-4 w-4 text-accent-bright" />
              Дропшипінг з MobiStuff
            </p>
            <h1 className="display-xl rise mt-6" style={{ '--d': '80ms' } as React.CSSProperties}>
              Продавайте без складу <span className="text-accent-bright">і без ФОП</span>
            </h1>
            <p className="rise mt-6 max-w-xl text-[17px] leading-relaxed text-white/70 sm:text-[19px]" style={{ '--d': '180ms' } as React.CSSProperties}>
              Ви знаходите покупця — ми пакуємо й відправляємо від нашого ФОП. Не потрібно стартового капіталу,
              реєстрації чи закупівлі товару наперед.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ '--d': '280ms' } as React.CSSProperties}>
              <a href="#join" className="btn-primary btn-lg">
                Почати продавати
                <ArrowRight className="h-5 w-5" />
              </a>
              <a href="#export" className="inline-flex items-center gap-1 text-[17px] font-medium text-white/85 hover:text-white">
                Прайс за категоріями
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
            <div className="rise mt-9" style={{ '--d': '340ms' } as React.CSSProperties}>
              <p className="text-[14px] text-white/60">Вивантажити всі товари одразу:</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {[
                  { icon: <FileSpreadsheet />, label: 'Excel', href: '/api/dropshipping/price-list?format=csv&inStock=1' },
                  { icon: <FileCode2 />, label: 'XML для Prom і Rozetka', href: '/api/dropshipping/price-list?format=xml&markup=20&inStock=1', file: 'mobistuff-drop.xml' },
                  { icon: <FileText />, label: 'PDF', href: '/api/dropshipping/price-list?format=pdf&inStock=1', file: 'mobistuff-drop.pdf' },
                ].map((f) => (
                  <a
                    key={f.label}
                    href={f.href}
                    download={f.file ?? ''}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-[15px] font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:text-accent-bright"
                  >
                    {f.icon}
                    {f.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Візуал: як складається ціна */}
          <div className="relative mx-auto w-full max-w-[420px]" aria-hidden>
            <div className="rise rounded-[26px] bg-white p-6 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] sm:p-7" style={{ '--d': '320ms' } as React.CSSProperties}>
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold">Приклад замовлення</span>
                <span className="rounded-full bg-accent-soft px-3 py-1 text-[12px] font-semibold whitespace-nowrap text-accent">ТТН від ФОП</span>
              </div>
              <div className="mt-6 space-y-3 text-[15px]">
                <div className="flex justify-between"><span className="text-ink-2">Ціна на сайті</span><span>{examplePrice} ₴</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Сервіс ФОП +{DROP_SERVICE_PERCENT}%</span><span>+{exampleDrop - examplePrice} ₴</span></div>
                <div className="flex justify-between border-t border-line-soft pt-3 font-semibold"><span>Ваша дроп-ціна</span><span>{exampleDrop} ₴</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Ви продаєте за</span><span>{exampleSell} ₴</span></div>
              </div>
              <div className="mt-6 flex items-center justify-between rounded-2xl bg-ink px-5 py-4 text-white">
                <span className="text-[14px] text-white/70">Ваш заробіток</span>
                <span className="text-[28px] font-semibold tracking-tight text-accent-bright">+{exampleSell - exampleDrop} ₴</span>
              </div>
            </div>
            <div className="float-y absolute -top-8 -left-3 rounded-2xl bg-accent px-4 py-3 text-white shadow-xl sm:-left-8" style={{ '--fd': '400ms' } as React.CSSProperties}>
              <div className="text-[12px] text-white/80">Старт</div>
              <div className="text-[22px] font-semibold leading-tight">0 ₴</div>
            </div>
          </div>
        </div>
      </section>

      <StatRow
        items={[
          { value: '5000+', label: 'товарів для продажу' },
          { value: '0 ₴', label: 'стартовий капітал' },
          { value: `+${DROP_SERVICE_PERCENT}%`, label: 'до ціни сайту — і все' },
          { value: '14 днів', label: 'на повернення' },
        ]}
      />

      {/* ───── Прайс ───── */}
      <section id="export" className="scroll-mt-24">
        <SectionHead
          eyebrow="Прайс"
          title="Вивантажте товари у зручному форматі"
          text={`Ціни сайту та дроп-ціни (+${DROP_SERVICE_PERCENT}%) з фото, описами й посиланнями. Оберіть категорію або забирайте весь каталог.`}
        />
        <PriceListExport categories={categories} />
      </section>

      {/* ───── Переваги ───── */}
      <section>
        <SectionHead
          eyebrow="Переваги"
          title="Дропшипінг з MobiStuff — це найпростіший старт"
          text="Мінімум ризиків і прості умови. Товар зберігається на нашому складі, ми відправляємо його напряму вашому клієнту."
        />
        <FeatureGrid
          items={[
            { icon: <FileCheck2 />, title: 'Без реєстрації ФОП', text: 'Посилки йдуть від нашого ФОП: ТТН, пакування й прийом оплати — на нас. Вам не потрібні каса, рахунок і звітність.' },
            { icon: <Wallet />, title: 'Без вкладень', text: 'Нічого не купуєте наперед і не тримаєте залишків. Платите за товар тільки тоді, коли клієнт вже замовив.' },
            { icon: <Boxes />, title: 'Ходовий асортимент', text: 'Навушники, павербанки, зарядки, чохли, скло, колонки та годинники — аксесуари, які купують щодня.' },
            { icon: <PackageCheck />, title: 'Відправка за 1 день', text: 'Збираємо та відправляємо Новою Поштою протягом 1 робочого дня. Без наших цін і реклами в посилці.' },
            { icon: <ShieldCheck />, title: 'Гарантія та повернення', text: 'Перевірені бренди та гарантія виробника. Повернення приймаємо протягом 14 днів.' },
            { icon: <Headset />, title: 'Підтримка менеджера', text: 'Допоможемо обрати нішу, підкажемо хіти продажів і відповімо на питання ваших клієнтів.' },
          ]}
        />
      </section>

      {/* ───── Де продавати ───── */}
      <section>
        <SectionHead eyebrow="Канали" title="Де продавати" text="Розміщуйте товари там, де вже є ваші покупці. Прайс і фото завантажуєте одним файлом." />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: <Globe />, title: 'Власний сайт', text: 'Інтернет-магазин на Хорошоп, OpenCart, Shopify, WordPress чи лендинг — підключіть XML-фід.' },
            { icon: <Store />, title: 'Маркетплейси', text: 'Prom, Rozetka, OLX, Epicentr та інші. Імпорт товарів з фото й описами за кілька хвилин.' },
            { icon: <Instagram />, title: 'Соцмережі й месенджери', text: 'Instagram, TikTok, Facebook, Telegram, Viber. Відправляйте клієнтам гарний PDF-прайс.' },
          ].map((c) => (
            <div key={c.title} className="tile p-7 sm:p-8">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white [&_svg]:h-7 [&_svg]:w-7 [&_svg]:stroke-[1.5]">{c.icon}</span>
              <h3 className="mt-6 text-[22px] font-semibold tracking-tight">{c.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───── Калькулятор ───── */}
      <section className="partner-glow overflow-hidden rounded-[28px] px-6 py-12 text-white sm:rounded-[36px] sm:px-12 sm:py-16 lg:px-16">
        <SectionHead
          dark
          eyebrow="Калькулятор"
          title="Розрахуйте свій дохід"
          text="Оберіть, скільки товарів плануєте продавати на день і яку наценку ставити. Решту порахуємо за вас."
        />
        <DropIncomeCalculator />
      </section>

      {/* ───── Як почати ───── */}
      <section>
        <SectionHead eyebrow="Як почати" title="Дуже просто!" text="Без заявок і дзвінків: вивантажили товари, продали, оформили замовлення." />
        <Steps
          items={[
            { title: 'Вивантажте товари', text: 'Завантажте весь каталог в Excel, PDF або XML — без реєстрації.' },
            { title: 'Продавайте', text: 'Виставте товари на своєму сайті, маркетплейсі чи в соцмережах.' },
            { title: 'Оформіть замовлення', text: 'Додайте товар у кошик, в оплаті виберіть «Дропшипінг», вкажіть отримувача й свою ціну, оплатіть дроп-ціну. ТТН створюємо ми.' },
            { title: 'Отримайте прибуток', text: 'Відправляємо протягом 1 робочого дня. Коли клієнт забрав посилку, переказуємо накладений платіж вам на картку.' },
          ]}
        />
      </section>

      {/* ───── Бренди ───── */}
      <section>
        <SectionHead eyebrow="Бренди" title="Продавайте перевірені бренди" />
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
            <p className="text-[15px] font-semibold text-accent-bright">Старт за 1 день</p>
            <h2 className="display-lg mt-2">Почніть заробляти на дропшипінгу</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-white/70">
              Оформлюйте замовлення своїх клієнтів прямо на сайті — ми відправимо їх від нашого ФОП.
            </p>
          </div>
          <div className="mt-10 grid gap-3 text-[15px]">
            {[
              [ShoppingBag, 'Без закупівлі товару'],
              [FileCheck2, 'Без реєстрації ФОП'],
              [RotateCcw, '14 днів на повернення'],
            ].map(([Icon, label]) => {
              const I = Icon as typeof ShoppingBag;
              return (
                <div key={label as string} className="flex items-center gap-3">
                  <I className="h-5 w-5 text-accent-bright" />
                  {label as string}
                </div>
              );
            })}
          </div>
          <div className="mt-8 rounded-[20px] bg-white/[0.07] p-5 ring-1 ring-white/10">
            <div className="text-[14px] text-white/60">Хочете купувати партіями дешевше?</div>
            <Link href="/partners" className="mt-1 inline-flex items-center gap-1 text-[18px] font-semibold text-white hover:underline">
              Оптові умови <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <div className="panel flex flex-col p-6 sm:p-10">
          <h3 className="text-[24px] font-semibold tracking-tight">Оформити дроп-замовлення</h3>
          <ol className="mt-6 space-y-5 text-[15px] leading-relaxed text-ink-2">
            {[
              ['Додайте товар у кошик', 'Знайдіть у каталозі те, що замовив ваш клієнт.'],
              ['В оплаті виберіть «Дропшипінг»', 'Вкажіть, кому й куди відправити, від кого, та свою ціну для клієнта.'],
              ['Оплатіть дроп-ціну', 'Реквізити й номер замовлення — одразу після оформлення.'],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[14px] font-semibold text-accent">{i + 1}</span>
                <span>
                  <b className="block text-[17px] font-semibold text-ink">{title}</b>
                  {text}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <DropOrderLink href="/catalog" className="btn-primary btn-lg">
              Вибрати товар
              <ArrowRight className="h-5 w-5" />
            </DropOrderLink>
            <DropOrderLink href="/checkout" className="link-more text-[15px]">
              Товар уже в кошику
              <ChevronRight className="h-4 w-4" />
            </DropOrderLink>
          </div>
          <p className="mt-6 text-[14px] text-ink-3">
            Залишились питання? <Link href="/contacts" className="text-accent hover:underline">Напишіть нам</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
