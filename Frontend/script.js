(() => {
let inputBox = document.getElementById("inputBox");
let btnclick = document.querySelector("button#search");
let container = document.querySelector("#year");
let plant_name = document.querySelector("#plant-name");
let result_img = document.querySelector("#plant-img");
let sci_name = document.querySelector("#sci-name");
let fam_name = document.querySelector("#family-name");
let genus_name = document.querySelector("#genus");

// Display search messages without changing your HTML file.
let searchStatus = document.createElement("p");
searchStatus.id = "search-status";

let searchBox = document.querySelector(".search-box");
if (searchBox) {
    searchBox.insertAdjacentElement("afterend", searchStatus);
}

function resetForm() {
    let form = document.getElementById("myForm");
    if (form) {
        form.reset();
    }
}

btnclick.addEventListener("click", () => {

    const searchQuery = inputBox.value.trim();

    if (!searchQuery) {
        searchStatus.textContent = "Please enter a plant name.";
        return;
    }

    // Save search history without stopping the plant search.
    if (typeof saveSearch === "function") {
        try {
            Promise.resolve(saveSearch(searchQuery)).catch(error => {
                console.error("Search history error:", error);
            });
        } catch (error) {
            console.error("Search history error:", error);
        }
    }

    // Clear previous results.
    result_img.innerHTML = "";
    plant_name.textContent = "";
    sci_name.textContent = "";
    fam_name.textContent = "";
    container.textContent = "";
    genus_name.textContent = "";

    searchStatus.textContent = "Searching for plants...";

    // Continue with your existing Trefle API search.
    let url = new URL("https://trefle.io/api/v1/plants/search");
    url.searchParams.set("token", "usr-a7nuvy_6p6rRw8017hnOz9NoExqM7KP47-zbnXcmgZs");
    url.searchParams.set("q", searchQuery);

    btnclick.disabled = true;

    fetch(url.href)
        .then(response => {
            if (!response.ok) {
                throw new Error("Trefle API error: " + response.status);
            }
            return response.json();
        })
        .then(json => {

            if (json.data && json.data.length > 0) {

                displayImage(json.data[0].image_url);
                updateCommonName(json.data[0].common_name);
                updateScientificName(json.data[0].scientific_name);
                updateFamilyCommonName(json.data[0].family_common_name);
                updateDiscovery(json.data[0].year);
                updateGenus(json.data[0].genus);

                //searchStatus.textContent = "Search results found!";

            } else {
               // searchStatus.textContent = "No plants found. Try another plant name.";
            }
        })
        .catch(error => {
            console.error("Plant search error:", error);
            searchStatus.textContent =
                "Unable to load plant results. Please check the API connection and try again.";
        })
        .finally(() => {
            btnclick.disabled = false;
        });
});

function displayImage(imageUrl) {

    if (!imageUrl) {
        result_img.textContent = "No plant image available.";
        return;
    }

    let plantImage = document.createElement("img");
    plantImage.src = imageUrl;

    // Force square dimensions and crop to fill.
    plantImage.style.width = "100%";
    plantImage.style.height = "300px";
    plantImage.style.objectFit = "cover";

    result_img.innerHTML = "";
    result_img.appendChild(plantImage);
}

function updateCommonName(name) {
    plant_name.textContent = name || "Unknown Plant";
}

function updateScientificName(ScientificName) {
    sci_name.textContent = ScientificName || "Unknown Plant";
}

function updateFamilyCommonName(FamilyName) {
    fam_name.textContent = FamilyName || "Unknown Plant";
}

function updateDiscovery(Discovery) {
    container.textContent = Discovery || "Unknown Date";
}

function updateGenus(Genus) {
    genus_name.textContent = Genus || "Unknown";
}
})();
///AAAAAAAAAAAAA


/* ==========================================
   PLANT IT ALL - SEARCH HISTORY DROPDOWN
========================================== */

document.addEventListener('DOMContentLoaded', function () {

    const searchInput = document.getElementById('inputBox');
    const historySection = document.getElementById('searchHistorySection');
    const historyContainer = document.getElementById('searchHistory');

    if (!searchInput || !historySection || !historyContainer) return;

    // Hide history when the website loads.
    historySection.hidden = true;

    // Filter existing search history.
    function filterSearchHistory() {

        const query = searchInput.value.trim().toLowerCase();

        const items = Array.from(historyContainer.children);
        const seen = new Set();

        let matches = 0;

        items.forEach(item => {

            const text = item.textContent.trim().toLowerCase();

            if (!text) return;

            // Remove duplicate suggestions.
            if (seen.has(text)) {
                item.remove();
                return;
            }

            seen.add(text);

            // Only show matching searches.
            const match = query.length > 0 && text.includes(query);

            item.style.display = match ? '' : 'none';

            if (match) matches++;
        });

        historySection.hidden = !(query.length > 0 && matches > 0);
    }

    // Display suggestions while typing.
    searchInput.addEventListener('input', filterSearchHistory);

    // Hide suggestions when Escape is pressed.
    searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            historySection.hidden = true;
        }
    });

    // Hide suggestions when clicking outside.
    document.addEventListener('click', function (event) {
        if (!event.target.closest('.search-box')) {
            historySection.hidden = true;
        }
    });

    // Watch for history entries loaded dynamically.
    const observer = new MutationObserver(filterSearchHistory);

    observer.observe(historyContainer, {
        childList: true,
        subtree: true
    });

});

