import { useState } from "react";

function Svg({ children }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export function Icon({ name }) {
  if (name === "eye") {
    return <Svg><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" /></Svg>;
  }
  if (name === "eye-off") {
    return <Svg><path d="M3 3l18 18" /><path d="M10.5 6.2A10 10 0 0 1 12 6c6.5 0 10 6 10 6a18 18 0 0 1-3.2 3.8" /><path d="M6.1 6.1C3.6 7.8 2 12 2 12s3.5 6 10 6a9.7 9.7 0 0 0 4.2-.9" /><path d="M9.9 9.9a2.5 2.5 0 0 0 3.5 3.5" /></Svg>;
  }
  if (name === "book") {
    return <Svg><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5V21" /></Svg>;
  }
  if (name === "signal") {
    return <Svg><path d="M4 18V10" /><path d="M10 18V6" /><path d="M16 18v-7" /><path d="M22 18V4" /></Svg>;
  }
  if (name === "brokers") {
    return <Svg><path d="M3 20h18" /><path d="M5 20V9l7-5 7 5v11" /><path d="M9 20v-6h6v6" /></Svg>;
  }
  if (name === "copy") {
    return <Svg><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V4h12" /></Svg>;
  }
  if (name === "calendar") {
    return <Svg><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18" /><path d="M8 3v4" /><path d="M16 3v4" /></Svg>;
  }
  if (name === "exchange") {
    return <Svg><path d="M4 8h13" /><path d="M13 4l4 4-4 4" /><path d="M20 16H7" /><path d="M11 12l-4 4 4 4" /></Svg>;
  }
  if (name === "home") {
    return <Svg><path d="M4 11l8-7 8 7" /><path d="M6 10v9h12v-9" /></Svg>;
  }
  if (name === "receipt") {
    return <Svg><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" /><path d="M9 8h6" /><path d="M9 12h6" /></Svg>;
  }
  if (name === "users") {
    return <Svg><circle cx="9" cy="8" r="3" /><path d="M3 19c.6-2.8 2.8-4 6-4s5.4 1.2 6 4" /><circle cx="17" cy="9" r="2.2" /><path d="M16.5 15.2c2.2.3 3.7 1.4 4.5 3.8" /></Svg>;
  }
  if (name === "shield") {
    return <Svg><path d="M12 3l8 3v6c0 4.5-3.2 7.4-8 9-4.8-1.6-8-4.5-8-9V6z" /></Svg>;
  }
  if (name === "settings") {
    return <Svg><circle cx="12" cy="12" r="3" /><path d="M12 3v2" /><path d="M12 19v2" /><path d="M3 12h2" /><path d="M19 12h2" /><path d="M5.6 5.6l1.5 1.5" /><path d="M16.9 16.9l1.5 1.5" /><path d="M18.4 5.6l-1.5 1.5" /><path d="M7.1 16.9l-1.5 1.5" /></Svg>;
  }
  if (name === "sms") {
    return <Svg><path d="M4 5h16v11H8l-4 3z" /></Svg>;
  }
  if (name === "logout") {
    return <Svg><path d="M9 6H5v12h4" /><path d="M10 12h9" /><path d="M16 8l4 4-4 4" /></Svg>;
  }
  if (name === "phone") {
    return <Svg><path d="M7 3h3l1.5 4-2 1.5a12 12 0 0 0 5 5L16 12l4 1.5V17a2 2 0 0 1-2 2A15 15 0 0 1 5 6a2 2 0 0 1 2-3z" /></Svg>;
  }
  if (name === "mail") {
    return <Svg><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 7 9-7" /></Svg>;
  }
  if (name === "desk") {
    return <Svg><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8" /><path d="M12 16v4" /></Svg>;
  }
  if (name === "user") {
    return <Svg><circle cx="12" cy="8" r="3.2" /><path d="M5 19c.8-3 3.2-4.5 7-4.5s6.2 1.5 7 4.5" /></Svg>;
  }
  if (name === "menu") {
    return <Svg><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></Svg>;
  }
  return null;
}

export function PasswordField({ label, value, onChange, required, minLength, readOnly }) {
  const [shown, setShown] = useState(false);
  return (
    <label>
      {label}
      <span className="secret">
        <input
          type={shown ? "text" : "password"}
          value={value}
          required={required}
          minLength={minLength}
          readOnly={readOnly}
          autoComplete={readOnly ? "off" : "current-password"}
          onChange={onChange}
        />
        <button className="secret-toggle" type="button" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown((open) => !open)}>
          <Icon name={shown ? "eye-off" : "eye"} />
        </button>
      </span>
    </label>
  );
}
