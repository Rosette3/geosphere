import { Countrylist } from "../database/countries.js";

const params = new URLSearchParams(window.location.search);
const countryKey = params.get("id");
const country = Countrylist[countryKey];

if (!country) throw new Error("Country not found");

document.getElementById("country-city").src = `Cities/${country.city}`;
document.getElementById("country-flag").src = `Flags/${country.flag}`;
document.getElementById("country-name").textContent = country.name ?? countryKey;
document.getElementById("country-fullname").textContent = country.fullname ?? "";
document.getElementById("country-capital").textContent = country.capital ?? "Unknown";
document.getElementById("country-population").textContent = country.population ?? "Unknown";
document.getElementById("country-region").textContent = country.region ?? "Unknown";
document.getElementById("country-government").textContent = country.government ?? "Unknown";
document.getElementById("country-description").innerHTML = country.description ?? "No description available.";
document.getElementById("country-currency").textContent = country.currency ?? "Unknown";
document.getElementById("country-area").textContent = country.area ?? "Unknown";
document.getElementById("country-time-zones").textContent = country.time_zones ?? "Unknown";
document.getElementById("country-gdp").textContent = country.gdp ?? "Unknown";
