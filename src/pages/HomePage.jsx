import { useEffect, useState } from 'react';
import MovieLists from '../components/MovieLists';

const HomePage = () => {
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [query, setQuery] = useState("Avengers");
  const [searchInput, setSearchInput] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [availableGenres, setAvailableGenres] = useState([]);

  const getMovieDetails = async (imdbID) => {
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?i=${imdbID}&apikey=${import.meta.env.VITE_API_KEY}`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching movie details:", error);
      return null;
    }
  };

  const getMovies = async (searchQuery, pageNum = 1) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?s=${searchQuery}&page=${pageNum}&apikey=${import.meta.env.VITE_API_KEY}`
      );
      const data = await response.json();      
      
      if (data.Response === "True") {
        const moviesWithDetails = await Promise.all(
          data.Search.map(async (movie) => {
            const details = await getMovieDetails(movie.imdbID);
            return {
              ...movie,
              imdbRating: details?.imdbRating || 'N/A',
              Ratings: details?.Ratings || [],
              Genre: details?.Genre || 'N/A'
            };
          })
        );
        
        if (pageNum === 1) {
          setAllMovies(moviesWithDetails);
          setMovies(moviesWithDetails);
          setIsInitialLoad(false);
          extractGenres(moviesWithDetails);
        } else {
          const updatedMovies = [...allMovies, ...moviesWithDetails];
          setAllMovies(updatedMovies);
          setMovies(updatedMovies);
          extractGenres(updatedMovies);
        }
        setTotalResults(parseInt(data.totalResults));
        setPage(pageNum);
      } else {
        console.error(data.Error);
        setMovies([]);
        setAllMovies([]);
        setError(data.Error || "No movies found");
      }
    } catch (error) {
      console.error("Error fetching movies:", error);
      setError("Failed to fetch movies. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const extractGenres = (moviesList) => {
    const genresSet = new Set();
    moviesList.forEach(movie => {
      if (movie.Genre && movie.Genre !== 'N/A') {
        const genres = movie.Genre.split(', ');
        genres.forEach(genre => genresSet.add(genre.trim()));
      }
    });
    setAvailableGenres(Array.from(genresSet).sort());
  };

  // Filter movies by selected genre
  useEffect(() => {
    if (selectedGenre === "All") {
      setMovies(allMovies);
    } else {
      const filtered = allMovies.filter(movie => 
        movie.Genre && movie.Genre.includes(selectedGenre)
      );
      setMovies(filtered);
    }
  }, [selectedGenre, allMovies]);

  useEffect(() => {
    getMovies(query);
  }, [])

  const handleSearch = () => {
    if (searchInput.trim()) {
      setQuery(searchInput);
      setPage(1);
      setIsInitialLoad(true);
      setSelectedGenre("All"); // Reset to All on new search
      getMovies(searchInput, 1);
    }
  };

  const loadMore = () => {
    getMovies(query, page + 1);
  };

  return (
    <div id="wrapper">
      <h1 className='text-center'>🎥 OMDb Movie Gallery</h1>
      <div className="search-bar">
        <input 
          type="text" 
          id="searchInput" 
          placeholder="Search for a movie..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
		  autoComplete="off"
        />
        <button id="searchBtn" onClick={handleSearch}>Search</button>
      </div>

      {/* Genre Filter with Select Dropdown */}
      {!loading && allMovies.length > 0 && (
        <div className="genre-filter">
          <label htmlFor="genre-select">Filter by Genre:</label>
          <select 
            id="genre-select"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="genre-select"
          >
            <option value="All">All Genres</option>
            {availableGenres.map(genre => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>
        </div>
      )}

      {loading && isInitialLoad ? (
        <div className="loading-container text-center">
          <div className="spinner"></div>
          <p>Loading movies...</p>
        </div>
      ) : error ? (
        <div className="error-message">
          <p>❌ {error}</p>
          <p>Try searching for another movie.</p>
        </div>
      ) : (
        <>
          {movies.length === 0 && allMovies.length > 0 ? (
            <div className="error-message">
              <p>No movies found for genre: {selectedGenre}</p>
            </div>
          ) : (
            <MovieLists movies={movies} />
          )}
          {!loading && allMovies.length > 0 && allMovies.length < totalResults && selectedGenre === "All" && (
            <div className="loading-container text-center">
              <button onClick={loadMore} className="load-more-btn">
                Load More ({allMovies.length} of {totalResults})
              </button>
            </div>
          )}
          {loading && !isInitialLoad && (
            <div className="loading-container text-center">
              <div className="loading-more">
                <div className="spinner-small"></div>
                <p>Loading more...</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default HomePage