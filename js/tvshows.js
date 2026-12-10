import { fetchMovies } from "./api.js";
import { IMAGE_URL } from "./config.js";

const tvGrid = document.getElementById("tvGrid");
const searchInput = document.getElementById("tvSearchInput");
const searchButton = document.getElementById("tvSearchButton");
const languageFilter = document.getElementById("tvLanguageFilter");

const previousButton = document.getElementById("tvPreviousButton");
const nextButton = document.getElementById("tvNextButton");
const pageNumber = document.getElementById("tvPageNumber");

const tvModal = document.getElementById("tvModal");
const closeTVModal = document.getElementById("closeTVModal");
const tvModalPoster = document.getElementById("tvModalPoster");
const tvModalTitle = document.getElementById("tvModalTitle");
const tvModalDate = document.getElementById("tvModalDate");
const tvModalRating = document.getElementById("tvModalRating");
const tvModalOverview = document.getElementById("tvModalOverview");
const tvTrailerButton = document.getElementById("tvTrailerButton");
const addTVWatchlistButton = document.getElementById("addTVWatchlistButton");

let currentPage = 1;
let currentLanguage = "";
let currentSearch = "";
let selectedTV = null;


// LOAD TV SHOWS

async function loadTVShows() {

    tvGrid.innerHTML = "<p>Loading TV shows...</p>";

    let endpoint;

    if (currentSearch) {
        endpoint = `/search/tv?query=${encodeURIComponent(currentSearch)}&page=${currentPage}`;
    } else {
        endpoint = `/discover/tv?sort_by=popularity.desc&page=${currentPage}`;

        if (currentLanguage) {
            endpoint += `&with_original_language=${currentLanguage}`;
        }
    }

    const data = await fetchMovies(endpoint);

    if (!data || !data.results || data.results.length === 0) {
        tvGrid.innerHTML = "<p>No TV shows found.</p>";
        return;
    }

    displayTVShows(data.results);

    pageNumber.textContent = `Page ${currentPage}`;

    previousButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage >= data.total_pages;
}


// DISPLAY TV SHOWS

function displayTVShows(shows) {

    tvGrid.innerHTML = "";

    shows.forEach(show => {

        const poster = show.poster_path
            ? `${IMAGE_URL}${show.poster_path}`
            : "https://placehold.co/300x450?text=No+Poster";

        const card = document.createElement("div");

        card.className = "movie-card";
        card.dataset.id = show.id;

        const image = document.createElement("img");
        image.src = poster;
        image.alt = show.name;

        const info = document.createElement("div");
        info.className = "movie-info";

        const title = document.createElement("h3");
        title.textContent = show.name;

        const date = document.createElement("p");
        date.textContent = show.first_air_date || "Release date N/A";

        const rating = document.createElement("p");
        rating.className = "movie-rating";
        rating.textContent = `★ ${show.vote_average ? show.vote_average.toFixed(1) : "Not rated"}`;

        info.append(title, date, rating);
        card.append(image, info);

        tvGrid.appendChild(card);
    });
}


// OPEN TV SHOW DETAILS

async function openTVDetails(tvId) {

    const details = await fetchMovies(`/tv/${tvId}`);

    if (!details) {
        alert("Unable to load TV show details.");
        return;
    }

    selectedTV = {
        id: details.id,
        title: details.name,
        poster_path: details.poster_path,
        release_date: details.first_air_date,
        vote_average: details.vote_average,
        overview: details.overview,
        media_type: "tv"
    };

    tvModalPoster.src = details.poster_path
        ? `${IMAGE_URL}${details.poster_path}`
        : "https://placehold.co/300x450?text=No+Poster";

    tvModalTitle.textContent = details.name;
    tvModalDate.textContent = `First Air Date: ${details.first_air_date || "N/A"}`;

    tvModalRating.textContent = `★ Rating: ${
        details.vote_average > 0
            ? details.vote_average.toFixed(1)
            : "Not rated"
    }`;

    tvModalOverview.textContent = details.overview || "No description available.";

    // LOAD TRAILER

    const videoData = await fetchMovies(`/tv/${tvId}/videos`);

    const trailer = videoData?.results?.find(video =>
        video.site === "YouTube" &&
        video.type === "Trailer"
    );

    if (trailer) {
        tvTrailerButton.href = `https://www.youtube.com/watch?v=${trailer.key}`;
        tvTrailerButton.style.display = "inline-block";
    } else {
        tvTrailerButton.href = "#";
        tvTrailerButton.style.display = "none";
    }

    // CHECK WATCHLIST

    const watchlist = JSON.parse(
        localStorage.getItem("streambaseWatchlist")
    ) || [];

    const alreadyAdded = watchlist.some(item => item.id === selectedTV.id);

    addTVWatchlistButton.textContent = alreadyAdded
        ? "✓ Already Added"
        : "+ Add to Watchlist";

    tvModal.classList.add("show");
}


// MOVIE CARD CLICK

tvGrid.addEventListener("click", event => {

    const card = event.target.closest(".movie-card");

    if (!card) return;

    openTVDetails(card.dataset.id);
});


// CLOSE POPUP

closeTVModal.addEventListener("click", () => {
    tvModal.classList.remove("show");
});

tvModal.addEventListener("click", event => {
    if (event.target === tvModal) {
        tvModal.classList.remove("show");
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        tvModal.classList.remove("show");
    }
});


// ADD TV SHOW TO WATCHLIST

addTVWatchlistButton.addEventListener("click", () => {

    if (!selectedTV) return;

    const watchlist = JSON.parse(
        localStorage.getItem("streambaseWatchlist")
    ) || [];

    const alreadyAdded = watchlist.some(
        item => item.id === selectedTV.id
    );

    if (alreadyAdded) {
        addTVWatchlistButton.textContent = "✓ Already Added";
        return;
    }

    watchlist.push(selectedTV);

    localStorage.setItem(
        "streambaseWatchlist",
        JSON.stringify(watchlist)
    );

    addTVWatchlistButton.textContent = "✓ Added to Watchlist";
});


// SEARCH

searchButton.addEventListener("click", () => {

    currentSearch = searchInput.value.trim();
    currentPage = 1;

    loadTVShows();
});

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchButton.click();
    }
});


// LANGUAGE FILTER

languageFilter.addEventListener("change", () => {

    currentLanguage = languageFilter.value;
    currentSearch = "";
    searchInput.value = "";
    currentPage = 1;

    loadTVShows();
});


// PAGINATION

previousButton.addEventListener("click", () => {

    if (currentPage > 1) {
        currentPage--;
        loadTVShows();
    }
});

nextButton.addEventListener("click", () => {

    currentPage++;
    loadTVShows();
});


// INITIAL LOAD

loadTVShows();