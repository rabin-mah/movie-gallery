import React from "react";

const MovieCard = ({movie}) => {
  return (
    <div className="movie-list">
      <img
        src={movie.Poster}
        alt={movie.Title}
      />
      <div className="content">
        <h3>{movie.Title} ({movie.Year})</h3>
        <p>{movie.Genre}</p>
        <span className="rating">⭐ {movie.imdbRating}</span>
        <a href={`http://localhost:5173/movie/${movie.imdbID}`}>
          View Details
        </a>
      </div>
    </div>
  );
};

export default MovieCard;
