
import { writeFile } from "node:fs/promises";

const BASE_URL = "https://newsnow.busiyi.world";

const SOURCES = {
    zaobao: "Lianhe Zaobao",
    sputniknewscn: "Sputnik News",
    cankaoxiaoxi: "Cankaoxiaoxi",
    "wallstreetcn-news": "WallstreetCN",
    "mktnews-flash": "MKTNews"
};

function normalizeURL(value) {
    try {
        const url = new URL(value);

        if (!["http:", "https:"].includes(url.protocol)) {
            return null;
        }

        url.hash = "";

        // Remove common tracking parameters
        for (const key of [...url.searchParams.keys()]) {
            if (
                key.startsWith("utm_") ||
                ["fbclid", "gclid"].includes(key)
            ) {
                url.searchParams.delete(key);
            }
        }

        return url.toString();
    } catch {
        return null;
    }
}

function normalizeDate(value) {
    if (!value) return null;

    const timestamp = Number(value);

    if (Number.isFinite(timestamp)) {
        const milliseconds =
            timestamp < 1e12 ? timestamp * 1000 : timestamp;

        const date = new Date(milliseconds);

        return Number.isNaN(date.getTime())
            ? null
            : date.toISOString();
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date.toISOString();
}

async function fetchSource(sourceId, sourceName) {
    const endpoint =
        `${BASE_URL}/api/s?id=${encodeURIComponent(sourceId)}`;

    const response = await fetch(endpoint);

    if (!response.ok) {
        throw new Error(
            `${sourceName}: HTTP ${response.status}`
        );
    }

    const result = await response.json();

    if (!Array.isArray(result.data)) {
        throw new Error(
            `${sourceName}: Unexpected response format`
        );
    }

    return result.data.map(article => {
        const url = normalizeURL(article.url);

        if (!url || !article.title) return null;

        return {
            id: `${sourceId}:${article.id}`,
            title: article.title.trim(),
            url,
            published_at: normalizeDate(article.pubDate),
            source_id: sourceId,
            source_name: sourceName
        };
    }).filter(Boolean);
}

async function importNews() {
    const collected = await Promise.allSettled(
        Object.entries(SOURCES).map(
            ([id, name]) => fetchSource(id, name)
        )
    );

    const articles = [];
    const seenURLs = new Set();
    const seenTitles = new Set();

    collected.forEach((result, index) => {
        if (result.status === "rejected") {
            console.warn(
                `Source failed: ${Object.keys(SOURCES)[index]}`,
                result.reason.message
            );
            return;
        }

        for (const article of result.value) {
            const titleKey = article.title
                .toLowerCase()
                .replace(/\s+/g, " ")
                .trim();

            if (
                seenURLs.has(article.url) ||
                seenTitles.has(titleKey)
            ) {
                continue;
            }

            seenURLs.add(article.url);
            seenTitles.add(titleKey);

            articles.push(article);
        }
    });

    if (articles.length === 0) {
        throw new Error("No articles were collected.");
    }

    articles.sort((a, b) =>
        (Date.parse(b.published_at || "") || 0) -
        (Date.parse(a.published_at || "") || 0)
    );

    const output = {
        generated_at: new Date().toISOString(),
        provider: "NewsNow",
        total: articles.length,
        articles: articles.map(article => ({
            ...article,

            // Editorial evaluation remains separate
            publication_status: "auto_published",
            review_status: "pending",
            country: null,
            topic: null,
            factcheck: null
        }))
    };

    await writeFile(
        new URL("./auto-news.json", import.meta.url),
        JSON.stringify(output, null, 4),
        "utf8"
    );

    console.log(`Imported ${articles.length} articles.`);
    console.log("Saved to temp/auto-news.json");
}

importNews().catch(error => {
    console.error("News import failed:", error);
    process.exitCode = 1;
});
