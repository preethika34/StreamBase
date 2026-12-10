import { fetchMovies } from "./api.js";
import { IMAGE_URL } from "./config.js";

const trendingContainer = document.getElementById("trendingMovies");
const topRatedContainer = document.getElementById("topRatedMovies");

// LANGUAGE SECTIONS
const languageSections = {
    ta: "tamilMovies",
    en: "englishMovies",
    hi: "hindiMovies",
    te: "teluguMovies",
    ml: "malayalamMovies",
    kn: "kannadaMovies",
    ko: "koreanMovies",
    ja: "japaneseMovies"
};

// POPUP ELEMENTS
const movieModal = document.getElementById("movieModal");
const closeModal = document.getElementById("closeModal");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalRating = document.getElementById("modalRating");
const modalOverview = document.getElementById("modalOverview");
const trailerButton = document.getElementById("trailerButton");


// DISPLAY MOVIES
function displayMovies(movies, container) {

    if (!container) return;

    container.innerHTML = "";

    if (!movies || movies.length === 0) {
        container.innerHTML = "<p>No movies available.</p>";
        return;
    }

    movies.forEach(movie => {

        const poster = movie.poster_path
            ? `${IMAGE_URL}${movie.poster_path}`
            : "https://placehold.co/300x450?text=No+Poster";

        const card = document.createElement("div");
        card.className = "movie-card";
        card.dataset.id = movie.id;

        const image = document.createElement("img");
        image.src = poster;
        image.alt = movie.title || "Movie Poster";

        const info = document.createElement("div");
        info.className = "movie-info";

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const date = document.createElement("p");
        date.textContent = movie.release_date || "Release date N/A";

        const rating = document.createElement("p");
        rating.className = "movie-rating";
        rating.textContent = `★ ${
            movie.vote_average > 0
                ? movie.vote_average.toFixed(1)
                : "Not rated"
        }`;

        info.append(title, date, rating);
        card.append(image, info);

        container.appendChild(card);
    });
}


// LOAD TRENDING MOVIES
async function loadTrendingMovies() {

    const data = await fetchMovies("/trending/movie/week");

    if (data) {
        displayMovies(data.results, trendingContainer);
    }
}


// LOAD TOP RATED MOVIES
async function loadTopRatedMovies() {

    const data = await fetchMovies("/movie/top_rated");

    if (data) {
        displayMovies(data.results, topRatedContainer);
    }
}


// LOAD LANGUAGE-WISE MOVIES
async function loadLanguageMovies(language, containerId) {

    const container = document.getElementById(containerId);

    if (!container) return;

    const data = await fetchMovies(
        `/discover/movie?with_original_language=${language}&sort_by=popularity.desc`
    );

    if (data) {
        displayMovies(data.results, container);
    }
}


// LOAD ALL LANGUAGE SECTIONS
async function loadAllLanguages() {

    for (const [language, containerId] of Object.entries(languageSections)) {
        await loadLanguageMovies(language, containerId);
    }
}


// OPEN MOVIE DETAILS
async function openMovieDetails(movieId) {

    const details = await fetchMovies(`/movie/${movieId}`);

    if (!details) {
        alert("Unable to load movie details.");
        return;
    }

    modalPoster.src = details.poster_path
        ? `${IMAGE_URL}${details.poster_path}`
        : "https://placehold.co/300x450?text=No+Poster";

    modalTitle.textContent = details.title;
    modalDate.textContent = `Release Date: ${details.release_date || "N/A"}`;

    modalRating.textContent = `★ Rating: ${
        details.vote_average > 0
            ? details.vote_average.toFixed(1)
            : "Not rated"
    }`;

    modalOverview.textContent =
        details.overview || "No description available.";

    // LOAD TRAILER
    const videoData = await fetchMovies(`/movie/${movieId}/videos`);

    const trailer = videoData?.results?.find(video =>
        video.site === "YouTube" &&
        video.type === "Trailer"
    );

    if (trailer) {
        trailerButton.href =
            `https://www.youtube.com/watch?v=${trailer.key}`;

        trailerButton.style.display = "inline-block";
    } else {
        trailerButton.style.display = "none";
    }

    movieModal.classList.add("show");
}


// CLICK MOVIE POSTER
document.addEventListener("click", event => {

    const card = event.target.closest(".movie-card");

    if (!card || !card.dataset.id) return;

    // Only handle cards inside the Home Page movie sections
    if (!card.closest(".movie-section")) return;

    openMovieDetails(card.dataset.id);
});


// CLOSE POPUP
closeModal.addEventListener("click", () => {
    movieModal.classList.remove("show");
});

movieModal.addEventListener("click", event => {

    if (event.target === movieModal) {
        movieModal.classList.remove("show");
    }
});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        movieModal.classList.remove("show");
    }
});


// LANGUAGE BUTTONS
const languageButtons = document.querySelectorAll(
    ".language-list button"
);

languageButtons.forEach(button => {

    button.addEventListener("click", () => {

        languageButtons.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        const language = button.dataset.language;

        if (language === "all") {
            document.getElementById("trendingSection")
                .scrollIntoView({ behavior: "smooth" });

            return;
        }

        const sectionIds = {
            ta: "tamilSection",
            en: "englishSection",
            hi: "hindiSection",
            te: "teluguSection",
            ml: "malayalamSection",
            kn: "kannadaSection",
            ko: "koreanSection",
            ja: "japaneseSection"
        };

        const section = document.getElementById(sectionIds[language]);

        if (section) {
            section.scrollIntoView({ behavior: "smooth" });
        }
    });
});


// START HOME PAGE
loadTrendingMovies();
loadTopRatedMovies();
loadAllLanguages();

console.log("StreamBase Home Page Loaded!");