
const API_URL = "https://YOUR-BACKEND-NAME.onrender.com";

// Retrieve search history
async function getSearchHistory() {
    const historySection = document.getElementById("searchHistorySection");
    const historyContainer = document.getElementById("searchHistory");

    try {
        const response = await fetch(`${API_URL}/api/search-history`);

        if (!response.ok) {
            throw new Error("Could not retrieve search history");
        }

        const history = await response.json();

        historyContainer.replaceChildren();

        if (!Array.isArray(history) || history.length === 0) {
            historySection.hidden = true;
            return;
        }

        history.forEach(item => {
            const entry = document.createElement("p");

            const searchName = document.createElement("strong");
            searchName.textContent = item.searchQuery;

            const searchDate = document.createElement("small");
            searchDate.textContent =
                " - " + new Date(item.dateSearched).toLocaleString();

            entry.append(searchName, searchDate);
            historyContainer.appendChild(entry);
        });

        historySection.hidden = false;

    } catch (error) {
        console.error("Search history unavailable:", error);
        historySection.hidden = true;
    }
}

// Save a search to MongoDB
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
            throw new Error("Could not save search");
        }

        await getSearchHistory();

    } catch (error) {
        console.error("Could not save search:", error);
    }
}

// Load history when the page opens
document.addEventListener("DOMContentLoaded", getSearchHistory);
