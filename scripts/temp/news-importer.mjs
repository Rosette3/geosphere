
const NEWSNOW_BASE = "https://newsnow.busiyi.world";

// Add NewsNow source IDs here after selecting the sources.
const NEWS_SOURCES = [];

export async function fetchNews() {
    const results = await Promise.allSettled(
        NEWS_SOURCES.map(async (sourceId) => {
            const response = await fetch(
                `${NEWSNOW_BASE}/api/s?id=${encodeURIComponent(sourceId)}&latest`
            );

            if (!response.ok) {
                throw new Error(`Failed to fetch ${sourceId}`);
            }

            return response.json();
        })
    );

    return results
        .filter(result => result.status === "fulfilled")
        .flatMap(result => {
            const data = result.value;
            return data.items || [];
        });
}


fetchNews()
    .then(articles => {
        console.log(`Collected ${articles.length} articles.`);
        console.log(articles.slice(0, 5));
    })
    .catch(error => {
        console.error("News collection failed:", error);
    });