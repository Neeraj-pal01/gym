"use client";

import { useEffect, useRef, useState } from "react";
import "./nutrition.css";
import "../site-language.css";
import { LanguageSwitcher, useLanguage } from "../../components/LanguageProvider";
import { siteText } from "../../lib/site-copy";

type Diet = "Vegetarian" | "Eggetarian" | "Non-veg";
type Budget = "Budget-friendly" | "Everyday" | "Flexible";
type Place = "Home" | "Mess" | "Eating out";
type Food = {
  id: string;
  title: string;
  detail: string;
  tag: string;
  calories: number;
  protein: number;
  fibre: number;
  carbs: number;
};
type Entry = Food & { entryId: string; portions: number; day: string };

const diets: Diet[] = ["Vegetarian", "Eggetarian", "Non-veg"];
const budgets: Budget[] = ["Budget-friendly", "Everyday", "Flexible"];
const places: Place[] = ["Home", "Mess", "Eating out"];
const baseFoods: Record<Diet, Food[]> = {
  Vegetarian: [
    {
      id: "dal",
      title: "The everyday dal plate",
      detail: "Dal, rice, seasonal sabzi and a little curd",
      tag: "A familiar favourite",
      calories: 520,
      protein: 20,
      fibre: 11,
      carbs: 76,
    },
    {
      id: "chana",
      title: "Chana, roti & kachumber",
      detail: "Chickpeas with two rotis and a fresh chopped salad",
      tag: "Pantry staples",
      calories: 495,
      protein: 21,
      fibre: 14,
      carbs: 72,
    },
    {
      id: "paneer",
      title: "Paneer bhurji plate",
      detail: "Paneer bhurji, two rotis and seasonal vegetables",
      tag: "Something different",
      calories: 570,
      protein: 28,
      fibre: 8,
      carbs: 48,
    },
  ],
  Eggetarian: [
    {
      id: "eggbhurji",
      title: "Egg bhurji & roti",
      detail: "Two-egg bhurji, two rotis and cucumber",
      tag: "Simple to put together",
      calories: 445,
      protein: 23,
      fibre: 7,
      carbs: 47,
    },
    {
      id: "eggrice",
      title: "Egg curry rice bowl",
      detail: "Two eggs in a tomato gravy, rice and salad",
      tag: "Your lunch, sorted",
      calories: 530,
      protein: 24,
      fibre: 6,
      carbs: 68,
    },
    {
      id: "eggdal",
      title: "Dal plate, with eggs",
      detail: "Dal, rice, two boiled eggs and seasonal sabzi",
      tag: "A familiar favourite",
      calories: 590,
      protein: 30,
      fibre: 9,
      carbs: 67,
    },
  ],
  "Non-veg": [
    {
      id: "chicken",
      title: "Chicken curry & roti",
      detail: "Chicken curry, two rotis and a fresh side salad",
      tag: "Everyday comfort",
      calories: 560,
      protein: 35,
      fibre: 7,
      carbs: 49,
    },
    {
      id: "fish",
      title: "Fish, rice & greens",
      detail: "A cooked fish portion, rice and seasonal greens",
      tag: "Keep it familiar",
      calories: 515,
      protein: 31,
      fibre: 6,
      carbs: 58,
    },
    {
      id: "chickenbowl",
      title: "Chicken & dal bowl",
      detail: "Chicken, dal, rice and crunchy vegetables",
      tag: "Your lunch, sorted",
      calories: 620,
      protein: 39,
      fibre: 10,
      carbs: 72,
    },
  ],
};

const localDay = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};
const clampPortion = (value: number) =>
  Math.min(3, Math.max(0.25, Number.isFinite(value) ? value : 1));

