const themeToggle = document.getElementById("theme-toggle");
const themeOptions = document.getElementById("theme-options");

const savedTheme = localStorage.getItem("geosphere-theme") || "chromatic";

function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("geosphere-theme", theme);
}

setTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    themeOptions.classList.toggle("active");
});

themeOptions.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
        setTheme(button.dataset.setTheme);
        themeOptions.classList.remove("active");
    });
});