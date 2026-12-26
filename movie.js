const movieList = document.getElementById("movie-list");

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";
  card.innerHTML = `
  <img src="${movie.poster}" alt="Poster for ${movie.title}">
  <h2>${movie.title}</h2>
  <p>${movie.genre}</p>
  <p>${movie.durationMinutes} min</p>
`;
  return card;
}

fetch("movie.json")
  .then(response => response.json())
  .then(movies => {
    movies.forEach(movie => {
      movieList.append(createMovieCard(movie));
    });
  });