function Icon({
  name,
}: {
  name: "camera" | "plus" | "close" | "check" | "minus";
}) {
  const paths = {
    camera: (
      <>
        <path d="M4 7h4l2-3h4l2 3h4v13H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function NutritionPage() {
  const { language, c } = useLanguage();
  const s = (value: string) => siteText(value, language);
  const [diet, setDiet] = useState<Diet>("Vegetarian");
  const [budget, setBudget] = useState<Budget>("Budget-friendly");
  const [place, setPlace] = useState<Place>("Home");
  const [portions, setPortions] = useState<Record<string, number>>({});
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState("");
  const [storageNotice, setStorageNotice] = useState("");
  const [photoOpen, setPhotoOpen] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState("dal");
  const [photoPortion, setPhotoPortion] = useState(1);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const allFoods = Object.values(baseFoods).flat();

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("gymbuzz-nutrition-v2") || "null",
      );
      if (saved && typeof saved === "object") {
        if (diets.includes(saved.diet)) setDiet(saved.diet);
        if (budgets.includes(saved.budget)) setBudget(saved.budget);
        if (places.includes(saved.place)) setPlace(saved.place);
        if (Array.isArray(saved.entries)) {
          setEntries(
            saved.entries.filter(
              (entry: Entry) =>
                entry &&
                typeof entry.entryId === "string" &&
                typeof entry.title === "string" &&
                typeof entry.day === "string" &&
                [
                  entry.calories,
                  entry.protein,
                  entry.fibre,
                  entry.carbs,
                  entry.portions,
                ].every(
                  (n) => typeof n === "number" && Number.isFinite(n) && n >= 0,
                ) &&
                entry.portions > 0 &&
                entry.portions <= 3,
            ),
          );
        }
      }
    } catch {
      setStorageNotice(
        "Your saved journal could not be read. You can still log meals in this session.",
      );
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        "gymbuzz-nutrition-v2",
        JSON.stringify({ diet, budget, place, entries }),
      );
    } catch {
      setStorageNotice(
        "Browser storage is unavailable. Your changes will last for this session only.",
      );
    }
  }, [diet, budget, place, entries, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!photo) {
      setPhotoUrl("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (photoOpen && !dialogRef.current?.open) dialogRef.current?.showModal();
    if (!photoOpen && dialogRef.current?.open) dialogRef.current?.close();
  }, [photoOpen]);

  const todayEntries = entries.filter((entry) => entry.day === localDay());
  const totals = todayEntries.reduce(
    (sum, entry) => ({
      calories: sum.calories + entry.calories * entry.portions,
      protein: sum.protein + entry.protein * entry.portions,
      fibre: sum.fibre + entry.fibre * entry.portions,
      carbs: sum.carbs + entry.carbs * entry.portions,
    }),
    { calories: 0, protein: 0, fibre: 0, carbs: 0 },
  );

  let foods = [...baseFoods[diet]];
  if (budget === "Flexible") foods = [foods[2], foods[0], foods[1]];
  if (budget === "Everyday") foods = [foods[1], foods[0], foods[2]];
  const contextNote: Record<Place, string> = {
    Home: "Start with what is already in your kitchen. Adjust the portion to the plate you actually eat.",
    Mess: "Use these as a starting point for your mess plate. Recipes, oil and serving sizes will vary.",
    "Eating out":
      "Match the closest dish, then confirm the portion. Restaurant recipes can differ a lot.",
  };
  const budgetNote: Record<Budget, string> = {
    "Budget-friendly":
      "Pantry staples appear first. Actual costs depend on your ingredients and location.",
    Everyday:
      "Everyday variety appears first. Swap ingredients to suit what is available.",
    Flexible:
      "More varied plates appear first. Choose the ingredients that work for you.",
  };

  function addFood(food: Food, amount: number) {
    const portion = clampPortion(amount);
    setEntries((current) => [
      ...current,
      {
        ...food,
        portions: portion,
        day: localDay(),
        entryId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      },
    ]);
    setNotice(c(`${s(food.title)} added to your journal.`, `${s(food.title)} आपकी डायरी में जुड़ गया।`, `${s(food.title)} journal mein add ho gaya.`));
  }

  function pickPhoto(file: File | undefined) {
    setPhotoError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("Choose an image smaller than 10 MB.");
      return;
    }
    setPhoto(file);
  }

  const matchingFoods = allFoods.filter((food) =>
    [food.title, food.detail, siteText(food.title, "hi"), siteText(food.detail, "hi"), siteText(food.title, "hinglish"), siteText(food.detail, "hinglish")].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const photoFood =
    allFoods.find((food) => food.id === selectedFood) || allFoods[0];

  return (
    <div className="nutrition-page">
      <a href="#nutrition-main" className="nutrition-skip">{s("Skip to nutrition")}</a>
      <header className="nutrition-header">
        <a href="/" className="nutrition-brand" aria-label={s("GymBuzz home")}>
          gymbuzz<span aria-hidden="true"></span>
        </a>
        <nav aria-label={s("Main navigation")}>
          <a href="/train/">{s("Train")}</a>
          <a href="/nutrition/" aria-current="page">{s("Eat well")}</a>
          <a href="/#the-method" className="nutrition-desktop-link">{s("Our approach")}</a>
        </nav>
        <LanguageSwitcher compact />
        <a href="/train/?planner=1" className="nutrition-header-cta">{s("Your plan")}</a>
      </header>

      <main id="nutrition-main">
        <section className="nutrition-hero">
          <div className="nutrition-hero-copy">
            <p className="nutrition-eyebrow">{s("THE EVERYDAY PLATE / 02")}</p>
            <h1>{s("Food that feels")}<br />{s("like")} <em>{s("home.")}</em>
            </h1>
            <p className="nutrition-intro">{s("Dal. Roti. Rice. Your kind of food.")}<br />{s("Make room for your goals, without losing the things you love.")}</p>
            <a href="#your-plate" className="nutrition-primary">{s("Find your plate")}</a>
            <div className="nutrition-hero-foot">
              <span>{s("FAMILIAR INGREDIENTS")}</span>
              <span>{s("FLEXIBLE PORTIONS")}</span>
            </div>
          </div>
          <figure className="nutrition-hero-image">
            <img
              src="/assets/meal.webp"
              alt={s("An Indian vegetarian meal with dal, rice, roti, vegetables and curd")}
              fetchPriority="high"
            />
            <figcaption>
              <span>{s("Good food. Your way.")}</span>
              <span>{s("01 / THE INDIAN TABLE")}</span>
            </figcaption>
          </figure>
        </section>

        <section
          className="nutrition-workspace"
          id="your-plate"
          aria-labelledby="plate-title"
        >
          <div className="nutrition-section-heading">
            <div>
              <p className="nutrition-eyebrow">{s("MAKE IT PERSONAL")}</p>
              <h2 id="plate-title">{s("Your everyday plate.")}</h2>
            </div>
            <p>{s("A starting point you can make your own.")}</p>
          </div>
          <div className="nutrition-preferences">
            <div className="nutrition-filter-group">
              <span className="nutrition-filter-label">{s("I eat")}</span>
              <div role="group" aria-label={s("Diet preference")}>
                {diets.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={diet === value}
                    onClick={() => setDiet(value)}
                  >
                    {s(value)}
                  </button>
                ))}
              </div>
            </div>
            <div className="nutrition-filter-group">
              <span className="nutrition-filter-label">{s("My budget")}</span>
              <div role="group" aria-label={s("Budget preference")}>
                {budgets.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={budget === value}
                    onClick={() => setBudget(value)}
                  >
                    {s(value)}
                  </button>
                ))}
              </div>
            </div>
            <div className="nutrition-filter-group">
              <span className="nutrition-filter-label">{s("Usually from")}</span>
              <div role="group" aria-label={s("Food setting")}>
                {places.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={place === value}
                    onClick={() => setPlace(value)}
                  >
                    {s(value)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="nutrition-columns">
            <div className="nutrition-foods">
              <div className="nutrition-foods-top">
                <div>
                  <h3>
                    {place === "Home"
                      ? s("Made for your kitchen")
                      : place === "Mess"
                        ? s("Make your mess plate work")
                        : s("Find your familiar order")}
                  </h3>
                  <p>{s(contextNote[place])}</p>
                </div>
                <span className="nutrition-option-count">{s("03 IDEAS")}</span>
              </div>
              <div className="nutrition-sample-note">
                {s(budgetNote[budget])}{" "}{s("Example meal estimates vary with ingredients, cooking oil and actual portions. Confirm your portion before adding.")}</div>
              <div className="nutrition-food-list">
                {foods.map((food, index) => {
                  const amount = portions[food.id] || 1;
                  return (
                    <article className="nutrition-food" key={food.id}>
                      <div className="nutrition-food-number">0{index + 1}</div>
                      <div className="nutrition-food-details">
                        <p className="nutrition-food-tag">{s(food.tag)}</p>
                        <h4>{s(food.title)}</h4>
                        <p className="nutrition-food-description">
                          {s(food.detail)}
                        </p>
                        <div className="nutrition-macros">
                          <span>
                            <strong>
                              {Math.round(food.calories * amount)}
                            </strong>{" "}{s("kcal")}</span>
                          <span>
                            <strong>{Math.round(food.protein * amount)}</strong>{" "}{s("g protein")}</span>
                          <span>
                            <strong>{Math.round(food.fibre * amount)}</strong>{" "}{s("g fibre")}</span>
                        </div>
                        <div className="nutrition-food-controls">
                          <div className="nutrition-portion">
                            <label htmlFor={`portion-${food.id}`}>{s("Portions")}</label>
                            <button
                              type="button"
                              aria-label={c(`Decrease portion for ${s(food.title)}`, `${s(food.title)} की मात्रा कम करें`, `${s(food.title)} ka portion kam karo`)}
                              disabled={amount <= 0.25}
                              onClick={() =>
                                setPortions((current) => ({
                                  ...current,
                                  [food.id]: clampPortion(amount - 0.25),
                                }))
                              }
                            >
                              <Icon name="minus" />
                            </button>
                            <input
                              id={`portion-${food.id}`}
                              type="number"
                              min="0.25"
                              max="3"
                              step="0.25"
                              value={amount}
                              onChange={(event) =>
                                setPortions((current) => ({
                                  ...current,
                                  [food.id]: clampPortion(
                                    Number(event.target.value),
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              aria-label={c(`Increase portion for ${s(food.title)}`, `${s(food.title)} की मात्रा बढ़ाएँ`, `${s(food.title)} ka portion badhao`)}
                              disabled={amount >= 3}
                              onClick={() =>
                                setPortions((current) => ({
                                  ...current,
                                  [food.id]: clampPortion(amount + 0.25),
                                }))
                              }
                            >
                              <Icon name="plus" />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="nutrition-add"
                            onClick={() => addFood(food, amount)}
                          >
                            <Icon name="plus" />{s("Add to journal")}</button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="nutrition-photo-callout">
                <div>
                  <p className="nutrition-eyebrow">{s("START WITH YOUR PLATE")}</p>
                  <h3>{s("Already know what is for lunch?")}</h3>
                  <p>{s("Add a photo as a reference, then choose a meal and confirm your portion.")}</p>
                </div>
                <button type="button" onClick={() => setPhotoOpen(true)}>
                  <Icon name="camera" />{s("Use a food photo")}</button>
              </div>
            </div>

            <aside
              className="nutrition-journal"
              aria-labelledby="journal-title"
            >
              <div className="nutrition-journal-heading">
                <span className="nutrition-eyebrow">{s("YOUR FOOD JOURNAL")}</span>
                <span>{s("Today")}</span>
              </div>
              <h3 id="journal-title">{s("Little by little.")}</h3>
              <p className="nutrition-journal-subtitle">{s("A clearer picture of your day.")}</p>
              <div className="nutrition-total">
                <strong>{Math.round(totals.calories).toLocaleString()}</strong>
                <span>{s("kcal logged")}</span>
              </div>
              <div className="nutrition-total-grid">
                <div>
                  <strong>
                    {Math.round(totals.protein)}
                    <small>{s("g")}</small>
                  </strong>
                  <span>{s("Protein")}</span>
                </div>
                <div>
                  <strong>
                    {Math.round(totals.carbs)}
                    <small>{s("g")}</small>
                  </strong>
                  <span>{s("Carbs")}</span>
                </div>
                <div>
                  <strong>
                    {Math.round(totals.fibre)}
                    <small>{s("g")}</small>
                  </strong>
                  <span>{s("Fibre")}</span>
                </div>
              </div>
              <p className="nutrition-total-note">{s("Totals use the sample estimates you add. No daily target is prescribed.")}</p>
              <div className="nutrition-journal-list">
                {todayEntries.length === 0 ? (
                  <div className="nutrition-empty">
                    <span className="nutrition-empty-mark">+</span>
                    <h4>{s("Your next meal goes here.")}</h4>
                    <p>{s("Choose a plate and confirm the portion to begin your journal.")}</p>
                  </div>
                ) : (
                  todayEntries.map((entry) => (
                    <div
                      className="nutrition-journal-entry"
                      key={entry.entryId}
                    >
                      <div>
                        <h4>{s(entry.title)}</h4>
                        <p>
                          {entry.portions}{" "}
                          {s(entry.portions === 1 ? "portion" : "portions")} ·{" "}
                          {Math.round(entry.calories * entry.portions)} {s("kcal")}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={c(`Remove ${s(entry.title)} from journal`, `${s(entry.title)} डायरी से हटाएँ`, `${s(entry.title)} journal se hatao`)}
                        onClick={() => {
                          setEntries((current) =>
                            current.filter(
                              (item) => item.entryId !== entry.entryId,
                            ),
                          );
                          setNotice(s("Meal removed from your journal."));
                        }}
                      >
                        <Icon name="close" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <p className="nutrition-local-note">{s("Saved in this browser. This preview does not sync to an account.")}</p>
              {storageNotice && (
                <p className="nutrition-storage-notice" role="status">
                  {s(storageNotice)}
                </p>
              )}
            </aside>
          </div>
        </section>

        <section className="nutrition-bottom">
          <p>{s("Movement and meals.")}<br />
            <strong>{s("Better together.")}</strong>
          </p>
          <a href="/train/">{s("Explore your training")}</a>
        </section>
      </main>
      <footer className="nutrition-footer">
        <a href="/" className="nutrition-brand">
          gymbuzz<span aria-hidden="true"></span>
        </a>
        <p>{s("Built around you. Made for everyday.")}</p>
        <span>{s("DESIGN PREVIEW")}</span>
      </footer>
      <div
        className={`nutrition-toast ${notice ? "nutrition-toast-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <Icon name="check" />
        {notice}
      </div>

      <dialog
        ref={dialogRef}
        className="nutrition-dialog"
        onClose={() => setPhotoOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setPhotoOpen(false);
        }}
        aria-labelledby="nutrition-photo-title"
      >
        <div className="nutrition-dialog-inner">
          <button
            type="button"
            className="nutrition-close"
            aria-label={s("Close photo reference")}
            onClick={() => setPhotoOpen(false)}
          >
            <Icon name="close" />
          </button>
          <p className="nutrition-eyebrow">{s("YOUR PLATE, IN FOCUS")}</p>
          <h2 id="nutrition-photo-title">{s("Start with a photo.")}</h2>
          <p className="nutrition-photo-honesty">{s("Photo estimation is not connected in this preview. Your image stays in this browser. Choose the closest meal below and confirm its portion yourself.")}</p>
          <label
            className={`nutrition-photo-input ${photoUrl ? "nutrition-has-photo" : ""}`}
            htmlFor="nutrition-photo-file"
          >
            {photoUrl ? (
              <>
                <img src={photoUrl} alt={s("Your selected food reference")} />
                <span>{s("Change photo")}</span>
              </>
            ) : (
              <>
                <Icon name="camera" />
                <strong>{s("Choose a food photo")}</strong>
                <span>{s("Image file · up to 10 MB")}</span>
              </>
            )}
            <input
              id="nutrition-photo-file"
              type="file"
              accept="image/*"
              onChange={(event) => pickPhoto(event.target.files?.[0])}
            />
          </label>
          {photoError && (
            <p className="nutrition-photo-error" role="alert">
              {s(photoError)}
            </p>
          )}
          <label
            className="nutrition-search-label"
            htmlFor="nutrition-food-search"
          >{s("Find the closest meal")}</label>
          <input
            id="nutrition-food-search"
            className="nutrition-search"
            type="search"
            value={search}
            placeholder={s("Try dal, egg or chicken")}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div
            className="nutrition-photo-matches"
            role="group"
            aria-label={s("Choose a matching meal")}
          >
            {matchingFoods.length ? (
              matchingFoods.map((food) => (
                <button
                  type="button"
                  key={food.id}
                  aria-pressed={selectedFood === food.id}
                  onClick={() => setSelectedFood(food.id)}
                >
                  <span>{s(food.title)}</span>
                  <span>{food.calories} {s("kcal / portion")}</span>
                </button>
              ))
            ) : (
              <p>{s("No sample meal matches. Try another ingredient.")}</p>
            )}
          </div>
          <div className="nutrition-photo-confirm">
            <div>
              <label htmlFor="nutrition-photo-portion">{s("Confirm portions")}</label>
              <input
                id="nutrition-photo-portion"
                type="number"
                min="0.25"
                max="3"
                step="0.25"
                value={photoPortion}
                onChange={(event) =>
                  setPhotoPortion(clampPortion(Number(event.target.value)))
                }
              />
            </div>
            <p>
              <strong>{s(photoFood.title)}</strong>
              <span>{s("Approx.")} {Math.round(photoFood.calories * photoPortion)} {s("kcal ·")}{" "}
                {Math.round(photoFood.protein * photoPortion)} {s("g protein")}</span>
            </p>
          </div>
          <button
            type="button"
            className="nutrition-primary nutrition-dialog-add"
            onClick={() => {
              addFood(photoFood, photoPortion);
              setPhotoOpen(false);
            }}
          >{s("Confirm & add to journal")}</button>
        </div>
      </dialog>
    </div>
  );
}
