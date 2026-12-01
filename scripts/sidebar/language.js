
import { translations as sidebarTranslations } from "../../database/lang-sidebar.js";
import { translations as pageTranslations } from "../../database/lang-page.js";
import { translations as aboutTranslations } from "../../database/lang-about.js";
import { translations as errorTranslations } from "../../database/lang-404.js";

function setLanguage(lang) {
    const sidebar = sidebarTranslations[lang];
    const page = pageTranslations[lang];
    const about = aboutTranslations[lang];
    const error = errorTranslations[lang];

    if (!sidebar || !page || !about || !error) {
        console.error("Language not found:", lang);
        return;
    }

    const selected = {
        ...sidebar,
        ...page,
        ...about,
        ...error
    };

    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;

        if (selected[key] !== undefined) {
            element.textContent = selected[key];
        } else {
            console.warn("Missing translation key:", key);
        }
    });

    localStorage.setItem("geosphere-language", lang);
}

// Language dropdown
const languageToggle = document.getElementById("language-toggle");
const languageOptions = document.getElementById("language-options");

if (languageToggle && languageOptions) {
    languageToggle.addEventListener("click", () => {
        languageOptions.classList.toggle("active");
    });

    languageOptions.querySelectorAll("button[data-lang]").forEach(button => {
        button.addEventListener("click", () => {
            setLanguage(button.dataset.lang);
            languageOptions.classList.remove("active");
        });
    });
}

// Load saved language
const savedLanguage = localStorage.getItem("geosphere-language") || "en";

setLanguage(savedLanguage);
console.log("About translations:", aboutTranslations);
console.log("Available languages:", Object.keys(aboutTranslations));