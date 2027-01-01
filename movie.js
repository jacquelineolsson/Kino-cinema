const movieList = document.getElementById("movie-list");
const upcomingList = document.getElementById("upcoming-list");

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";
  card.innerHTML = `
  <img src="${movie.poster}" alt="Poster for ${movie.title}">
  <h3>${movie.title}</h3>
  <p>${movie.genre}</p>
  <p>${movie.durationMinutes} min</p>
`;

/* test ville se om det gick att klicka på ett kort och komma till film detaljer */
  card.addEventListener("click", () => {
    window.location.href = `movie-details.html?id=${movie.id}`;
  });
  return card;
}


fetch("movie.json")
  .then(response => response.json())
  .then(movies => {
    const currentMovies = movies.filter(movie => !movie.isUpcoming);
    const upcomingMovies = movies.filter(movie => movie.isUpcoming);

    currentMovies.forEach(movie => movieList.append(createMovieCard(movie)));
    upcomingMovies.forEach(movie => upcomingList.append(createMovieCard(movie)));
  });