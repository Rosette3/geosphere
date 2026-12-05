
import * as cheerio from "cheerio";

const articleUrl = process.argv[2];

if (!articleUrl) {
    console.error("Please provide an article URL.");
    process.exit(1);
}

async function extractArticle(url) {
    console.log(`Fetching: ${url}\n`);

    const response = await fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0",
            "Accept": "text/html"
        },
        signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    // Decode Chinese text correctly
    const buffer = await response.arrayBuffer();
    const decoder = new TextDecoder("gb18030");
    const html = decoder.decode(buffer);

    // Initialize Cheerio ONCE
    const $ = cheerio.load(html);

    // Inspect HTML head
    console.log("\n--- HTML HEAD ---");
    console.log($("head").html()?.slice(0, 5000) || "No head found");

    // Inspect images
    console.log("\n--- IMAGE ELEMENTS ---");

    $("img").each((i, el) => {
        console.log({
            src: $(el).attr("src"),
            alt: $(el).attr("alt"),
            dataSrc: $(el).attr("data-src")
        });
    });

    // Remove unnecessary elements
    $("script, style, nav, footer, header, iframe").remove();

    const title = $("title")
        .text()
        .replace(/_联合早报网$/, "")
        .trim() || $("h1").first().text().trim();

    const paragraphs = $("article p")
        .map((_, element) => $(element).text().trim())
        .get()
        .filter(text => text.length > 40);

    const firstTwoSections = paragraphs.slice(0, 2);

    const author =
        $('meta[name="author"]').attr("content") || null;

    const image =
        $('meta[property="og:image"]').attr("content") || null;

    const result = {
        url,
        title,
        author,
        image,
        paragraphs: firstTwoSections,
        extraction_success: firstTwoSections.length > 0
    };

    console.log("\n--- EXTRACTION RESULT ---");
    console.log(JSON.stringify(result, null, 4));

    return result;
}

extractArticle(articleUrl).catch(error => {
    console.error("Extraction failed:", error.message);
    process.exitCode = 1;
});
