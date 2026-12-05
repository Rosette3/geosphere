
import { pathToFileURL } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import { NEWSNOW_BASE, NEWS_SOURCES } from "./sources.mjs";

const REQUEST_TIMEOUT = 15000;

// Fetch news from one NewsNow source
async function fetchSource(source) {
    const url = new URL("/api/s", NEWSNOW_BASE);
    url.searchParams.set("id", source.id);

    const response = await fetch(url, {
        headers: {
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/147.0.0.0 Safari/537.36",
            "Referer": "https://newsnow.busiyi.world/"
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
    });

    if (!response.ok) {
        throw new Error(`${source.name}: HTTP ${response.status}`);
    }

    const result = await response.json();

    if (!Array.isArray(result.items)) {
        throw new Error(`${source.name}: Unexpected response format`);
    }

    return result.items.map(item => ({
        source_id: source.id,
        source_name: source.name,
        title: item.title || "",
        url: item.url || "",
        pubDate: item.pubDate || null
    }));
}

// Remove duplicate URLs and titles
function removeDuplicates(articles) {
    const seenUrls = new Set();
    const seenTitles = new Set();

    return articles.filter(article => {
        const normalizedUrl = article.url
            .split("#")[0]
            .replace(/\/$/, "")
            .toLowerCase();

        const normalizedTitle = article.title
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");

        if (
            !normalizedUrl ||
            !normalizedTitle ||
            seenUrls.has(normalizedUrl) ||
            seenTitles.has(normalizedTitle)
        ) {
            return false;
        }

        seenUrls.add(normalizedUrl);
        seenTitles.add(normalizedTitle);

        return true;
    });
}

// Fetch all selected sources
export async function fetchNews() {
    const articles = [];

    for (const source of NEWS_SOURCES) {
        try {
            const results = await fetchSource(source);

            articles.push(...results);

            console.log(`✓ ${source.name}: ${results.length} headlines`);
        } catch (error) {
            console.warn(`✗ ${source.name}: ${error.message}`);
        }
    }

    console.log(`\nRetrieved: ${articles.length} headlines`);

    const uniqueArticles = removeDuplicates(articles);

    console.log(`After duplicate filtering: ${uniqueArticles.length}`);

    return uniqueArticles;
}

// Save retrieved headlines
async function saveNews(articles) {
    const outputDirectory = new URL("./output/", import.meta.url);

    await mkdir(outputDirectory, { recursive: true });

    const outputFile = new URL(
        "./output/pending-news.json",
        import.meta.url
    );

    const output = {
        fetched_at: new Date().toISOString(),
        total: articles.length,
        articles
    };

    await writeFile(
        outputFile,
        JSON.stringify(output, null, 4),
        "utf8"
    );

    console.log("\nSaved to scripts/importer/output/pending-news.json");
}

// Run directly from terminal
const isMainFile =
    process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainFile) {
    try {
        const articles = await fetchNews();

        await saveNews(articles);

    } catch (error) {
        console.error("NewsNow import failed:", error.message);
        process.exitCode = 1;
    }
}
