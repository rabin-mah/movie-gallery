import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getMovieDetail = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://www.omdbapi.com/?i=${id}&plot=full&apikey=${import.meta.env.VITE_API_KEY}`
        );
        const data = await response.json();
        if (data.Response === "True") {
          setMovie(data);
        }
      } catch (error) {
        console.error("Error fetching movie details:", error);
      } finally {
        setLoading(false);
      }
    };

    getMovieDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading movie details...</p>
      </div>
    );
  }

  if (!movie) {
    return <div>Movie not found</div>;
  }

  return (
    <div className="movie-detail">
      <button onClick={() => navigate(-1)} className="back-button">← Back</button>
      
      <div className="detail-content">
        <img src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Image'} alt={movie.Title} />
        
        <div className="detail-info">
          <h1>{movie.Title}</h1>
          <p><strong>Year:</strong> {movie.Year}</p>
          <p><strong>Genre:</strong> {movie.Genre}</p>
          <p><strong>Director:</strong> {movie.Director}</p>
          <p><strong>Actors:</strong> {movie.Actors}</p>
          <p><strong>Plot:</strong> {movie.Plot}</p>
          <p><strong>Runtime:</strong> {movie.Runtime}</p>
          <p><strong>Language:</strong> {movie.Language}</p>
          <p><strong>Country:</strong> {movie.Country}</p>
          
          <div className="ratings">
            <h3>⭐ {movie.imdbRating}/10</h3>
            {movie.Ratings && movie.Ratings.map((rating, index) => (
              <p key={index}><strong>{rating.Source}:</strong> {rating.Value}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MovieDetail