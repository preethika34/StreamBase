import { fetchMovies } from "./api.js";
import { IMAGE_URL } from "./config.js";

const movieContainer = document.getElementById("discoverMovies");

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const genreFilter = document.getElementById("genreFilter");
const yearFilter = document.getElementById("yearFilter");
const ratingFilter = document.getElementById("ratingFilter");
const languageFilter = document.getElementById("languageFilter");

const resetButton = document.getElementById("resetButton");

const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const pageNumber = document.getElementById("pageNumber");

// POPUP ELEMENTS
const movieModal = document.getElementById("movieModal");
const closeModal = document.getElementById("closeModal");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalRating = document.getElementById("modalRating");
const modalOverview = document.getElementById("modalOverview");
const trailerButton = document.getElementById("trailerButton");
const addToWatchlistButton =
    document.getElementById("addToWatchlistButton");

let currentPage = 1;
let totalPages = 1;
let selectedMovie = null;


// GET WATCHLIST

function getWatchlist() {
    try {
        return JSON.parse(
            localStorage.getItem("streambaseWatchlist")
        ) || [];
    } catch (error) {
        console.error("Watchlist Error:", error);
        return [];
    }
}


// LOAD GENRES

async function loadGenres() {
    const data = await fetchMovies("/genre/movie/list");

    if (!data || !data.genres) return;

    data.genres.forEach(genre => {
        const option = document.createElement("option");
        option.value = genre.id;
        option.textContent = genre.name;
        genreFilter.appendChild(option);
    });
}


// DISPLAY MOVIES

function displayMovies(movies) {
    movieContainer.innerHTML = "";

    if (!movies || movies.length === 0) {
        movieContainer.innerHTML =
            "<p class='loading'>No movies found.</p>";
        return;
    }

    movies.forEach(movie => {
        const poster = movie.poster_path
            ? `${IMAGE_URL}${movie.poster_path}`
            : "https://placehold.co/300x450?text=No+Poster";

        const card = document.createElement("div");
        card.className = "movie-card";
        card.dataset.id = movie.id;

        card.innerHTML = `
            <img src="${poster}" alt="Movie Poster">

            <div class="movie-info">
                <h3>${movie.title || "Untitled Movie"}</h3>

                <p>
                    <span>${movie.release_date || "Release date N/A"}</span>
                    <span class="movie-rating">
                        ★ ${movie.vote_average
                            ? movie.vote_average.toFixed(1)
                            : "N/A"}
                    </span>
                </p>
            </div>
        `;

        movieContainer.appendChild(card);
    });
}


// OPEN MOVIE DETAILS

async function openMovieDetails(movieId) {

    movieModal.classList.add("show");
    document.body.style.overflow = "hidden";

    selectedMovie = null;

    modalTitle.textContent = "Loading...";
    modalOverview.textContent = "Loading movie details...";
    modalDate.textContent = "";
    modalRating.textContent = "";
    modalPoster.src = "";

    trailerButton.style.display = "none";
    addToWatchlistButton.disabled = true;
    addToWatchlistButton.textContent = "Loading...";

    const details = await fetchMovies(`/movie/${movieId}`);

    if (!details) {
        modalTitle.textContent = "Unable to load details";
        modalOverview.textContent = "Please try again.";
        addToWatchlistButton.textContent = "+ Add to Watchlist";
        return;
    }

    selectedMovie = {
        id: details.id,
        title: details.title,
        poster_path: details.poster_path,
        release_date: details.release_date,
        vote_average: details.vote_average,
        overview: details.overview
    };

    modalTitle.textContent = details.title || "Movie Details";

    modalPoster.src = details.poster_path
        ? `${IMAGE_URL}${details.poster_path}`
        : "https://placehold.co/300x450?text=No+Poster";

    modalDate.textContent =
        `Release Date: ${details.release_date || "Not available"}`;

    modalRating.textContent =
        details.vote_average > 0
            ? `Rating: ★ ${details.vote_average.toFixed(1)} / 10`
            : "Rating: Not yet rated";

    modalOverview.textContent =
        details.overview || "No description available.";

    // CHECK WATCHLIST STATUS

    const watchlist = getWatchlist();

    const alreadyAdded = watchlist.some(
        movie => movie.id === selectedMovie.id
    );

    addToWatchlistButton.disabled = false;

    addToWatchlistButton.textContent = alreadyAdded
        ? "✓ Already Added"
        : "+ Add to Watchlist";

    // LOAD TRAILER

    const videoData = await fetchMovies(`/movie/${movieId}/videos`);

    if (videoData && videoData.results) {

        const trailer = videoData.results.find(video =>
            video.site === "YouTube" &&
            video.type === "Trailer" &&
            video.key
        );

        if (trailer) {
            trailerButton.href =
                `https://www.youtube.com/watch?v=${trailer.key}`;

            trailerButton.style.display = "inline-block";
        }
    }
}


