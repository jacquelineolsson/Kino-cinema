const dayButtons = document.querySelectorAll(".day-options button");
const dateLabel = document.querySelector("#selected-date");
let movieData = null;
const picker = document.querySelector("#calendar-date");
let chosenDate = "";
let dayOffset = 0;

function updateProgram() {
  // Start with Kiruna's date. Count calendar days so clock changes don't affect tomorrow.
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });
  const date = new Date(today + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 1);
  const tomorrow = date.toISOString().slice(0, 10);

  const selectedDate = chosenDate || (dayOffset === 1 ? tomorrow : today);
  picker.value = selectedDate;
  const displayDate = new Date(selectedDate + "T00:00:00Z");
  dateLabel.dateTime = selectedDate;
  dateLabel.textContent = displayDate.toLocaleDateString("sv-SE", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  for (const button of dayButtons) {
    button.setAttribute("aria-pressed", selectedDate === (button.dataset.offset === "0" ? today : tomorrow));
  }

  if (movieData) {
    displayScreenings(getScreenings(movieData, selectedDate));
  }
}

for (const button of dayButtons) {
  button.addEventListener("click", () => {
    chosenDate = "";
    dayOffset = Number(button.dataset.offset);
    updateProgram();
  });
}

// Open the calendar when the visitor clicks the label text.
document.querySelector(".calendar-picker span").addEventListener("click", (event) => {
  if (picker.showPicker) {
    event.preventDefault();
    picker.showPicker();
  }
});

picker.addEventListener("change", () => {
  dayOffset = 0;
  chosenDate = picker.value;
  updateProgram();
});

function getScreenings(movies, date) {
  const screenings = [];

  // Check each screening so we keep every showing of the same film.
  for (const movie of movies) {
    if (!Array.isArray(movie.screenings)) continue;

    for (const screening of movie.screenings) {
      if (screening.date === date && screening.time) {
        screenings.push({ movie, screening });
      }
    }
  }

  // The shared data uses 24-hour times with leading zeros.
  return screenings.sort((a, b) => a.screening.time.localeCompare(b.screening.time));
}

function movieInfo(movie) {
  const info = [];
  if (movie.genre) info.push(movie.genre);
  if (movie.durationMinutes) info.push(movie.durationMinutes + " min");
  return info.join("   ·   ");
}

function screeningInfo(screening) {
  const info = [];
  if (screening.auditorium) info.push(screening.auditorium);
  const subtitles = screening.subtitleLanguage;
  if (subtitles === "Swedish") info.push("Svensk text");
  else if (subtitles === "English") info.push("Engelsk text");
  else if (subtitles === null) info.push("Utan text");
  else if (subtitles) info.push("Text på " + subtitles);
  return info.join("   /   ");
}

const draftPosters = {
  1: "assets/kalendarium/norrsken.jpg",
  2: "assets/kalendarium/sista-taget.jpg",
  3: "assets/kalendarium/snoraven.jpg"
};

function displayScreenings(screenings) {
  const list = document.querySelector("#screenings");
  const template = document.querySelector("#screening-template");
  const count = screenings.length;

  document.querySelector("#screening-count").textContent =
    count + (count === 1 ? " visning" : " visningar");

  list.replaceChildren();
  for (const { movie, screening } of screenings) {
    const row = template.content.firstElementChild.cloneNode(true);
    const time = row.querySelector("time");
    time.dateTime = screening.time;
    time.textContent = screening.time.replace(":", ".");
    const heading = row.querySelector("h3");
    heading.textContent = movie.title;
    heading.setAttribute("aria-label", movie.title + " – klockan " + screening.time);
    row.querySelector(".showing-description").textContent = movieInfo(movie);
    if (movie.ageLimit != null) {
      row.querySelector(".showing-age").textContent =
        movie.ageLimit === 0 ? "Barntillåten" : "Från " + movie.ageLimit + " år";
    }
    row.querySelector(".showing-language").textContent = screeningInfo(screening);

    // Prefer the shared poster. The three draft films have local artwork by ID.
    const posterPath = movie.poster || draftPosters[movie.id];
    if (posterPath) {
      const poster = document.createElement("img");
      poster.alt = "";
      poster.addEventListener("error", () => poster.remove());
      poster.src = posterPath;
      row.querySelector(".showing-poster").append(poster);
    }

    list.append(row);
  }
}

// A movie may have no screenings yet. Check any supplied showtimes before using them.
function isValidMovie(movie) {
  if (typeof movie?.title !== "string" || !movie.title.trim()) return false;
  if (movie.screenings == null) return true;
  if (!Array.isArray(movie.screenings)) return false;

  return movie.screenings.every(show =>
    typeof show?.date === "string" && show.date.trim() &&
    typeof show.time === "string" && show.time.trim()
  );
}

async function loadMovies() {
  try {
    const response = await fetch("./movie.json");
    if (!response.ok) throw new Error("HTTP " + response.status);

    const movies = await response.json();
    if (!Array.isArray(movies) || !movies.every(isValidMovie)) {
      throw new Error("Invalid movie data");
    }

    movieData = movies;
    updateProgram();
  } catch (error) {
    document.querySelector("#load-error").textContent =
      "Det gick inte att hämta visningarna. Försök igen senare.";
    console.error(error);
  }
}

updateProgram();
loadMovies();

// The menu stays visible on small screens if JavaScript is unavailable.
function setupCalendarMenu() {
  const header = document.querySelector(".site-header");
  const button = header.querySelector(".calendar-menu");
  const compact = matchMedia("(max-width: 72rem)");

  function closeMenu() {
    button.setAttribute("aria-expanded", "false");
  }

  button.hidden = false;
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
  });

  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      closeMenu();
      button.focus();
    }
  });

  function closeIfOutside(event) {
    if (!header.contains(event.target)) closeMenu();
  }

  document.addEventListener("click", closeIfOutside);
  document.addEventListener("focusin", closeIfOutside);
  compact.addEventListener("change", closeMenu);
}

setupCalendarMenu();
