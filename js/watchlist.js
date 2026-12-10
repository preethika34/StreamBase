import { IMAGE_URL } from "./config.js";

const watchlistContainer =
    document.getElementById("watchlistMovies");

const watchlistCount =
    document.getElementById("watchlistCount");


// GET SAVED MOVIES

function getWatchlist() {

    return JSON.parse(
        localStorage.getItem("streambaseWatchlist")
    ) || [];

}


// DISPLAY WATCHLIST

function displayWatchlist() {

    const watchlist = getWatchlist();

    watchlistContainer.innerHTML = "";

    watchlistCount.textContent =
        `${watchlist.length} Movies`;

    if (watchlist.length === 0) {

        watchlistContainer.innerHTML = `
            <div class="empty-watchlist">
                <h2>❤️ Your Watchlist is Empty</h2>
                <p>Discover movies and add your favourites here!</p>
                <a href="discover.html">Explore Movies</a>
            </div>
        `;

        return;
    }


    watchlist.forEach(movie => {

        const poster = movie.poster_path
            ? `${IMAGE_URL}${movie.poster_path}`
            : "https://placehold.co/300x450?text=No+Poster";

        const card = document.createElement("div");

        card.className = "movie-card";

        card.innerHTML = `

            <img
                src="${poster}"
                alt="Movie Poster"
            >

            <div class="movie-info">

                <h3>${movie.title}</h3>

                <p>
                    ${movie.release_date || "Release date N/A"}
                </p>

                <p class="movie-rating">
                    ★ ${movie.vote_average > 0
                        ? movie.vote_average.toFixed(1)
                        : "Not rated"}
                </p>

                <button class="remove-watchlist"
                    data-id="${movie.id}">
                    ✕ Remove
                </button>

            </div>

        `;

        watchlistContainer.appendChild(card);

    });

}


// REMOVE MOVIE

watchlistContainer.addEventListener("click", event => {

    const removeButton =
        event.target.closest(".remove-watchlist");

    if (!removeButton) return;

    const movieId = Number(removeButton.dataset.id);

    let watchlist = getWatchlist();

    watchlist = watchlist.filter(
        movie => movie.id !== movieId
    );

    localStorage.setItem(
        "streambaseWatchlist",
        JSON.stringify(watchlist)
    );

    displayWatchlist();

});


// INITIALIZE

displayWatchlist();