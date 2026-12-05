
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const inputPath = path.join(__dirname, "output", "review-news.json");
const approvedPath = path.join(__dirname, "output", "approved-news.json");
const rejectedPath = path.join(__dirname, "output", "rejected-news.json");

const data = JSON.parse(fs.readFileSync(inputPath, "utf8"));

const rl = readline.createInterface({ input: stdin, output: stdout });

const approved = [];
const rejected = [];

console.log(`\nGEOSPHERE NEWS REVIEW`);
console.log(`Articles to review: ${data.articles.length}\n`);

for (const [index, article] of data.articles.entries()) {
    console.log("\n----------------------------------------");
    console.log(`ARTICLE ${index + 1} / ${data.articles.length}`);
    console.log("----------------------------------------");
    console.log(`Title: ${article.title}`);
    console.log(`Source: ${article.source}`);
    console.log(`Published: ${article.published_at || "Unknown"}`);
    console.log(`URL: ${article.source_url}`);

    const answer = await rl.question(
        "\n[a] Approve  [r] Reject  [s] Skip  [q] Quit: "
    );

    const choice = answer.trim().toLowerCase();

    if (choice === "a") {
        approved.push(article);
        console.log("✓ Added to approved list.");
    } else if (choice === "r") {
        rejected.push(article);
        console.log("✗ Added to rejected list.");
    } else if (choice === "q") {
        console.log("Review stopped.");
        break;
    } else {
        console.log("Skipped.");
    }
}

rl.close();

fs.writeFileSync(approvedPath, JSON.stringify({
    total: approved.length,
    articles: approved
}, null, 4));

fs.writeFileSync(rejectedPath, JSON.stringify({
    total: rejected.length,
    articles: rejected
}, null, 4));

console.log("\n========== REVIEW SUMMARY ==========");
console.log(`Approved: ${approved.length}`);
console.log(`Rejected: ${rejected.length}`);
console.log(`Saved: ${approvedPath}`);
console.log(`Saved: ${rejectedPath}`);
