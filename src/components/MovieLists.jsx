import MovieCard from "./MovieCard";

const MovieLists = ({ movies }) => {
  console.log({movies});
  
  if (!movies) {
    return <div> <p>No movies found.</p></div>;
  }
  return (
    <div className="movie-lists-block">
      <div className="container">
        <div className="movie-lists">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MovieLists;
