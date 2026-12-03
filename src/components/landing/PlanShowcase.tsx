// Lead-Magnet-Showcase: zeigt das Cover-Mockup des "Gratis-Start-Plan" (PDF)
// plus "Das steckt drin"-Punkte aus dem PDF-Inhalt. Kein Download-Button —
// der Zugang läuft per Mail (Briefing-Vorgabe). Sekundär-CTA scrollt zum
// Formular (#email). Server-Component: rein präsentationell, kein State.

// Farben: Tailwind-Tokens brand-green (Kampagne „Ochtrup nimmt ab", Flyer Dez. 2026).

// Cover-/Mockup-Bild des Gratis-Start-Plans (transparentes 3D-Booklet-Render).
const MOCKUP_SRC = "/images/plan-mockup.png";

type Inclusion = {
  title: string;
  body: string;
};

// Bullets = die vier Seiten des Gratis-Start-Plan-PDFs (Überschriften identisch),
// aus Leser-Sicht formuliert (was er danach weiß/hat).
const INCLUSIONS: Inclusion[] = [
  {
    title: "Warum es diesmal funktioniert",
    body: "Du erkennst, woran es bisher gelegen hat – und warum Hungern, Diätstress und Leistungsdruck bei dir nicht funktioniert haben.",
  },
  {
    title: "Dein 6-Wochen-Startplan",
    body: "Du siehst Woche für Woche, was auf dich zukommt: von der Analyse bis zur Erfolgsmessung, in deinem Tempo.",
  },
  {
    title: "Was für dich drin ist",
    body: "Alles auf einen Blick, bis hin zur Zufriedenheitsgarantie.",
  },
  {
    title: "Die Krankenkasse zahlt",
    body: "Wie du deinen Beitrag zurückbekommst.",
  },
];

export function PlanShowcase() {
  return (
    <section className="bg-cream" aria-labelledby="plan-showcase-heading">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Mockup */}
          <div className="lg:col-span-5">
            <div className="relative">
              {/* Weicher Farbschein hinter dem Cover für Tiefe */}
              <div
                aria-hidden
                className="absolute -inset-6 -z-10 rounded-[2rem] opacity-60 blur-2xl"
                style={{
                  background:
                    "radial-gradient(60% 60% at 50% 40%, rgba(55,103,81,0.22), transparent 70%)",
                }}
              />
              <img
                src={MOCKUP_SRC}
                alt="Cover des Gratis-Start-Plans der Gesundheitscoaches"
                width={640}
                height={640}
                loading="lazy"
                className="mx-auto w-full max-w-sm"
              />
            </div>
          </div>

          {/* Inhalt */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-green/[0.08] px-3 py-1 text-xs font-semibold text-brand-green">
              Kostenlos · in 4 Minuten gelesen
            </div>

            <h2
              id="plan-showcase-heading"
              className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-[#2C2C2A] md:text-4xl lg:text-[2.75rem]"
            >
              Das steckt in deinem Gratis-Start-Plan
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5F5E5A] md:text-lg">
              Dein persönlicher Fahrplan zu Wohlfühlfigur, Schmerzfreiheit und mehr
              Energie — sofort per Mail, in Ruhe durchlesen.
            </p>

            <ul className="mt-8 space-y-4">
              {INCLUSIONS.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-green/10 text-brand-green"
                    aria-hidden
                  >
                    ✓
                  </span>
                  <span className="text-base leading-snug text-[#2C2C2A]">
                    <strong className="font-semibold">{item.title}</strong>
                    <span className="text-[#5F5E5A]"> — {item.body}</span>
                  </span>
                </li>
              ))}
            </ul>

            <a
              href="#email"
              className="mt-9 inline-flex items-center gap-2 rounded-lg bg-brand-green px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-brand-green/90"
            >
              Gratis-Start-Plan sichern →
            </a>
            <p className="mt-3 text-xs text-[#8A857E]">
              Von gesetzlichen Krankenkassen bezuschusst · 100 % unverbindlich
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
