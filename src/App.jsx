import { useEffect, useMemo, useState } from "react";
import "./styles.css";

const API_KEY = "9d2e1bb39f0dfe02fa3b5a6f4a857de5";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

export default function App() {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    fetchMovies();
  }, [currentPage, searchTerm]);

  async function fetchMovies() {
    try {
      setStatusMessage("Loading...");

      let url =
        searchTerm.trim() !== ""
          ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${searchTerm}&page=${currentPage}`
          : `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${currentPage}`;

      const res = await fetch(url);
      const data = await res.json();

      setMovies(data.results || []);
      setTotalPages(data.total_pages || 1);

      if ((data.results || []).length === 0) {
        setStatusMessage("No movies found.");
      } else {
        setStatusMessage("");
      }
    } catch {
      setStatusMessage("Error loading movies.");
    }
  }

  const sortedMovies = useMemo(() => {
    let sorted = [...movies];

    if (sortOption === "dateAsc") {
      sorted.sort((a, b) => new Date(a.release_date) - new Date(b.release_date));
    } else if (sortOption === "dateDesc") {
      sorted.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));
    } else if (sortOption === "ratingAsc") {
      sorted.sort((a, b) => a.vote_average - b.vote_average);
    } else if (sortOption === "ratingDesc") {
      sorted.sort((a, b) => b.vote_average - a.vote_average);
    }

    return sorted;
  }, [movies, sortOption]);

  return (
    <>
      <header className="top-header">
        <h1>Movie Explorer</h1>
      </header>

      <section className="controls-bar">
        <input
          id="searchInput"
          placeholder="Search for a movie..."
          value={searchTerm}
          onChange={(e) => {
            setCurrentPage(1);
            setSearchTerm(e.target.value);
          }}
        />

        <select 
        id="sortSelect"
        onChange={(e) => setSortOption(e.target.value)}>
          <option value="">Sort By</option>
          <option value="dateAsc">Release Date (Asc)</option>
          <option value="dateDesc">Release Date (Desc)</option>
          <option value="ratingAsc">Rating (Asc)</option>
          <option value="ratingDesc">Rating (Desc)</option>
        </select>
      </section>

      <main>
        <section className="movie-grid">
          {sortedMovies.map((movie) => {
            const poster = movie.poster_path
              ? `${IMAGE_BASE_URL}${movie.poster_path}`
              : "https://placehold.co/500x750?text=No+Image";

            return (
              <article key={movie.id} className="movie-card">
                <img src={poster} />
                <h2>{movie.title}</h2>
                <p>Release Date: {movie.release_date || "N/A"}</p>
                <p>
                  Rating:{" "}
                  {movie.vote_average
                    ? movie.vote_average.toFixed(1)
                    : "N/A"}
                </p>
              </article>
            );
          })}
        </section>

        <p className="status-message">{statusMessage}</p>

        <section className="pagination">
          <button
            onClick={() => setCurrentPage((p) => p - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </section>
      </main>
    </>
  );
}