// src/pages/SelectUserType.jsx
import { useState } from "react";
import "../styles/selectUserType.css";

const OPTIONS = [
  {
    id: "landlord",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="24px"
        viewBox="0 -960 960 960"
        width="24px"
        fill="var(--color-stroke-strong)"
      >
        <path d="M160-120v-375l-72 55-48-64 120-92v-124h80v63l240-183 440 336-48 63-72-54v375H160Zm80-80h200v-160h80v160h200v-356L480-739 240-556v356Zm-80-560q0-50 35-85t85-35q17 0 28.5-11.5T320-920h80q0 50-35 85t-85 35q-17 0-28.5 11.5T240-760h-80Zm80 560h480-480Z" />
      </svg>
    ),
    title: "Landlord",
    desc: "I manage or own one or more hostels.",
  },
  {
    id: "tenant",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="24px"
        viewBox="0 -960 960 960"
        width="24px"
        fill="var(--color-stroke-strong)"
      >
        <path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm0-80Zm0 400Z" />
      </svg>
    ),
    title: "Tenant",
    desc: "I'm looking for or renting a hostel room.",
  },
];

export default function SelectUserType() {
  const [selected, setSelected] = useState(null);

  function handleSelect(id) {
    setSelected(id);
  }

  function handleKey(e, id) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelect(id);
    }
  }

  return (
    <div className="select-user-type-container">
      <div className="select-user-type-wrapper">
        <div className="login-header">
          <h1 className="onboarding-title">Let's get started!</h1>
          <p className="onboarding-subtitle">
            Choose the option that best describes you to customize your
            experience.
          </p>
        </div>

        <div
          className="user-type-options"
          role="list"
          aria-label="User type options"
        >
          {OPTIONS.map((o) => (
            <div
              key={o.id}
              role="button"
              tabIndex={0}
              aria-pressed={selected === o.id}
              className={`user-type-card ${
                selected === o.id ? "selected" : ""
              }`}
              onClick={() => handleSelect(o.id)}
              onKeyDown={(e) => handleKey(e, o.id)}
            >
              <div className="user-icon" aria-hidden="true">
                {o.icon}
              </div>
              <div className="user-info">
                <h2 className="user-title">{o.title}</h2>
                <p className="user-description">{o.desc}</p>
              </div>

              <div className="user-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path
                    d="M5 12.5l4 4L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>

        <button
          className="btn-primary continue-btn"
          disabled={!selected}
          onClick={() => console.log("Selected:", selected)}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
