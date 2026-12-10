"use client";

import { useState } from "react";
import Link from "next/link";
import "./studio.css";

export default function StudioPage() {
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
          <p>Responsive design preview</p>
        </div>
        <nav aria-label="Preview screen">
          {[
            ["", "Home"],
            ["train/", "Training"],
            ["nutrition/", "Nutrition"],
          ].map(([value, label]) => (
            <button
              key={label}
              onClick={() => setScreen(value)}
              aria-pressed={screen === value}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="studio-device">
          <button
            onClick={() => setDevice("mobile")}
            aria-pressed={device === "mobile"}
          >
            Mobile
          </button>
          <button
            onClick={() => setDevice("desktop")}
            aria-pressed={device === "desktop"}
          >
            Desktop
          </button>
        </div>
      </header>
      <main>
        <p className="studio-caption">
          {device === "mobile"
            ? "390 PX · RESPONSIVE WEB"
            : "DESKTOP · RESPONSIVE WEB"}
          <a href={`/${screen}`} target="_blank" rel="noreferrer">
            Open full page
          </a>
        </p>
        <div className={`studio-frame studio-${device}`}>
          <iframe
            title="GymBuzz responsive preview"
            key={`${screen}-${device}`}
            src={`/${screen}`}
          />
        </div>
        <p className="studio-note">
          Working interface with illustrative content. Entries are stored in
          this browser.
        </p>
      </main>
    </div>
  );
}
