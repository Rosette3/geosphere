import { organizations } from "../database/organizations.js";
import { news } from "../database/news.js";


const params = new URLSearchParams(window.location.search);
const organizationId = params.get("id");

const organization = organizations.find(
    item => String(item.id) === organizationId
);

// ELEMENT REFERENCES

const profile = document.getElementById("organization-profile");
const newsGrid = document.getElementById("organization-news");
const newsStatus = document.getElementById("news-status");

// HANDLE MISSING ORGANIZATION

if (!organization) {
    document.title = "Organization Not Found | GEOSPHERE";

    if (profile) {
        profile.textContent = "Organization not found.";
    }

    if (newsStatus) {
        newsStatus.textContent = "Organization not found.";
    }

    throw new Error(`Organization not found: ${organizationId}`);
}

// PAGE TITLE

document.title = `${organization.name} | GEOSPHERE`;

// ORGANIZATION LOGO

const logo = document.getElementById("organization-logo");

if (logo) {
    logo.alt = `${organization.name} logo`;

    if (organization.logo) {
        logo.src = `Logos/${organization.logo}`;

        logo.onerror = () => {
            logo.onerror = null;
            logo.src = "Logos/default.png";
        };
    } else {
        logo.src = "Logos/default.png";
    }
}

// ORGANIZATION INFORMATION

const fields = {
    "organization-name": organization.name ?? "Unknown",
    "organization-abbreviation": organization.abbreviation ?? "",
    "organization-type": organization.type ?? "Unknown",
    "organization-founded": organization.founded ?? "Unknown",
    "organization-headquarters": organization.headquarters ?? "Unknown",
    "organization-leader": organization.leader ?? "Unknown",
    "organization-description":
        organization.desc ?? "No description available."
};

for (const [id, value] of Object.entries(fields)) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// ORGANIZATION WEBSITE

const website = document.getElementById("organization-website");

if (website) {
    if (organization.website) {
        website.href = organization.website;
        website.textContent = organization.website;
        website.target = "_blank";
        website.rel = "noopener noreferrer";
    } else {
        website.textContent = "Not available";
        website.removeAttribute("href");
    }
}

// ORGANIZATION NEWS

if (newsGrid && newsStatus) {

    // Find articles published by this organization
    const organizationNews = news.filter(
        article => article.source === organization.name
    );

    newsGrid.innerHTML = "";

    if (organizationNews.length === 0) {
        newsStatus.textContent = "No news articles found.";
    } else {

        newsStatus.textContent = "";

        organizationNews.forEach(article => {

            // ARTICLE CARD
            const card = document.createElement("a");
            card.className = "news-card";
            card.href = `article.html?id=${encodeURIComponent(article.id)}`;

            // ARTICLE IMAGE
            const image = document.createElement("img");
            image.src = `News/${article.news_image}`;
            image.alt = article.title ?? "News article";

            image.onerror = () => {
                image.onerror = null;
                image.style.display = "none";
            };

            // ARTICLE TITLE
            const title = document.createElement("h3");
            title.textContent = article.title ?? "Untitled article";

            // ARTICLE DATE
            const date = document.createElement("p");
            date.textContent = article.date ?? "Date not specified";

            // BUILD CARD
            card.append(image, title, date);

            newsGrid.appendChild(card);
        });
    }

    console.log(
        `Loaded ${organizationNews.length} articles for ${organization.name}.`
    );
}
