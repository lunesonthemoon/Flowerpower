
(() => {

    const inputBox = document.getElementById("inputBox");
    const btnclick = document.querySelector("button#search");
    const container = document.querySelector("#year");
    const plant_name = document.querySelector("#plant-name");
    const result_img = document.querySelector("#plant-img");
    const sci_name = document.querySelector("#sci-name");
    const fam_name = document.querySelector("#family-name");
    const genus_name = document.querySelector("#genus");

    const historySection = document.getElementById("searchHistorySection");
    const historyContainer = document.getElementById("searchHistory");

    const searchBox = document.querySelector(".search-box");

    if (!inputBox || !btnclick) return;

    // Display search messages.
    const searchStatus = document.createElement("p");
    searchStatus.id = "search-status";

    if (searchBox) {
        searchBox.insertAdjacentElement("afterend", searchStatus);
    }

    // ==========================================
    // SEARCH HISTORY DROPDOWN
    // ==========================================

    function filterSearchHistory() {

        if (!historyContainer || !historySection) return;

        const query = inputBox.value.trim().toLowerCase();

        const items = Array.from(historyContainer.children);
        const seen = new Set();

        let matches = 0;

        items.forEach(item => {

            const nameElement = item.querySelector("strong");

            const text = (
                nameElement
                    ? nameElement.textContent
                    : item.textContent
            ).trim();

            const normalizedText = text.toLowerCase();

            if (!normalizedText) {
                item.style.display = "none";
                return;
            }

            // Prevent duplicate suggestions.
            if (seen.has(normalizedText)) {
                item.remove();
                return;
            }

            seen.add(normalizedText);

            // Only show matching suggestions.
            const match =
                query.length > 0 &&
                normalizedText.includes(query);

            item.style.display = match ? "" : "none";

            if (match) matches++;

        });

        // Show dropdown only when matching results exist.
        historySection.hidden = !(query.length > 0 && matches > 0);
    }

    // Show suggestions when typing.
    inputBox.addEventListener("input", filterSearchHistory);

    // Select a suggestion.
    if (historyContainer) {

        historyContainer.addEventListener("click", function(event) {

            const suggestion = event.target.closest("p");

            if (!suggestion || !historyContainer.contains(suggestion)) {
                return;
            }

            const nameElement = suggestion.querySelector("strong");

            const selectedName = (
                nameElement
                    ? nameElement.textContent
                    : suggestion.textContent
            ).trim();

            if (!selectedName) return;

            inputBox.value = selectedName;

            historySection.hidden = true;

            // Perform the selected search.
            btnclick.click();

        });
    }

    // Close dropdown with Escape.
    inputBox.addEventListener("keydown", function(event) {

        if (event.key === "Escape" && historySection) {
            historySection.hidden = true;
        }

        if (event.key === "Enter") {
            event.preventDefault();
            historySection.hidden = true;
            btnclick.click();
        }

    });

    // Close dropdown when clicking outside.
    document.addEventListener("click", function(event) {

        if (
            searchBox &&
            !searchBox.contains(event.target) &&
            historySection
        ) {
            historySection.hidden = true;
        }

    });

    // Watch for history entries loaded from the backend.
    if (historyContainer && historySection) {

        const observer = new MutationObserver(() => {
            filterSearchHistory();
        });

        observer.observe(historyContainer, {
            childList: true,
            subtree: true
        });

    }

    // ==========================================
    // ORIGINAL PLANT SEARCH FUNCTIONALITY
    // ==========================================

    function resetForm() {

        const form = document.getElementById("myForm");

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

        // Close dropdown.
        if (historySection) {
            historySection.hidden = true;
        }

        // Save search history without stopping plant search.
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

        // Existing Trefle API search.
        let url = new URL("https://trefle.io/api/v1/plants/search");

        url.searchParams.set(
            "token",
            "usr-a7nuvy_6p6rRw8017hnOz9NoExqM7KP47-zbnXcmgZs"
        );

        url.searchParams.set("q", searchQuery);

        btnclick.disabled = true;

        fetch(url.href)

            .then(response => {

                if (!response.ok) {
                    throw new Error(
                        "Trefle API error: " + response.status
                    );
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

                    searchStatus.textContent = "Search results found!";

                } else {

                    searchStatus.textContent =
                        "No plants found. Try another plant name.";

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

    // ==========================================
    // ORIGINAL DISPLAY FUNCTIONS
    // ==========================================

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
