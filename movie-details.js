
const params = new URLSearchParams(window.location.search);
const movieId = Number(params.get("id"));

async function getMovie() {
    const response = await fetch("movie.json");
    const movies = await response.json();
    const movie = movies.find(m => m.id === movieId);

    if (!movie) {
        document.querySelector("main").textContent = "Filmen hittades inte";
        return;
    }

    document.getElementById("movie-title").textContent = movie.title;
    document.getElementById("movie-year").textContent = movie.year;
    document.getElementById("movie-genre").textContent = movie.genre;
    document.getElementById("movie-duration").textContent = movie.durationMinutes + " minuter";
    document.getElementById("movie-age").textContent = movie.ageLimit + " års åldersgräns";
    document.getElementById("movie-description").textContent = movie.description;
    document.getElementById("movie-director").textContent = movie.director;
    document.getElementById("movie-writer").textContent = movie.writer;
    document.getElementById("movie-actors").textContent =movie.actors.join(", ");

    document.getElementById("movie-rating").textContent = movie.rating.toString().replace(".", ",") + " / 5";
    document.getElementById("movie-review-count").textContent = movie.reviewCount + " recensioner";
    const fullStars = Math.round(movie.rating);
    document.getElementById("movie-stars").textContent = "★".repeat(fullStars) + "☆".repeat(5 - fullStars);

    document.getElementById("movie-poster").innerHTML =
        `<img src="${movie.poster}" alt="${movie.title}">`;

const screeningsList = document.getElementById("screenings-list");
screeningsList.innerHTML = "";


const groupedScreenings = {};

movie.screenings.forEach(screening => {
    if (!groupedScreenings[screening.date]) {
        groupedScreenings[screening.date] = [];
    }

    groupedScreenings[screening.date].push(screening);
});


Object.keys(groupedScreenings).sort().forEach(date => {

    const dayBox = document.createElement("div");
    dayBox.className = "screening-day";

    const dateHeading = document.createElement("h3");

    dateHeading.textContent = new Date(date + "T12:00:00")
        .toLocaleDateString("sv-SE", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    dayBox.appendChild(dateHeading);

    const timesContainer = document.createElement("div");
    timesContainer.className = "screening-times";

    groupedScreenings[date].forEach(screening => {

        const screeningBox = document.createElement("div");
        screeningBox.className = "screening-box";

        const time = document.createElement("h4");
        time.textContent = screening.time;

        const language = document.createElement("p");
        language.textContent = screening.audioLanguage;

        const availableSeats = document.createElement("p");
        availableSeats.textContent = "Platser finns tillgängliga";
        availableSeats.className = "available-seats";


        const bookButton = document.createElement("button");
        bookButton.textContent = "Boka biljett";
        bookButton.className = "booking-button";

        screeningBox.appendChild(time);
        screeningBox.appendChild(language);
        screeningBox.appendChild(availableSeats);
        screeningBox.appendChild(bookButton);

        timesContainer.appendChild(screeningBox);
    });

    dayBox.appendChild(timesContainer);
    screeningsList.appendChild(dayBox);
});
}

getMovie();
