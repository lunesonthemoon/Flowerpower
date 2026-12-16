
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

        historySection.hidden = history.length === 0;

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

// Clear all saved searches
async function clearSearchHistory() {

    const confirmClear = confirm(
        "Are you sure you want to delete your entire search history?"
    );

    if (!confirmClear) return;

    const clearButton = document.getElementById("clearHistory");
    clearButton.disabled = true;

    try {
        const response = await fetch(`${API_URL}/api/search-history`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`Could not clear history: ${response.status}`);
        }

        document.getElementById("searchHistory").replaceChildren();
        document.getElementById("searchHistorySection").hidden = true;

        alert("Search history cleared successfully!");

    } catch (error) {
        console.error("Clear history error:", error);
        alert("Unable to clear search history. Please try again.");

    } finally {
        clearButton.disabled = false;
    }
}

// Connect Clear History button
document.addEventListener("DOMContentLoaded", () => {
    getSearchHistory();

    const clearButton = document.getElementById("clearHistory");

    if (clearButton) {
        clearButton.addEventListener("click", clearSearchHistory);
    }
});
