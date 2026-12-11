"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitcher, useLanguage } from "../components/LanguageProvider";
import { siteText } from "../lib/site-copy";
import "./site-language.css";

const activities = [
  {
    name: "Gym",
    title: "Show up with a plan.",
    description:
      "From your first set to your next personal best. Give every session a little more direction.",
    image: "/assets/campaign.webp",
    alt: "Two adults resting in a naturally lit gym",
    label: "STRENGTH / IN YOUR CORNER",
    example: "Chest + Triceps · Back + Biceps · Shoulders + Legs",
    detail: "Also choose Push/Pull/Legs, one muscle per day or full body. Find equipment alternatives and simple exercise steps.",
    number: "01",
  },
  {
    name: "Home",
    title: "Your space. Your pace.",
    description:
      "A mat, a little floor space and a moment for yourself. Build a routine around the day you actually have.",
    image: "/assets/yoga.webp",
    alt: "An adult practising movement in a bright, quiet studio",
    label: "AT HOME / ON YOUR TERMS",
    example: "A no-equipment start",
    detail: "Explore bodyweight sessions and simple routines.",
    number: "02",
  },
  {
    name: "Yoga",
    title: "Find a little room to breathe.",
    description:
      "Make space for movement, balance and slower moments. Choose a flow that fits your time.",
    image: "/assets/yoga.webp",
    alt: "An adult practising a standing yoga pose",
    label: "YOGA / FIND YOUR FLOW",
    example: "A gentler kind of strong",
    detail: "Explore timed flows and a calmer daily rhythm.",
    number: "03",
  },
  {
    name: "Running",
    title: "Take the long way home.",
    description:
      "Start with the next outing. Make room for easy days, run-walk sessions and time on your feet.",
    image: null,
    alt: "",
    label: "RUNNING / ONE STEP AT A TIME",
    example: "Time over distance",
    detail: "A simple run-walk timer to help you get started.",
    number: "04",
  },
  {
    name: "Calisthenics",
    title: "Strength you can take anywhere.",
    description:
      "Build your relationship with movement. Explore bodyweight foundations and keep a record of each session.",
    image: null,
    alt: "",
    label: "BODYWEIGHT / BUILT BY YOU",
    example: "Start with the basics",
    detail: "Push, pull and practise at your own level.",
    number: "05",
  },
];

