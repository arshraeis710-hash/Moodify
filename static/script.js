let chart;

/* ================================================================
   FAVORITES
   ================================================================ */

function saveFavorite(song) {
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    const alreadySaved = favorites.some(f => f.title === song.title && f.artist === song.artist);
    if (!alreadySaved) {
        favorites.push(song);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        displayFavorites();
    }
}

function displayFavorites() {
    const container = document.getElementById("favorites");
    const section   = document.getElementById("favorites-section");
    container.innerHTML = "";

    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favorites.length === 0) {
        if (section) section.classList.add("hidden");
        return;
    }

    if (section) section.classList.remove("hidden");

    favorites.forEach((song, i) => {
        const card = document.createElement("div");
        card.className = "card";
        card.style.animationDelay = `${i * 0.07}s`;

        card.innerHTML = `
            <img src="${song.image}" alt="${song.title}">
            <div class="card-body">
                <h3>${song.title}</h3>
                <p>${song.artist}</p>
            </div>
        `;

        container.appendChild(card);
    });
}

/* ================================================================
   MOOD ANALYTICS (PIE CHART — warm analog palette)
   ================================================================ */

const WARM_COLORS = [
    "#cf8e28", "#a86018", "#8b3e10", "#b8701e",
    "#d4a24a", "#7a3410", "#e0b85a", "#5e2808", "#c47820"
];

function updateAnalytics(mood) {
    const stats = JSON.parse(localStorage.getItem("moodStats")) || {};
    stats[mood] = (stats[mood] || 0) + 1;
    localStorage.setItem("moodStats", JSON.stringify(stats));
    displayChart();
}

function displayChart() {
    const stats  = JSON.parse(localStorage.getItem("moodStats")) || {};
    const labels = Object.keys(stats);
    const values = Object.values(stats);

    if (!labels.length) return;

    const ctx = document.getElementById("moodChart").getContext("2d");
    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "pie",
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: WARM_COLORS.slice(0, labels.length),
                borderColor: "rgba(12, 7, 4, 0.7)",
                borderWidth: 2.5,
            }]
        },
        options: {
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#c8aa84",
                        font: {
                            family: "'DM Sans', sans-serif",
                            size: 12,
                            weight: "400"
                        },
                        padding: 18,
                        boxWidth: 14,
                        boxHeight: 14,
                        borderRadius: 4,
                    }
                },
                tooltip: {
                    backgroundColor: "rgba(22, 13, 6, 0.96)",
                    borderColor: "rgba(210, 155, 75, 0.28)",
                    borderWidth: 1,
                    titleColor: "#eedbc0",
                    bodyColor: "#c8aa84",
                    titleFont: {
                        family: "'Playfair Display', serif",
                        size: 13,
                        weight: "500"
                    },
                    bodyFont: {
                        family: "'DM Sans', sans-serif",
                        size: 12
                    },
                    padding: 12,
                    cornerRadius: 10,
                    callbacks: {
                        label: function(context) {
                            const total   = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percent = ((context.raw / total) * 100).toFixed(1);
                            return `  ${context.label}  ·  ${percent}%`;
                        }
                    }
                }
            }
        }
    });
}

/* ================================================================
   MAIN — FETCH SONGS
   ================================================================ */

async function getSongs() {
    const text = document.getElementById("inputText").value.trim();
    if (!text) return;

    const loader = document.getElementById("loader");
    loader.classList.remove("hidden");

    try {
        const response = await fetch("/recommend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        });

        const data = await response.json();
        loader.classList.add("hidden");

        /* Show mood badge */
        const moodContainer = document.getElementById("mood-container");
        if (moodContainer) moodContainer.classList.remove("hidden");
        document.getElementById("mood").innerText = data.mood;

        updateAnalytics(data.mood);

        /* Show songs section */
        const songsSection = document.getElementById("songs-section");
        if (songsSection) songsSection.classList.remove("hidden");

        const container = document.getElementById("songs");
        container.innerHTML = "";

        data.songs.forEach((song, i) => {
            const card = document.createElement("div");
            card.className = "card";
            card.style.animationDelay = `${i * 0.08}s`;

            card.innerHTML = `
                <img src="${song.image}" alt="${song.title}">
                <div class="card-body">
                    <h3>${song.title}</h3>
                    <p>${song.artist}</p>
                    <div class="card-actions">
                        <a href="${song.url}" target="_blank" rel="noopener">▶ Play</a>
                        <button class="favorite-btn" title="Save to favorites" aria-label="Save ${song.title} to favorites">♥</button>
                    </div>
                </div>
            `;

            card.querySelector(".favorite-btn").addEventListener("click", () => saveFavorite(song));
            container.appendChild(card);
        });

    } catch (err) {
        loader.classList.add("hidden");
        console.error("Moodify error:", err);
    }
}

/* ================================================================
   INIT
   ================================================================ */

window.addEventListener("load", function () {
    displayFavorites();
    displayChart();
});
