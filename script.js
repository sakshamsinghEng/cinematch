
/* =========================================
   CINEMATCH - MOVIE RECOMMENDATION SYSTEM
   Technology: Vanilla JavaScript + OMDb API
========================================= */

// 1. API CONFIGURATION

const API_KEY = "587c8f07";

const BASE_URL = "https://www.omdbapi.com/";

// 2. HTML ELEMENTS

const searchForm = document.getElementById("searchForm");
const movieInput = document.getElementById("movieInput");
const message = document.getElementById("message");

const searchSection = document.getElementById("searchSection");
const searchResults = document.getElementById("searchResults");

const similarSection = document.getElementById("similarSection");
const similarHeading = document.getElementById("similarHeading");
const similarResults = document.getElementById("similarResults");


// 3. COMMON API FUNCTION

async function fetchMovies(params) {

    const url = new URL(BASE_URL);

    url.search = new URLSearchParams({
        apikey: API_KEY.trim(),
        ...params
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network error. Please try again.");
    }

    const data = await response.json();

    if (data.Response === "False") {
        throw new Error(data.Error || "Movie not found.");
    }

    return data;
}


// 4. SEARCH MOVIES BY TITLE

searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const movieName = movieInput.value.trim();

    if (movieName === "") {
        message.textContent = "Please enter a movie name.";
        return;
    }

    if (API_KEY === "YOUR_ACTIVATED_OMDB_API_KEY") {
        message.textContent = "Please add your activated OMDb API key in script.js.";
        return;
    }

    message.textContent = "Searching for movies...";

    searchSection.hidden = true;
    similarSection.hidden = true;

    try {

        const data = await fetchMovies({
            s: movieName,
            type: "movie",
            page: "1"
        });

        displayMovies(data.Search, searchResults, true);

        searchSection.hidden = false;

        message.textContent =
            `Found ${data.Search.length} movies. Select one to continue.`;

    } catch(error) {

        console.error(error);

        message.textContent = error.message;
    }

});


// 5. DISPLAY MOVIE CARDS

function displayMovies(movies, container, showButton) {

    container.innerHTML = "";

    movies.forEach(movie => {

        const card = document.createElement("div");

        card.className = "movie-card";

        // Movie poster

        const img = document.createElement("img");

        img.src = movie.Poster !== "N/A"
            ? movie.Poster
            : "https://placehold.co/500x750/182238/ffffff?text=No+Poster";

        img.alt = movie.Title + " poster";

        img.loading = "lazy";


        // Movie information

        const info = document.createElement("div");

        info.className = "movie-info";


        const title = document.createElement("h3");

        title.textContent = movie.Title;


        const year = document.createElement("p");

        year.textContent = "Release Year: " + movie.Year;


        info.appendChild(title);

        info.appendChild(year);


        // Recommendation button

        if (showButton) {

            const button = document.createElement("button");

            button.textContent = "Find Similar Movies";

            button.addEventListener("click", function() {

                getSimilarMovies(movie);

            });

            info.appendChild(button);
        }


        card.appendChild(img);

        card.appendChild(info);

        container.appendChild(card);

    });

}


// 6. FIND SIMILAR MOVIES

async function getSimilarMovies(selectedMovie) {

    message.textContent = "Finding similar movies...";

    similarSection.hidden = true;

    try {

        // Fetch complete details of selected movie

        const original = await fetchMovies({
            i: selectedMovie.imdbID,
            plot: "full"
        });


        // Extract first genre

        if (!original.Genre || original.Genre === "N/A") {

            message.textContent = "Genre information is unavailable for this movie.";

            return;
        }

        const firstGenre = original.Genre.split(",")[0].trim();


        // Extract release year

        const year = parseInt(original.Year, 10);

        if (!Number.isFinite(year)) {

            message.textContent = "Release year information is unavailable.";

            return;
        }


        // Search movies around the same release year

        const startYear = year - 2;

        const endYear = year + 2;

        let candidateMovies = [];


        for (let currentYear = startYear; currentYear <= endYear; currentYear++) {

            try {

                const data = await fetchMovies({

                    s: firstGenre,

                    type: "movie",

                    y: String(currentYear),

                    page: "1"

                });

                candidateMovies.push(...data.Search);

            } catch(error) {

                // Some years may have no matching results.
                console.log(`No results for ${currentYear}`);

            }

        }


        // Remove selected movie and duplicate results

        const uniqueMovies = [

            ...new Map(

                candidateMovies

                    .filter(movie =>
                        movie.imdbID !== original.imdbID
                    )

                    .map(movie => [
                        movie.imdbID,
                        movie
                    ])

            ).values()

        ];


        // Display recommendations

        if (uniqueMovies.length === 0) {

            message.textContent =
                "No similar movies found. Try another movie.";

            return;
        }


        similarHeading.textContent =
            `Movies Similar to ${original.Title}`;


        displayMovies(
            uniqueMovies,
            similarResults,
            false
        );


        similarSection.hidden = false;


        message.textContent =
            `Recommendations based on ${original.Title}.`;


        // Scroll to recommendations

        similarSection.scrollIntoView({

            behavior: "smooth"

        });


    } catch(error) {

        console.error(error);

        message.textContent = error.message;

    }

}
