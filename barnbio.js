
// byta ut med fetch och json senare, enbart testdata för att kunna visa filmerna direkt i webbläsaren
const TEST_movies = [
    {
    id: "julen",
    title: "julen är här",
    age: 0,
    ageLabel: "barntillåten",
    time: "Lördag 10:00",
    poster: "images/julen.jpg",
    description: "En mysig julfilm för hela familjen."
    },
    {
        id: "snömannen",
        title: "Snömannen",
        age: 7,
        ageLabel: "Från 7 år",
        time: "Söndag 14:00",
        poster: "images/snomannen.jpg",
        description: "En spännande äventyrsfilm om en pojke och hans vän, snömannen."
    },
    {
        id: "draktränaren",
        title: "Draktränaren",
        age: 11,
        ageLabel: "Från 11 år",
        time: "Lördag 16:00",
        poster: "images/draktranaren.jpg",
        description: "En actionfylld film om en pojke som tränar drakar."
    }
];

const ageFilter = document.getElementById("age-filter");
const kidsMoviesContainer = document.getElementById("kids-movies");

if (!ageFilter || !kidsMoviesContainer) {
    console.error("Kunde inte hitta åldersfilter eller barnfilmer-container i DOM:en.");
}

let allMovies = [];

// Hämta filmer från json-fil när dom är redo
async function loadMovies() {
    try {
        //constresponse = await fetch("movies.json");
        //if (!response.ok) { throw ner Error("Något gick fel vid hämtning av filmer."); }
        //const data = await response.json();
        //allMovies = Array.isArray(data) ? data : data.movies;

        allMovies = TEST_movies; // Använd testdata för att visa filmer direkt i webbläsaren
        renderMovies(ageFilter.value);
    } catch (error) {
        console.error("Kunde inte ladda barnfilmer:", error);
        kidsMoviesContainer.innerHTML = "<p>Kunde inte ladda barnfilmer. Försök igen senare.</p>";
    }
}
//
function getFilteredMovies(selectedAge) {
    if (selectedAge === "all") {
        return allMovies;
    }
    return allMovies.filter((movie) => String(movie.age) === selectedAge);
}

function renderMovies(selectedAge) {
    const filteredMovies = getFilteredMovies(selectedAge);

    kidsMoviesContainer.innerHTML = filteredMovies.length > 0 ? filteredMovies.map((movie) => `
        <article class="kids-movie-card">
            <img src="${movie.poster}" alt="${movie.title}">
            <h2>${movie.title}</h2>
            <p>${movie.ageLabel}</p>
            <p>${movie.time}</p>
            <p>${movie.description}</p>
        </article>
    `).join("") : "<p>Inga filmer hittades för den valda åldersgruppen.</p>";
}

ageFilter.addEventListener("change", (event) => {
    renderMovies(event.target.value);
});
loadMovies();
