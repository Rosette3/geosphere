import { organizations } from "../database/organization.js";
import { news } from "../database/news.js";


const params = new URLSearchParams(window.location.search);
const organizationId = params.get("id");

const organization = organizations.find(
    item => String(item.id) === organizationId
);

// ELEMENT REFERENCES

const profile = document.getElementById("organization-profile");
const newsHeadline = document.getElementById("organization-news-headline");
const newsGrid = document.getElementById("organization-news-grid");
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



document.title = `${organization.name} | GEOSPHERE`;


const logo = document.getElementById("organization-logo");

if (logo) {
    logo.alt = `${organization.name} logo`;

    if (organization.logo) {
        logo.src = `organization_full/${organization.logo_full}`;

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
    "organization-institution-type": organization.institution_type ?? "Unknown",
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

if (newsHeadline && newsGrid && newsStatus) {

    // Find articles published by or associated with this organization
    const organizationNews = news
        .filter(article =>
            article.source === organization.name ||
            article.organizations?.some(
                item => item.name === organization.name
            )
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    newsHeadline.innerHTML = "";
    newsGrid.innerHTML = "";

    if (organizationNews.length === 0) {
        newsStatus.textContent = "No news articles found.";
    } else {

        newsStatus.textContent = "";

        // CREATE ARTICLE CARD
        function createNewsCard(article, className) {

            const card = document.createElement("a");
            card.className = className;
            card.href = `article.html?id=${encodeURIComponent(article.id)}`;

            // IMAGE
            const image = document.createElement("img");
            image.src = `News/${article.news_image}`;
            image.alt = article.title ?? "News article";

            image.onerror = () => {
                image.onerror = null;
                image.style.display = "none";
            };

            // TITLE
            const title = document.createElement("h3");
            title.textContent = article.title ?? "Untitled article";

            // DATE
            const date = document.createElement("p");
            date.textContent = article.date ?? "Date not specified";

            card.append(image, title, date);

            return card;
        }

        // FEATURED ARTICLE
        newsHeadline.appendChild(
            createNewsCard(organizationNews[0], "news-featured")
        );

        // SMALLER ARTICLES
        organizationNews.slice(1, 5).forEach(article => {
            newsGrid.appendChild(
                createNewsCard(article, "news-small")
            );
        });
    }

    console.log(
        `Loaded ${organizationNews.length} articles for ${organization.name}.`
    );
}
