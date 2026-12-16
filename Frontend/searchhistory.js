
const API_URL = "https://plant-it-all-backend.onrender.com";

let savedSearches = [];

const inputBox = document.getElementById("inputBox");
const historySection = document.getElementById("searchHistorySection");
const historyContainer = document.getElementById("searchHistory");

// Always start hidden.
historySection.hidden = true;

// Load previous searches without displaying them.
async function getSearchHistory() {
    try {
        const response = await fetch(`${API_URL}/api/search-history`);

        if (!response.ok) {
            throw new Error("Could not load search data of this user.");
        }

        savedSearches = await response.json();

    } catch (error) {
        console.error("Search history error:", error);
        savedSearches = [];
    }
}

// Show matching suggestions only while typing.
function showSuggestions(query) {
    historyContainer.replaceChildren();

    if (!query.trim()) {
        historySection.hidden = true;
        return;
    }

    const matches = savedSearches.filter(item =>
        item.searchQuery.toLowerCase().includes(query.toLowerCase())
    );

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
            document.getElementById("search").click();
        });

        historyContainer.appendChild(suggestion);
    });

    historySection.hidden = false;
}

// Listen for typing.
inputBox.addEventListener("input", () => {
    showSuggestions(inputBox.value);
});

// Close when clicking outside.
document.addEventListener("click", event => {
    if (
        !event.target.closest(".search-box")
    ) {
        historySection.hidden = true;
    }
});

// Close with Escape.
inputBox.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        historySection.hidden = true;
    }
});

// Save searches without displaying the entire history.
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

        // Update local suggestions.
        savedSearches.unshift({
            searchQuery,
            dateSearched: new Date()
        });

    } catch (error) {
        console.error("Could not save your dats:", error);
    }
}

// Load history in the BG.
getSearchHistory();
