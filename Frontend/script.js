
(() => {

let inputBox = document.getElementById("inputBox");
let btnclick = document.querySelector("button#search");
let container = document.querySelector("#year");
let plant_name = document.querySelector("#plant-name");
let result_img = document.querySelector("#plant-img");
let sci_name = document.querySelector("#sci-name");
let fam_name = document.querySelector("#family-name");
let genus_name = document.querySelector("#genus");

let isSearching = false;

function resetForm() {
    let form = document.getElementById("myForm");
    if (form) {
        form.reset();
    }
}

if (btnclick && inputBox && !btnclick.dataset.searchHandlerAttached) {

    btnclick.dataset.searchHandlerAttached = "true";

    btnclick.addEventListener("click", () => {

        const searchQuery = inputBox.value.trim();

        if (!searchQuery || isSearching) return;

        isSearching = true;
        btnclick.disabled = true;

        // Save search history without stopping the plant search.
        if (typeof saveSearch === "function") {
            Promise.resolve(saveSearch(searchQuery)).catch(error => {
                console.error("Search history error:", error);
            });
        }

        // Clear previous results before displaying new results.
        result_img.innerHTML = "";
        plant_name.querySelector(".plant-common-name")?.remove();
        sci_name.textContent = "";
        fam_name.textContent = "";
        container.textContent = "";
        genus_name.textContent = "";

        // Continue with your existing Trefle API search.
        let url = new URL("https://trefle.io/api/v1/plants/search");
        url.searchParams.set("token", "usr-a7nuvy_6p6rRw8017hnOz9NoExqM7KP47-zbnXcmgZs");
        url.searchParams.set("q", searchQuery);

        fetch(url.href)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Trefle API error: " + response.status);
                }
                return response.json();
            })
            .then(json => {

                if (json.data && json.data.length > 0) {

                    // Display only one result for this search.
                    displayImage(json.data[0].image_url);
                    updateCommonName(json.data[0].common_name);
                    updateScientificName(json.data[0].scientific_name);
                    updateFamilyCommonName(json.data[0].family_common_name);
                    updateDiscovery(json.data[0].year);
                    updateGenus(json.data[0].genus);

                } else {
                    plant_name.textContent = "No plants found.";
                }
            })
            .catch(error => {
                console.error("Plant search error:", error);
                plant_name.textContent = "Unable to load plant results.";
            })
            .finally(() => {
                isSearching = false;
                btnclick.disabled = false;
            });
    });
}

// Display plant image without duplicating previous images.
function displayImage(imageUrl) {

    result_img.innerHTML = "";

    if (!imageUrl) {
        result_img.textContent = "No image available.";
        return;
    }

    let plantImage = document.createElement("img");
    plantImage.src = imageUrl;

    plantImage.style.width = "100%";
    plantImage.style.height = "300px";
    plantImage.style.objectFit = "cover";

    result_img.appendChild(plantImage);
}

// Update common name without removing the original heading icon.
function updateCommonName(name) {

    let nameElement = plant_name.querySelector(".plant-common-name");

    if (!nameElement) {
        nameElement = document.createElement("span");
        nameElement.className = "plant-common-name";
        plant_name.appendChild(nameElement);
    }

    nameElement.textContent = name || "Unknown Plant";
}

// Replace previous scientific name.
function updateScientificName(ScientificName) {
    sci_name.textContent = ScientificName || "Unknown Plant";
}

// Replace previous family name.
function updateFamilyCommonName(FamilyName) {
    fam_name.textContent = FamilyName || "Unknown Plant";
}

// Replace previous discovery year.
function updateDiscovery(Discovery) {
    container.textContent = Discovery || "Unknown Date";
}

// Replace previous genus.
function updateGenus(Genus) {
    genus_name.textContent = Genus || "Unknown";
}

})();
