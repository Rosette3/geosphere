import { translations as sidebarTranslations } from "../../database/lang-sidebar.js";
import { translations as pageTranslations } from "../../database/lang-page.js";

import { translations as about_en } from "../../database/EN/about_en.js";
import { translations as about_th } from "../../database/TH/about_th.js";
import { translations as about_zh } from "../../database/ZH/about_zh.js";

function setLanguage(lang) {
    const sidebar = sidebarTranslations[lang];
    const page = pageTranslations[lang];

    const about = {
        en: about_en,
        th: about_th,
        zh: about_zh
    }[lang];

    if (!sidebar || !page || !about) {
        console.error("Language not found:", lang);
        return;
    }

    const selected = {
        ...sidebar,
        ...page,
        ...about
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