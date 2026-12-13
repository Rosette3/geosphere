import { news } from "../database/news.js";
import { factchecks } from "../database/factcheck.js";
import { organizations } from "../database/organization.js";
import { topics } from "../database/topics.js";

document.addEventListener("DOMContentLoaded", () => {

    // Helpers
    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    const unique = values => new Set(
        values.filter(value => value && value.trim?.() !== "")
    );

    // NEWS COVERAGE
    const articlesCollected = news.length;

    const evaluatedIds = new Set(
        factchecks
            .filter(item => news.some(article => article.id === item.articleId))
            .map(item => item.articleId)
    );

    const articlesEvaluated = evaluatedIds.size;
    const pendingEvaluation = articlesCollected - articlesEvaluated;

    const countries = unique(
        news.map(article => article.country)
            .filter(country => country !== "European Union")
    );

    const sources = unique(news.map(article => article.source));
    const topics = unique(news.map(article => article.topic));

    setText("stat-articles-collected", articlesCollected);
    setText("stat-articles-evaluated", articlesEvaluated);
    setText("stat-countries-covered", countries.size);
    setText("stat-news-sources", sources.size);
    setText("stat-topics-covered", topics.size);
    setText("stat-pending-evaluation", pendingEvaluation);

    // INFORMATION EVALUATION
    const evaluationCounts = {
        verified: 0,
        "partially-verified": 0,
        inconclusive: 0,
        unverified: 0
    };

    factchecks.forEach(item => {
        if (
            evaluatedIds.has(item.articleId) &&
            Object.hasOwn(evaluationCounts, item.status)
        ) {
            evaluationCounts[item.status]++;
        }
    });

    const evaluationRate = articlesCollected
        ? ((articlesEvaluated / articlesCollected) * 100).toFixed(1)
        : 0;

    setText("stat-evaluation-rate", `${evaluationRate}%`);
    setText("stat-verified", evaluationCounts.verified);
    setText("stat-partially-verified", evaluationCounts["partially-verified"]);
    setText("stat-inconclusive", evaluationCounts.inconclusive);
    setText("stat-unverified", evaluationCounts.unverified);

    // NEWS SOURCES
    const articlesWithSources = news.filter(article => article.source).length;

    const sourceCountries = unique(
        news.filter(article => article.source)
            .map(article => article.country)
    );

    setText("stat-publishers", sources.size);
    setText("stat-source-countries", sourceCountries.size);
    setText("stat-sourced-articles", articlesWithSources);

    // ORGANIZATIONS
    const organizationList = Array.isArray(organizations)
        ? organizations
        : [];

    setText("stat-organizations-tracked", organizationList.length);

    // Organization mentions in news
    const organizationMentions = news.reduce((total, article) => {
        return total + (
            Array.isArray(article.organizations)
                ? article.organizations.length
                : 0
        );
    }, 0);

    setText("stat-organization-articles", organizationMentions);

    // MEDIA ORGANIZATIONS
    setText("stat-media-organizations", organizationList.length);

    // Placeholder for unsupported datasets
    [
        "stat-media-profiles",
        "stat-media-ownership",
        "stat-organization-types"
    ].forEach(id => setText(id, "—"));

    console.log("GEOSPHERE Statistics loaded", {
        articlesCollected,
        articlesEvaluated,
        countriesCovered: countries.size,
        sources: sources.size,
        topics: topics.size,
        organizations: organizationList.length
    });

    Chart.defaults.color = "#a0a0a0";
    Chart.defaults.font.family = "Geist Pixel, sans-serif";

    const chartColors = [
        "#7C9EFF",
        "#72D6B0",
        "#E9B872",
        "#D98BC8",
        "#E47D7D",
        "#9B91E8",
        "#75C9D8"
    ];

    const createChart = (id, config) => {
        const canvas = document.getElementById(id);

        if (!canvas) return;

        new Chart(canvas, config);
    };

    // TOPIC DISTRIBUTION
    const topicCounts = {};

    news.forEach(article => {
        const topic = article.topic || "Uncategorized";
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    });

    createChart("topic-distribution", {
        type: "doughnut",
        data: {
            labels: Object.keys(topicCounts),
            datasets: [{
                data: Object.values(topicCounts),
                backgroundColor: chartColors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });

    // PUBLISHER DISTRIBUTION
    const publisherCounts = {};

    news.forEach(article => {
        const publisher = article.source || "Unknown";
        publisherCounts[publisher] =
            (publisherCounts[publisher] || 0) + 1;
    });

    const publishers = Object.entries(publisherCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    createChart("publisher-distribution", {
        type: "bar",
        data: {
            labels: publishers.map(item => item[0]),
            datasets: [{
                label: "Articles",
                data: publishers.map(item => item[1]),
                backgroundColor: "#7C9EFF",
                borderRadius: 5
            }]
        },
        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });

    // TOPIC TIMELINE
    const timelineData = {};

    news.forEach(article => {
        if (!article.date) return;

        const date = article.date;
        const topic = article.topic || "Uncategorized";

        if (!timelineData[topic]) {
            timelineData[topic] = {};
        }

        timelineData[topic][date] =
            (timelineData[topic][date] || 0) + 1;
    });

    const timelineDates = [...new Set(
        news.map(article => article.date).filter(Boolean)
    )].sort();

    const timelineTopics = Object.keys(timelineData);

    createChart("topic-timeline", {
        type: "line",
        data: {
            labels: timelineDates,
            datasets: timelineTopics.map((topic, index) => ({
                label: topic,
                data: timelineDates.map(date =>
                    timelineData[topic][date] || 0
                ),
                borderColor: chartColors[index % chartColors.length],
                backgroundColor: chartColors[index % chartColors.length],
                tension: 0.3,
                pointRadius: 3
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: "index"
            },
            plugins: {
                legend: {
                    position: "bottom"
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });

});
