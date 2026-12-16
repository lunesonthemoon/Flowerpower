
const API_URL = "https://plant-it-all-backend.onrender.com";

let savedSearches = [];

const inputBox = document.getElementById("inputBox");
const historySection = document.getElementById("searchHistorySection");
const historyContainer = document.getElementById("searchHistory");
const searchButton = document.getElementById("search");

// Keep search suggestions hidden when the page loads.
historySection.hidden = true;

// Load saved searches without displaying the full history.
async function getSearchHistory() {
    try {
        const response = await fetch(`${API_URL}/api/search-history`);

        if (!response.ok) {
            throw new Error(`History request failed: ${response.status}`);
        }

        const history = await response.json();

        savedSearches = Array.isArray(history) ? history : [];

    } catch (error) {
        console.error("Search history error:", error);
        savedSearches = [];
        historySection.hidden = true;
    }
}

// Display matching suggestions while the user types.
function showSuggestions(query) {
    historyContainer.replaceChildren();

    query = query.trim();

    if (!query) {
        historySection.hidden = true;
        return;
    }

    const matches = savedSearches.filter(item => {
        const searchText = item.searchQuery || "";

        return searchText.toLowerCase().includes(query.toLowerCase());
    });

    if (matches.length === 0) {
        historySection.hidden = true;
        return;
    }

    matches.slice(0, 6).forEach(item => {
        const suggestion = document.createElement("div");

        suggestion.className = "search-suggestion";
        suggestion.textContent = item.searchQuery;

        suggestion.addEventListener("click", () => {
            inputBox.value = item.searchQuery;

            historySection.hidden = true;

            searchButton.click();
        });

        historyContainer.appendChild(suggestion);
    });

    historySection.hidden = false;
}

// Listen for typing in the search bar.
inputBox.addEventListener("input", () => {
    showSuggestions(inputBox.value);
});

// Hide suggestions when the user clicks outside the search box.
document.addEventListener("click", event => {
    if (!event.target.closest(".search-box")) {
        historySection.hidden = true;
    }
});

// Hide suggestions when the user presses Escape.
inputBox.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        historySection.hidden = true;
    }
});

// Save searches to MongoDB without displaying the entire history.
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

        // Update suggestions immediately.
        savedSearches = [
            { searchQuery },
            ...savedSearches.filter(
                item => item.searchQuery.toLowerCase() !== searchQuery.toLowerCase()
            )
        ];

    } catch (error) {
        console.error("Could not save search:", error);
    }
}

// Load search history silently when the page opens.
getSearchHistory();