function Plus({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function Brand() {
  return (
    <span className="wordmark">
      gymbuzz
      <span className="brand-square" aria-hidden="true" />
    </span>
  );
}

export default function HomePage() {
  const { language, c } = useLanguage();
  const s = (value: string) => siteText(value, language);
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [guide, setGuide] = useState<string | null>(null);
  const guideDialog = useRef<HTMLDialogElement>(null);
  const current = activities[active];

  useEffect(() => {
    if (guide) guideDialog.current?.showModal();
  }, [guide]);
  function openPlanner() {
    window.location.assign("/train/?planner=1");
  }
  function chooseActivity(index: number) {
    setActive(index);
  }
  const guideCopy: Record<
    string,
    { title: string; subtitle: string; items: string[] }
  > = {
    "Training shoes": {
      title: "Start with the right fit.",
      subtitle: "Training shoes",
      items: [
        "Choose a stable, comfortable fit for the activity you actually do.",
        "Try the pair on and check the return policy before buying.",
        "Compare support and grip. A running shoe and a lifting shoe serve different purposes.",
      ],
    },
    "Everyday essentials": {
      title: "Keep your kit simple.",
      subtitle: "Everyday essentials",
      items: [
        "A bottle you will refill, a towel and a bag that fits your day are a useful start.",
        "For bands and other resistance equipment, check the material, condition and safe-use instructions.",
        "Buy for the routine you have, then add equipment as your needs become clearer.",
      ],
    },
    "Home setup": {
      title: "Make space for movement.",
      subtitle: "Home setup",
      items: [
        "Measure your available floor space before choosing equipment.",
        "Check floor protection, storage and the manufacturer’s load limits.",
        "Start small with suitable basics. Use reviewed instructions for any installation.",
      ],
    },
  };

  return (
    <div className="landing">
      <a className="skip-link" href="#main">{s("Skip to content")}</a>
      <header className="site-header">
        <Link href="/" aria-label={s("GymBuzz home")}>
          <Brand />
        </Link>
        <nav className="desktop-links" aria-label={s("Main navigation")}>
          <a href="#movement">{s("Train")}</a>
          <Link href="/nutrition/">{s("Eat well")}</Link>
          <a href="#the-method">{s("The approach")}</a>
          <a href="#gear">{s("Gear")}</a>
        </nav>
        <div className="header-actions">
          <LanguageSwitcher compact />
          <Link className="header-login" href="/train/">{s("Open training")}</Link>
          <button className="button button-small" onClick={openPlanner}>{s("Build my routine")}</button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={s(menuOpen ? "Close navigation" : "Open navigation")}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-menu" aria-label={s("Mobile main navigation")}>
            <a href="#movement" onClick={() => setMenuOpen(false)}>{s("Train")}</a>
            <Link href="/nutrition/">{s("Eat well")}</Link>
            <a href="#the-method" onClick={() => setMenuOpen(false)}>{s("The approach")}</a>
            <a href="#gear" onClick={() => setMenuOpen(false)}>{s("Gear")}</a>
            <Link href="/train/">{s("Open training")}</Link>
          </nav>
        )}
      </header>

      <main id="main">
        <section className="hero page-wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="label-rule" />{s("MADE FOR YOUR EVERYDAY")}</p>
            <h1 id="hero-title">{c("YOUR KIND", "आपकी अपनी", "APNE TAREEKE")}<br />{c("OF ", "", "SE ")}<span>{s("STRONG.")}</span>
            </h1>
            <p className="hero-intro">{s("A good workout.")}<br />{s("Food that feels like home.")}<br />{s("A little more you, every day.")}</p>
            <div className="hero-buttons">
              <button className="button button-blue" onClick={openPlanner}>{s("Find my routine")}</button>
              <a className="text-link" href="#movement">{s("Explore workouts")}</a>
            </div>
            <div className="hero-footnote">
              <span>{s("GYM TO GHAR.")}</span>
              <p>{s("One fitness space. Built around real life.")}</p>
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src="/assets/campaign.webp"
              alt={s("Two adults in a sunlit gym, ready for their next session")}
              fetchPriority="high"
              width="1122"
              height="1402"
            />
            <figcaption>
              <span>{s("EVERYDAY PEOPLE.")}<br />{s("EVERYDAY ATHLETES.")}</span>
              <span className="image-index">GB / 01</span>
            </figcaption>
          </figure>
        </section>
        <div className="discipline-strip" aria-label={s("Activities supported")}>
          <span>{s("GYM")}</span>
          <i />
          <span>{s("HOME")}</span>
          <i />
          <span>{s("YOGA")}</span>
          <i />
          <span>{s("RUNNING")}</span>
          <i />
          <span>{s("CALISTHENICS")}</span>
        </div>

        <section
          id="movement"
          className="movement-section page-wrap section-space"
          aria-labelledby="movement-title"
        >
          <div className="section-heading">
            <p className="eyebrow">{s("01 / FIND YOUR MOVEMENT")}</p>
            <h2 id="movement-title">{s("ONE YOU.")}<br />
              <span className="muted-heading">{s("MORE WAYS TO MOVE.")}</span>
            </h2>
            <p>{s("You don’t have to fit a fitness mould.")}<br />{s("Find something that fits you.")}</p>
          </div>
          <div
            className="activity-tabs"
            role="tablist"
            aria-label={s("Movement type")}
          >
            {activities.map((item, index) => (
              <button
                key={item.name}
                role="tab"
                aria-selected={active === index}
                aria-controls="activity-panel"
                id={`activity-${index}`}
                onClick={() => chooseActivity(index)}
              >
                <span>{item.number}</span>
                {s(item.name)}
                <Plus />
              </button>
            ))}
          </div>
          <div
            id="activity-panel"
            className="activity-panel"
            role="tabpanel"
            aria-labelledby={`activity-${active}`}
          >
            <div className={`activity-art activity-art-${active}`}>
              {current.image ? (
                <img
                  key={current.image}
                  src={current.image}
                  alt={s(current.alt)}
                  loading="lazy"
                  width="800"
                  height="700"
                />
              ) : (
                <div className="movement-poster">
                  <span>
                    {active === 3
                      ? s("OUTSIDE IS CALLING.")
                      : s("NO MACHINES. ALL YOU.")}
                  </span>
                  <strong>
                    {active === 3 ? (
                      <>{s("JUST")}<br />{s("GO.")}</>
                    ) : (
                      <>{s("OWN")}<br />{s("YOUR")}<br />{s("WEIGHT.")}</>
                    )}
                  </strong>
                  <small>
                    {active === 3
                      ? s("RUN / WALK / REPEAT")
                      : s("BODYWEIGHT / EVERYWHERE")}
                  </small>
                </div>
              )}
              <span className="art-caption">{s(current.label)}</span>
            </div>
            <div className="activity-copy">
              <span className="section-counter">/{current.number}</span>
              <h3>{s(current.title)}</h3>
              <p>{s(current.description)}</p>
              <div className="activity-detail">
                <span>{s("YOUR STARTING POINT")}</span>
                <strong>{s(current.example)}</strong>
                <p>{s(current.detail)}</p>
              </div>
              <Link
                href={`/train/?activity=${encodeURIComponent(current.name)}`}
                className="button button-outline"
              >{c(`Explore ${s(current.name)}`, `${s(current.name)} देखें`, `${s(current.name)} dekho`)}
              </Link>
            </div>
          </div>
        </section>

        <section
          id="the-method"
          className="method-section section-space"
          aria-labelledby="method-title"
        >
          <div className="page-wrap method-inner">
            <div className="method-copy">
              <p className="eyebrow">{s("02 / LESS GUESSWORK. MORE GO.")}</p>
              <h2 id="method-title">{s("A PLAN.")}<br />{s("A LITTLE PURPOSE.")}<br />
                <span>{s("YOUR NEXT REP.")}</span>
              </h2>
              <p>{s("Walk in knowing what you’re doing. Keep your sets, reps and sessions in one place, so you can pick up where you left off.")}</p>
              <Link href="/train/" className="button button-white">{s("See the training space")}</Link>
              <div className="method-notes">
                <span>{s("Clear routines")}</span>
                <span>{s("Simple set logging")}</span>
                <span>{s("Your own history")}</span>
              </div>
            </div>
            <div className="product-composition">
              <div className="workout-sheet">
                <div className="sheet-top">
                  <Brand />
                  <span>{s("TRAINING PREVIEW")}</span>
                </div>
                <div className="sheet-date">{s("YOUR SESSION / EXAMPLE")}</div>
                <h3>{s("Chest + Triceps.")}<br />
                  <span>{s("Make it yours.")}</span>
                </h3>
                <div className="sheet-meta">
                  <span>{s("Chest · Triceps · Your equipment")}</span>
                  <span>{s("GYM")}</span>
                </div>
                <div className="sheet-exercise">
                  <span className="exercise-num">01</span>
                  <div>
                    <strong>{s("Dumbbell bench press")}</strong>
                    <small>{s("Log the weight and reps that work for you.")}</small>
                  </div>
                  <span className="sheet-plus">+</span>
                </div>
                <div className="sheet-table">
                  <div>
                    <span>{s("SET")}</span>
                    <span>{s("KG")}</span>
                    <span>{s("REPS")}</span>
                    <span>{s("DONE")}</span>
                  </div>
                  {[1, 2, 3].map((n) => (
                    <div key={n}>
                      <strong>{String(n).padStart(2, "0")}</strong>
                      <span>—</span>
                      <span>—</span>
                      <span className="empty-check" />
                    </div>
                  ))}
                </div>
                <Link href="/train/" className="sheet-start">{s("Open an example session")}</Link>
                <div className="sheet-bottom">{s("Your pace. Your progress.")}</div>
              </div>
              <div className="product-side-label">{s("DESIGNED TO GET OUT OF YOUR WAY.")}</div>
            </div>
          </div>
        </section>

        <section
          className="food-section page-wrap section-space"
          aria-labelledby="food-title"
        >
          <div className="food-visual">
            <img
              src="/assets/meal.webp"
              alt={s("An everyday Indian thali with dal, rice, roti, vegetables and curd")}
              loading="lazy"
              width="1254"
              height="1254"
            />
            <span className="food-sticker">{s("DAL.")}<br />{s("ROTI.")}<br />{s("REAL LIFE.")}</span>
            <span className="food-caption">{s("FAMILIAR FOOD. FRESH PERSPECTIVE.")}</span>
          </div>
          <div className="food-copy">
            <p className="eyebrow">{s("03 / EAT YOUR WAY")}</p>
            <h2 id="food-title">{s("GOOD FOOD.")}<br />{s("YOUR FOOD.")}</h2>
            <p>{s("Your plan should have room for the way you actually eat. Explore Indian meals, everyday portions and choices that fit your budget.")}</p>
            <div className="diet-list">
              <span>{s("Vegetarian")}</span>
              <span>{s("Eggetarian")}</span>
              <span>{s("Non-vegetarian")}</span>
            </div>
            <dl className="food-details">
              <div>
                <dt>{s("At home or at the mess")}</dt>
                <dd>{s("Start with familiar meals.")}</dd>
              </div>
              <div>
                <dt>{s("A budget that feels right")}</dt>
                <dd>{s("Choose simple, everyday ingredients.")}</dd>
              </div>
              <div>
                <dt>{s("You’re in the picture")}</dt>
                <dd>{s("Review portions before you log.")}</dd>
              </div>
            </dl>
            <Link href="/nutrition/" className="button button-outline">{s("Explore Indian meals")}</Link>
          </div>
        </section>

        <section
          className="approach-section page-wrap"
          aria-labelledby="approach-title"
        >
          <div>
            <p className="eyebrow">{s("NO PERFECT MONDAYS REQUIRED.")}</p>
            <h2 id="approach-title">{s("A routine.")}<br />{s("Not a reinvention.")}</h2>
          </div>
          <ol className="approach-list">
            <li>
              <span>01</span>
              <div>
                <h3>{s("Find your starting point.")}</h3>
                <p>{s("Your goal, your space, your available days.")}</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>{s("Make the next session count.")}</h3>
                <p>{s("A clear plan, with room to make it your own.")}</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>{s("Keep showing up for you.")}</h3>
                <p>{s("Log your sessions. Notice what’s changing.")}</p>
              </div>
            </li>
          </ol>
        </section>

        <section
          id="gear"
          className="gear-section page-wrap section-space"
          aria-labelledby="gear-title"
        >
          <div className="gear-title">
            <p className="eyebrow">{s("THE KIT, WITHOUT THE CLUTTER.")}</p>
            <h2 id="gear-title">{s("A few good essentials.")}</h2>
            <p>{s("Know what to look for before adding to your bag.")}</p>
          </div>
          <div className="gear-links">
            {["Training shoes", "Everyday essentials", "Home setup"].map(
              (item, i) => (
                <button key={item} onClick={() => setGuide(item)}>
                  <span>0{i + 1}</span>
                  <strong>{s(item)}</strong>
                  <span className="gear-read">{s("Read the guide")}</span>
                  <Plus />
                </button>
              ),
            )}
          </div>
          <p className="gear-disclosure">{s("Buying-guide concepts. No products for sale or affiliate links in this preview.")}</p>
        </section>

        <section
          id="build-your-plan"
          className="closing-section"
          aria-labelledby="closing-title"
        >
          <div className="page-wrap">
            <p className="eyebrow">{s("THIS IS YOUR STARTING LINE.")}</p>
            <h2 id="closing-title">{s("LET’S MAKE")}<br />
              <span>{s("ROOM FOR YOU.")}</span>
            </h2>
            <div className="closing-action">
              <p>{s("Start with a routine.")}<br />{s("Make it a part of your day.")}</p>
              <button className="button button-white" onClick={openPlanner}>{s("Build my routine")}</button>
            </div>
          </div>
          <span className="closing-watermark" aria-hidden="true">
            GB.
          </span>
        </section>

        <section className="faq-section page-wrap">
          <h2>{s("A little more clarity.")}</h2>
          <div>
            <details>
              <summary>{s("Is GymBuzz only for gym workouts?")}<Plus />
              </summary>
              <p>{s("Gym training is our starting point. This preview also includes home workouts, yoga, running and calisthenics, each with an example session you can explore.")}</p>
            </details>
            <details>
              <summary>{s("Can I use it with Indian meals?")}<Plus />
              </summary>
              <p>{s("Yes. The nutrition preview starts with familiar Indian foods and vegetarian, eggetarian and non-vegetarian preferences. Sample numbers are estimates; you choose and confirm your portions.")}</p>
            </details>
            <details>
              <summary>{s("Will there be 3D and real-person exercise demos?")}<Plus />
              </summary>
              <p>{s("Try interactive 3D demos for the first press exercises. Other movements include written steps; more reviewed 3D demos and real-person videos are planned.")}</p>
            </details>
            <details>
              <summary>{s("What can I try in this version?")}<Plus />
              </summary>
              <p>{s("Build a starter routine with optional questions, swap equipment, learn exercise steps, log sets and sample meals. Records stay in this browser. Accounts, cloud sync and AI food estimation are not connected yet.")}</p>
            </details>
          </div>
        </section>
      </main>

      <footer className="world-footer">
        <div className="footer-world-label page-wrap">
          <span className="eyebrow">{s("FITNESS HAS A PLACE IN YOUR WORLD.")}</span>
          <span>{s("GYM. GHAR. EVERYWHERE.")}</span>
        </div>
        <figure className="footer-neighbourhood">
          <img
            src="/assets/neighbourhood.webp"
            alt={s("An illustrated Indian neighbourhood with rooftop yoga, strength training, a runner and a pull-up space")}
            loading="lazy"
            width="2172"
            height="724"
          />
        </figure>
        <div className="footer-base">
          <div className="footer-grid page-wrap">
            <div>
              <p className="footer-statement">{s("A little movement.")}<br />{s("A lot more living.")}</p>
              <span className="footer-origin">{s("Made for everyday India.")}</span>
            </div>
            <nav aria-label={s("Footer movement")}>
              <span>{s("FIND YOUR MOVEMENT")}</span>
              <Link href="/train/?activity=Gym">{s("Gym training")}</Link>
              <Link href="/train/?activity=Home">{s("Home workouts")}</Link>
              <Link href="/train/?activity=Yoga">{s("Yoga & mobility")}</Link>
              <Link href="/train/?activity=Running">{s("Running")}</Link>
              <Link href="/train/?activity=Calisthenics">{s("Calisthenics")}</Link>
            </nav>
            <nav aria-label={s("Footer explore")}>
              <span>{s("MAKE IT YOURS")}</span>
              <Link href="/nutrition/">{s("Indian food planner")}</Link>
              <button onClick={openPlanner}>{s("Build your routine")}</button>
              <a href="#gear">{s("The essentials")}</a>
              <Link href="/studio/">{s("View mobile design")}</Link>
              <a href="#main">{s("Back to the top")}</a>
            </nav>
          </div>
          <div className="footer-big-brand page-wrap" aria-hidden="true">
            gymbuzz<span>.</span>
          </div>
          <div className="footer-bottom page-wrap">
            <span>{s("© 2026 GymBuzz")}</span>
            <span>{s("Independent spirit. Indian roots.")}</span>
            <span>{s("Design preview · Sample content")}</span>
          </div>
        </div>
      </footer>

      <dialog
        ref={guideDialog}
        className="guide-dialog"
        onClose={() => setGuide(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) guideDialog.current?.close();
        }}
      >
        <button
          className="dialog-close"
          aria-label={s("Close buying guide")}
          onClick={() => guideDialog.current?.close()}
        >
          ×
        </button>
        {guide && (
          <>
            <p className="eyebrow">{s(guideCopy[guide].subtitle)}</p>
            <h2>{s(guideCopy[guide].title)}</h2>
            <ol>
              {guideCopy[guide].items.map((item) => (
                <li key={item}>{s(item)}</li>
              ))}
            </ol>
            <p className="form-note">{s("General selection guide. Brand comparisons and disclosed affiliate links can be added later.")}</p>
          </>
        )}
      </dialog>
    </div>
  );
}
