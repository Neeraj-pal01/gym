"use client";

import { useState } from "react";
import Link from "next/link";
import "./studio.css";
import "../site-language.css";
import { LanguageSwitcher, useLanguage } from "../../components/LanguageProvider";
import { siteText } from "../../lib/site-copy";

export default function StudioPage() {
  const { language } = useLanguage();
  const s = (value: string) => siteText(value, language);
  const [screen, setScreen] = useState("");
  const [device, setDevice] = useState("mobile");
  return (
    <div className="studio-page">
      <header className="studio-header">
        <div>
          <Link href="/" className="wordmark">
            gymbuzz
            <span className="brand-square" />
          </Link>
          <p>{s("Responsive design preview")}</p>
        </div>
        <nav aria-label={s("Preview screen")}>
          {[
            ["", "Home"],
            ["train/", "Training"],
            ["nutrition/", "Nutrition"],
          ].map(([value, label]) => (
            <button
              key={s(label)}
              onClick={() => setScreen(value)}
              aria-pressed={screen === value}
            >
              {s(label)}
            </button>
          ))}
        </nav>
        <LanguageSwitcher compact />
        <div className="studio-device">
          <button
            onClick={() => setDevice("mobile")}
            aria-pressed={device === "mobile"}
          >{s("Mobile")}</button>
          <button
            onClick={() => setDevice("desktop")}
            aria-pressed={device === "desktop"}
          >{s("Desktop")}</button>
        </div>
      </header>
      <main>
        <p className="studio-caption">
          {device === "mobile"
            ? s("390 PX · RESPONSIVE WEB")
            : s("DESKTOP · RESPONSIVE WEB")}
          <a href={`/${screen}`} target="_blank" rel="noreferrer">{s("Open full page")}</a>
        </p>
        <div className={`studio-frame studio-${device}`}>
          <iframe
            title={s("GymBuzz responsive preview")}
            key={`${screen}-${device}-${language}`}
            src={`/${screen}`}
          />
        </div>
        <p className="studio-note">{s("Working interface with illustrative content. Entries are stored in this browser.")}</p>
      </main>
    </div>
  );
}
