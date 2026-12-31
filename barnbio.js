
function setupKidsFilter() {
    const ageFilter = document.getElementById("age-filter");
    const kidsMoviesContainer = document.getElementById("kids-movies");

    if (!ageFilter || !kidsMoviesContainer) {
        console.error("Kunde inte hitta åldersfilter eller barnfilmer-container i DOM:en.");
        return;
    }
    let allMovies = [];
    async function loadMovies() {
        try {
            const response = await fetch("movie.json");

            if (!response.ok) { throw new Error("Kunde inte hämta filmer."); }

            const data = await response.json();
            const movieList = Array.isArray(data) ? data : data.movies;

            // Behåll bara barnfilmer så åldersfiltret inte visar vuxenfilmer
            allMovies = movieList.filter((movie) => movie.isKidsMovie === true);

            renderMovies(ageFilter.value || "all");
        } catch (error) {
            console.error("Kunde inte ladda barnfilmer:", error);
            kidsMoviesContainer.innerHTML = "<p>Kunde inte ladda barnfilmer. Försök igen senare.</p>";
        }
    }

    function getFilteredMovies(selectedAge) {
        if (selectedAge === "all") {
            return allMovies;
        }
        const maxAge = Number(selectedAge);
        // Visar filmer upp till vald ålder. Ändra till === om gruppen vill ha exakt åldersgräns.
        return allMovies.filter((movie) => movie.ageLimit <= maxAge);
    }

    function renderMovies(selectedAge) {
        const filteredMovies = getFilteredMovies(selectedAge);

        kidsMoviesContainer.innerHTML = filteredMovies.length > 0 ? filteredMovies.map((movie) => {
            const ageText = movie.ageLimit === 0
                ? "Barntillåten"
                : `Från ${movie.ageLimit} år`;

            const nextScreening = movie.screenings && movie.screenings.length > 0
                ? `${movie.screenings[0].date} kl. ${movie.screenings[0].time}`
                : "Ingen visning planerad";

            return `
                <article class="kids-movie-card">
                    <h2>${movie.title}</h2>
                    <p>${ageText} ${movie.durationMinutes} min</p>
                    <p>${movie.genre}</p>
                    <p>${nextScreening}</p>
                </article>
             `;
        }).join("")
            : "<p>Inga filmer hittades för den valda åldersgruppen.</p>";
    }

    ageFilter.addEventListener("change", (event) => {
        renderMovies(event.target.value);
    });
    loadMovies();
}
setupKidsFilter();
