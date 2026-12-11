
const API_URL = "https://plant-it-all-backend.onrender.com";

// Display saved searches
async function getSearchHistory() {
    const historySection = document.getElementById("searchHistorySection");
    const historyContainer = document.getElementById("searchHistory");

    try {
        const response = await fetch(`${API_URL}/api/search-history`);

        if (!response.ok) {
            throw new Error(`History request failed: ${response.status}`);
        }

        const history = await response.json();
        historyContainer.replaceChildren();

        history.forEach(item => {
            const entry = document.createElement("p");
            const name = document.createElement("strong");
            const date = document.createElement("small");

            name.textContent = item.searchQuery;
            date.textContent =
                " - " + new Date(item.dateSearched).toLocaleString();

            entry.append(name, date);
            historyContainer.appendChild(entry);
        });

        historySection.hidden = false;

    } catch (error) {
        console.error("Search history error:", error);
        historySection.hidden = true;
    }
}

// Save searches
async function saveSearch(searchQuery) {
    try {
        const response = await fetch(`${API_URL}/api/search-history`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ searchQuery })
        });

        if (!response.ok) {
            throw new Error(`Save failed: ${response.status}`);
        }

        await getSearchHistory();

    } catch (error) {
        console.error("Could not save search:", error);
    }
}

document.addEventListener("DOMContentLoaded", getSearchHistory);
