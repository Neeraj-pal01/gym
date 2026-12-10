"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const activities = [
  {
    name: "Gym",
    title: "Show up with a plan.",
    description:
      "From your first set to your next personal best. Give every session a little more direction.",
    image: "/assets/campaign.webp",
    alt: "Two adults resting in a naturally lit gym",
    label: "STRENGTH / IN YOUR CORNER",
    example: "Push · Pull · Legs",
    detail: "Sets, reps and a place to see your progress.",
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
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [goal, setGoal] = useState("Build strength");
  const [days, setDays] = useState(3);
  const [place, setPlace] = useState("Gym");
  const [planSaved, setPlanSaved] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");
  const [guide, setGuide] = useState<string | null>(null);
  const planner = useRef<HTMLDialogElement>(null);
  const guideDialog = useRef<HTMLDialogElement>(null);
  const current = activities[active];

  useEffect(() => {
    if (guide) guideDialog.current?.showModal();
  }, [guide]);
  useEffect(() => {
    if (window.location.hash === "#build-your-plan")
      planner.current?.showModal();
  }, []);
  function openPlanner() {
    setPlanSaved(false);
    setStorageMessage("");
    planner.current?.showModal();
    setMenuOpen(false);
  }
  function chooseActivity(index: number) {
    setActive(index);
  }
  function savePlan(event: React.FormEvent) {
    event.preventDefault();
    try {
      localStorage.setItem(
        "gymbuzz-plan-v2",
        JSON.stringify({
          goal,
          days,
          place,
          activity: place === "Home" ? "Home" : current.name,
        }),
      );
    } catch {
      setStorageMessage(
        "Your browser could not save these preferences. You can still explore the example training space.",
      );
    }
    setPlanSaved(true);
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
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link href="/" aria-label="GymBuzz home">
          <Brand />
        </Link>
        <nav className="desktop-links" aria-label="Main navigation">
          <a href="#movement">Train</a>
          <Link href="/nutrition/">Eat well</Link>
          <a href="#the-method">The approach</a>
          <a href="#gear">Gear</a>
        </nav>
        <div className="header-actions">
          <Link className="header-login" href="/train/">
            Open training
          </Link>
          <button className="button button-small" onClick={openPlanner}>
            Build my routine
          </button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-menu" aria-label="Mobile main navigation">
            <a href="#movement" onClick={() => setMenuOpen(false)}>
              Train
            </a>
            <Link href="/nutrition/">Eat well</Link>
            <a href="#the-method" onClick={() => setMenuOpen(false)}>
              The approach
            </a>
            <a href="#gear" onClick={() => setMenuOpen(false)}>
              Gear
            </a>
            <Link href="/train/">Open training</Link>
          </nav>
        )}
      </header>

      <main id="main">
        <section className="hero page-wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="label-rule" /> MADE FOR YOUR EVERYDAY
            </p>
            <h1 id="hero-title">
              YOUR KIND
              <br />
              OF <span>STRONG.</span>
            </h1>
            <p className="hero-intro">
              A good workout.
              <br />
              Food that feels like home.
              <br />A little more you, every day.
            </p>
            <div className="hero-buttons">
              <button className="button button-blue" onClick={openPlanner}>
                Find my routine
              </button>
              <a className="text-link" href="#movement">
                Explore workouts
              </a>
            </div>
            <div className="hero-footnote">
              <span>GYM TO GHAR.</span>
              <p>One fitness space. Built around real life.</p>
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src="/assets/campaign.webp"
              alt="Two adults in a sunlit gym, ready for their next session"
              fetchPriority="high"
              width="1122"
              height="1402"
            />
            <figcaption>
              <span>
                EVERYDAY PEOPLE.
                <br />
                EVERYDAY ATHLETES.
              </span>
              <span className="image-index">GB / 01</span>
            </figcaption>
          </figure>
        </section>
        <div className="discipline-strip" aria-label="Activities supported">
          <span>GYM</span>
          <i />
          <span>HOME</span>
          <i />
          <span>YOGA</span>
          <i />
          <span>RUNNING</span>
          <i />
          <span>CALISTHENICS</span>
        </div>

        <section
          id="movement"
          className="movement-section page-wrap section-space"
          aria-labelledby="movement-title"
        >
          <div className="section-heading">
            <p className="eyebrow">01 / FIND YOUR MOVEMENT</p>
            <h2 id="movement-title">
              ONE YOU.
              <br />
              <span className="muted-heading">MORE WAYS TO MOVE.</span>
            </h2>
            <p>
              You don’t have to fit a fitness mould.
              <br />
              Find something that fits you.
            </p>
          </div>
          <div
            className="activity-tabs"
            role="tablist"
            aria-label="Movement type"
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
                {item.name}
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
                  alt={current.alt}
                  loading="lazy"
                  width="800"
                  height="700"
                />
              ) : (
                <div className="movement-poster">
                  <span>
                    {active === 3
                      ? "OUTSIDE IS CALLING."
                      : "NO MACHINES. ALL YOU."}
                  </span>
                  <strong>
                    {active === 3 ? (
                      <>
                        JUST
                        <br />
                        GO.
                      </>
                    ) : (
                      <>
                        OWN
                        <br />
                        YOUR
                        <br />
                        WEIGHT.
                      </>
                    )}
                  </strong>
                  <small>
                    {active === 3
                      ? "RUN / WALK / REPEAT"
                      : "BODYWEIGHT / EVERYWHERE"}
                  </small>
                </div>
              )}
              <span className="art-caption">{current.label}</span>
            </div>
            <div className="activity-copy">
              <span className="section-counter">/{current.number}</span>
              <h3>{current.title}</h3>
              <p>{current.description}</p>
              <div className="activity-detail">
                <span>YOUR STARTING POINT</span>
                <strong>{current.example}</strong>
                <p>{current.detail}</p>
              </div>
              <Link
                href={`/train/?activity=${encodeURIComponent(current.name)}`}
                className="button button-outline"
              >
                Explore {current.name.toLowerCase()}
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
              <p className="eyebrow">02 / LESS GUESSWORK. MORE GO.</p>
              <h2 id="method-title">
                A PLAN.
                <br />A LITTLE PURPOSE.
                <br />
                <span>YOUR NEXT REP.</span>
              </h2>
              <p>
                Walk in knowing what you’re doing. Keep your sets, reps and
                sessions in one place, so you can pick up where you left off.
              </p>
              <Link href="/train/" className="button button-white">
                See the training space
              </Link>
              <div className="method-notes">
                <span>Clear routines</span>
                <span>Simple set logging</span>
                <span>Your own history</span>
              </div>
            </div>
            <div className="product-composition">
              <div className="workout-sheet">
                <div className="sheet-top">
                  <Brand />
                  <span>TRAINING PREVIEW</span>
                </div>
                <div className="sheet-date">YOUR SESSION / EXAMPLE</div>
                <h3>
                  Push day.
                  <br />
                  <span>Make it yours.</span>
                </h3>
                <div className="sheet-meta">
                  <span>Chest · Shoulders · Triceps</span>
                  <span>GYM</span>
                </div>
                <div className="sheet-exercise">
                  <span className="exercise-num">01</span>
                  <div>
                    <strong>Dumbbell bench press</strong>
                    <small>Log the weight and reps that work for you.</small>
                  </div>
                  <span className="sheet-plus">+</span>
                </div>
                <div className="sheet-table">
                  <div>
                    <span>SET</span>
                    <span>KG</span>
                    <span>REPS</span>
                    <span>DONE</span>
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
                <Link href="/train/" className="sheet-start">
                  Open an example session
                </Link>
                <div className="sheet-bottom">Your pace. Your progress.</div>
              </div>
              <div className="product-side-label">
                DESIGNED TO GET OUT OF YOUR WAY.
              </div>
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
              alt="An everyday Indian thali with dal, rice, roti, vegetables and curd"
              loading="lazy"
              width="1254"
              height="1254"
            />
            <span className="food-sticker">
              DAL.
              <br />
              ROTI.
              <br />
              REAL LIFE.
            </span>
            <span className="food-caption">
              FAMILIAR FOOD. FRESH PERSPECTIVE.
            </span>
          </div>
          <div className="food-copy">
            <p className="eyebrow">03 / EAT YOUR WAY</p>
            <h2 id="food-title">
              GOOD FOOD.
              <br />
              YOUR FOOD.
            </h2>
            <p>
              Your plan should have room for the way you actually eat. Explore
              Indian meals, everyday portions and choices that fit your budget.
            </p>
            <div className="diet-list">
              <span>Vegetarian</span>
              <span>Eggetarian</span>
              <span>Non-vegetarian</span>
            </div>
            <dl className="food-details">
              <div>
                <dt>At home or at the mess</dt>
                <dd>Start with familiar meals.</dd>
              </div>
              <div>
                <dt>A budget that feels right</dt>
                <dd>Choose simple, everyday ingredients.</dd>
              </div>
              <div>
                <dt>You’re in the picture</dt>
                <dd>Review portions before you log.</dd>
              </div>
            </dl>
            <Link href="/nutrition/" className="button button-outline">
              Explore Indian meals
            </Link>
          </div>
        </section>

        <section
          className="approach-section page-wrap"
          aria-labelledby="approach-title"
        >
          <div>
            <p className="eyebrow">NO PERFECT MONDAYS REQUIRED.</p>
            <h2 id="approach-title">
              A routine.
              <br />
              Not a reinvention.
            </h2>
          </div>
          <ol className="approach-list">
            <li>
              <span>01</span>
              <div>
                <h3>Find your starting point.</h3>
                <p>Your goal, your space, your available days.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Make the next session count.</h3>
                <p>A clear plan, with room to make it your own.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Keep showing up for you.</h3>
                <p>Log your sessions. Notice what’s changing.</p>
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
            <p className="eyebrow">THE KIT, WITHOUT THE CLUTTER.</p>
            <h2 id="gear-title">A few good essentials.</h2>
            <p>Know what to look for before adding to your bag.</p>
          </div>
          <div className="gear-links">
            {["Training shoes", "Everyday essentials", "Home setup"].map(
              (item, i) => (
                <button key={item} onClick={() => setGuide(item)}>
                  <span>0{i + 1}</span>
                  <strong>{item}</strong>
                  <span className="gear-read">Read the guide</span>
                  <Plus />
                </button>
              ),
            )}
          </div>
          <p className="gear-disclosure">
            Buying-guide concepts. No products for sale or affiliate links in
            this preview.
          </p>
        </section>

        <section
          id="build-your-plan"
          className="closing-section"
          aria-labelledby="closing-title"
        >
          <div className="page-wrap">
            <p className="eyebrow">THIS IS YOUR STARTING LINE.</p>
            <h2 id="closing-title">
              LET’S MAKE
              <br />
              <span>ROOM FOR YOU.</span>
            </h2>
            <div className="closing-action">
              <p>
                Start with a routine.
                <br />
                Make it a part of your day.
              </p>
              <button className="button button-white" onClick={openPlanner}>
                Build my routine
              </button>
            </div>
          </div>
          <span className="closing-watermark" aria-hidden="true">
            GB.
          </span>
        </section>

        <section className="faq-section page-wrap">
          <h2>A little more clarity.</h2>
          <div>
            <details>
              <summary>
                Is GymBuzz only for gym workouts?
                <Plus />
              </summary>
              <p>
                Gym training is our starting point. This preview also includes
                home workouts, yoga, running and calisthenics, each with an
                example session you can explore.
              </p>
            </details>
            <details>
              <summary>
                Can I use it with Indian meals?
                <Plus />
              </summary>
              <p>
                Yes. The nutrition preview starts with familiar Indian foods and
                vegetarian, eggetarian and non-vegetarian preferences. Sample
                numbers are estimates; you choose and confirm your portions.
              </p>
            </details>
            <details>
              <summary>
                Will there be 3D and real-person exercise demos?
                <Plus />
              </summary>
              <p>
                Both are part of the product direction. The current preview
                shows reference stills; a reviewed movement library, real videos
                and animated 3D models are still to be added.
              </p>
            </details>
            <details>
              <summary>
                What can I try in this version?
                <Plus />
              </summary>
              <p>
                You can choose routine preferences, explore example sessions,
                log sets, run a timer and log sample meals. Records stay in this
                browser. Accounts, cloud sync, AI food estimation and paid plans
                are not connected yet.
              </p>
            </details>
          </div>
        </section>
      </main>

      <footer className="world-footer">
        <div className="footer-world-label page-wrap">
          <span className="eyebrow">FITNESS HAS A PLACE IN YOUR WORLD.</span>
          <span>GYM. GHAR. EVERYWHERE.</span>
        </div>
        <figure className="footer-neighbourhood">
          <img
            src="/assets/neighbourhood.webp"
            alt="An illustrated Indian neighbourhood with rooftop yoga, strength training, a runner and a pull-up space"
            loading="lazy"
            width="2172"
            height="724"
          />
        </figure>
        <div className="footer-base">
          <div className="footer-grid page-wrap">
            <div>
              <p className="footer-statement">
                A little movement.
                <br />A lot more living.
              </p>
              <span className="footer-origin">Made for everyday India.</span>
            </div>
            <nav aria-label="Footer movement">
              <span>FIND YOUR MOVEMENT</span>
              <Link href="/train/?activity=Gym">Gym training</Link>
              <Link href="/train/?activity=Home">Home workouts</Link>
              <Link href="/train/?activity=Yoga">Yoga & mobility</Link>
              <Link href="/train/?activity=Running">Running</Link>
              <Link href="/train/?activity=Calisthenics">Calisthenics</Link>
            </nav>
            <nav aria-label="Footer explore">
              <span>MAKE IT YOURS</span>
              <Link href="/nutrition/">Indian food planner</Link>
              <button onClick={openPlanner}>Build your routine</button>
              <a href="#gear">The essentials</a>
              <Link href="/studio/">View mobile design</Link>
              <a href="#main">Back to the top</a>
            </nav>
          </div>
          <div className="footer-big-brand page-wrap" aria-hidden="true">
            gymbuzz<span>.</span>
          </div>
          <div className="footer-bottom page-wrap">
            <span>© 2026 GymBuzz</span>
            <span>Independent spirit. Indian roots.</span>
            <span>Design preview · Sample content</span>
          </div>
        </div>
      </footer>

      <dialog
        ref={planner}
        className="plan-dialog"
        onClick={(e) => {
          if (e.target === e.currentTarget) planner.current?.close();
        }}
      >
        <div className="plan-dialog-inner">
          <button
            className="dialog-close"
            aria-label="Close routine builder"
            onClick={() => planner.current?.close()}
          >
            ×
          </button>
          {!planSaved ? (
            <form onSubmit={savePlan}>
              <p className="eyebrow">MAKE IT YOURS</p>
              <h2>A routine around you.</h2>
              <p className="dialog-intro">
                Choose your starting point. You can adjust it as you go.
              </p>
              <fieldset>
                <legend>What are you working towards?</legend>
                <div className="choice-grid">
                  {[
                    "Build strength",
                    "Gain weight",
                    "Lose weight",
                    "Stay active",
                  ].map((v) => (
                    <button
                      type="button"
                      aria-pressed={goal === v}
                      className={goal === v ? "selected" : ""}
                      key={v}
                      onClick={() => setGoal(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>How many days fit your week?</legend>
                <div className="day-choices">
                  {[2, 3, 4, 5].map((v) => (
                    <button
                      type="button"
                      aria-pressed={days === v}
                      className={days === v ? "selected" : ""}
                      key={v}
                      onClick={() => setDays(v)}
                    >
                      <strong>{v}</strong>
                      <span>days</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Where do you want to start?</legend>
                <div className="choice-grid">
                  {["Gym", "Home"].map((v) => (
                    <button
                      type="button"
                      key={v}
                      aria-pressed={place === v}
                      className={place === v ? "selected" : ""}
                      onClick={() => setPlace(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button
                className="button button-blue planner-submit"
                type="submit"
              >
                Save my preferences
              </button>
              <p className="form-note">
                Saved on this device. This is a routine preview, not a
                personalised prescription.
              </p>
            </form>
          ) : (
            <div className="plan-result" role="status">
              <span className="plan-tick">✓</span>
              <p className="eyebrow">YOUR STARTING POINT</p>
              <h2>
                Room for
                <br />
                {days} good days.
              </h2>
              <p>
                {goal} · {place}
              </p>
              <p className="result-description">
                Your preferences are ready. Explore a sample session and make
                the sets, reps and timing your own.
              </p>
              {storageMessage && <p className="form-note">{storageMessage}</p>}
              <Link
                href={`/train/?activity=${place}`}
                className="button button-blue"
              >
                Open my training space
              </Link>
              <button className="text-link" onClick={() => setPlanSaved(false)}>
                Edit preferences
              </button>
            </div>
          )}
        </div>
      </dialog>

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
          aria-label="Close buying guide"
          onClick={() => guideDialog.current?.close()}
        >
          ×
        </button>
        {guide && (
          <>
            <p className="eyebrow">{guideCopy[guide].subtitle}</p>
            <h2>{guideCopy[guide].title}</h2>
            <ol>
              {guideCopy[guide].items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <p className="form-note">
              General selection guide. Brand comparisons and disclosed affiliate
              links can be added later.
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
