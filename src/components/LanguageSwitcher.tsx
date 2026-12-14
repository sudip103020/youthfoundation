
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  // Default language: Bangla
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") || "bn";

    if (savedLanguage !== i18n.language) {
      i18n.changeLanguage(savedLanguage);
    }
  }, [i18n]);

  const changeLanguage = () => {
    const newLanguage = i18n.language.startsWith("bn")
      ? "en"
      : "bn";

    i18n.changeLanguage(newLanguage);
    localStorage.setItem("language", newLanguage);
  };

  const isBangla = i18n.language.startsWith("bn");

  return (
    <button
      type="button"
      onClick={changeLanguage}
      className="btn btn-sm d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2"
      style={{
        backgroundColor: "#f0f4ff",
        color: "#2457c5",
        border: "1px solid #d5e1ff",
        fontWeight: 600,
        transition: "all 0.2s ease",
      }}
      aria-label="Change language"
    >
      <i className="bi bi-translate"></i>

      <span>{isBangla ? "বাংলা" : "English"}</span>

      <i className="bi bi-chevron-down"></i>
    </button>
  );
};

export default LanguageSwitcher;
