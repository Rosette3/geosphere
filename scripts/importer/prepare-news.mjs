import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputPath = path.join(
    __dirname,
    "output",
    "pending-news.json"
);

const outputPath = path.join(
    __dirname,
    "output",
    "review-news.json"
);

// Read imported headlines
const imported = JSON.parse(
    fs.readFileSync(inputPath, "utf8")
);

// Prepare articles for review
const articles = imported.articles.map(article => ({
    title: article.title,

    source: article.source_name,
    source_id: article.source_id,
    source_url: article.url,

    published_at: article.pubDate,

    country: null,
    category: null,
    topic: null,

    image_set: null,
    news_image: null,

    desc: null,
    author: null,
    content: null,

    status: "pending"
}));

// Save review file
const reviewData = {
    prepared_at: new Date().toISOString(),
    total: articles.length,
    articles
};

fs.writeFileSync(
    outputPath,
    JSON.stringify(reviewData, null, 4),
    "utf8"
);

console.log(`✓ Prepared ${articles.length} articles`);
console.log(`Saved to: ${outputPath}`);