// MOVIE CARD CLICK

movieContainer.addEventListener("click", event => {

    const card = event.target.closest(".movie-card");

    if (!card) return;

    openMovieDetails(card.dataset.id);
});


// ADD TO WATCHLIST

addToWatchlistButton.addEventListener("click", () => {

    if (!selectedMovie) return;

    const watchlist = getWatchlist();

    const alreadyAdded = watchlist.some(
        movie => movie.id === selectedMovie.id
    );

    if (alreadyAdded) {
        addToWatchlistButton.textContent = "✓ Already Added";
        return;
    }

    watchlist.push(selectedMovie);

    localStorage.setItem(
        "streambaseWatchlist",
        JSON.stringify(watchlist)
    );

    addToWatchlistButton.textContent = "✓ Added to Watchlist";

    console.log("Movie saved to Watchlist:", selectedMovie.title);
});


// CLOSE POPUP

function closeMovieModal() {
    movieModal.classList.remove("show");
    document.body.style.overflow = "";
}

closeModal.addEventListener("click", closeMovieModal);

movieModal.addEventListener("click", event => {
    if (event.target === movieModal) {
        closeMovieModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeMovieModal();
    }
});


// LOAD MOVIES

async function loadDiscoverMovies() {

    movieContainer.innerHTML =
        '<p class="loading">Loading movies...</p>';

    const query = searchInput.value.trim();

    let endpoint = "";

    if (query) {

        endpoint =
            `/search/movie?query=${encodeURIComponent(query)}&page=${currentPage}`;

    } else {

        endpoint =
            `/discover/movie?sort_by=popularity.desc&page=${currentPage}`;

        if (genreFilter.value) {
            endpoint += `&with_genres=${genreFilter.value}`;
        }

        if (yearFilter.value) {
            endpoint += `&primary_release_year=${yearFilter.value}`;
        }

        if (ratingFilter.value) {
            endpoint += `&vote_average.gte=${ratingFilter.value}`;
        }

        if (languageFilter.value) {
            endpoint += `&with_original_language=${languageFilter.value}`;
        }
    }

    const data = await fetchMovies(endpoint);

    if (!data || !data.results) {
        movieContainer.innerHTML =
            "<p class='loading'>Unable to load movies.</p>";

        totalPages = 1;
        previousButton.disabled = true;
        nextButton.disabled = true;
        return;
    }

    totalPages = Math.min(data.total_pages || 1, 500);

    displayMovies(data.results);

    pageNumber.textContent = `Page ${currentPage}`;

    previousButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage >= totalPages;
}


// SEARCH

searchButton.addEventListener("click", () => {
    currentPage = 1;
    loadDiscoverMovies();
});

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        currentPage = 1;
        loadDiscoverMovies();
    }
});


// FILTER EVENTS

[
    genreFilter,
    yearFilter,
    ratingFilter,
    languageFilter
].forEach(filter => {
    filter.addEventListener("change", () => {
        searchInput.value = "";
        currentPage = 1;
        loadDiscoverMovies();
    });
});


// RESET FILTERS

resetButton.addEventListener("click", () => {

    searchInput.value = "";
    genreFilter.value = "";
    yearFilter.value = "";
    ratingFilter.value = "";
    languageFilter.value = "";

    currentPage = 1;
    loadDiscoverMovies();
});


// PAGINATION

nextButton.addEventListener("click", () => {
    if (currentPage < totalPages) {
        currentPage++;
        loadDiscoverMovies();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
});

previousButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadDiscoverMovies();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
});


// LOAD YEARS

function loadYears() {

    const currentYear = new Date().getFullYear();

    for (let year = currentYear; year >= 1980; year--) {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    }
}


// INITIALIZE

async function initializeDiscoverPage() {
    loadYears();
    await loadGenres();
    await loadDiscoverMovies();
}

initializeDiscoverPage();