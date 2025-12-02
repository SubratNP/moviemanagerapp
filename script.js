const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = []; // Stores full movie list

// Render movies to HTML (creates DOM nodes and attaches listeners)
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';

    if (!moviesToDisplay || moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');
        movieElement.innerHTML = `<p><strong>${escapeHtml(movie.title)}</strong> (${escapeHtml(String(movie.year))}) - ${escapeHtml(movie.genre)}</p>`;

        // Edit button
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => {
            // Use the actual movie values 
            editMoviePrompt(String(movie.id), movie.title, movie.year, movie.genre);
        });

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => {
            // Confirm deletion then call delete
            if (confirm(`Delete "${movie.title}"?`)) {
                deleteMovie(String(movie.id));
            }
        });

        // Append buttons to movie element and DOM
        movieElement.appendChild(editBtn);
        movieElement.appendChild(deleteBtn);
        movieListDiv.appendChild(movieElement);
    });
}

function escapeHtml(str) {
    if (str === undefined || str === null) return '';
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

// Fetch all movies (READ)
function fetchMovies() {
    fetch(API_URL)
        .then(response => {
            if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);
            return response.json();
        })
        .then(movies => {
            console.log('Movies from server:', movies);
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => console.error('Error fetching movies:', error));
}

fetchMovies();


// Search filtering (LIVE SEARCH)
searchInput.addEventListener('input', function () {
    const searchTerm = searchInput.value.toLowerCase();

    const filteredMovies = allMovies.filter(movie => {
        const title = (movie.title || '').toString().toLowerCase();
        const genre = (movie.genre || '').toString().toLowerCase();
        return title.includes(searchTerm) || genre.includes(searchTerm);
    });

    renderMovies(filteredMovies);
});

// Add movie (CREATE)
form.addEventListener('submit', function (event) {
    event.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value.trim(),
        genre: document.getElementById('genre').value.trim(),
        year: parseInt(document.getElementById('year').value, 10)
    };

    // Validate
    if (!newMovie.title || Number.isNaN(newMovie.year)) {
        alert('Please provide a valid title and year.');
        return;
    }

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie),
    })
        .then(response => {
            if (!response.ok) throw new Error(`Failed to add movie: ${response.status}`);
            return response.json(); // Get movie WITH generated ID
        })
        .then(createdMovie => {
            console.log('Created movie:', createdMovie);
            form.reset();
            fetchMovies(); // Refresh list
        })
        .catch(error => console.error('Error adding movie:', error));
});

// Edit movie prompts
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
    const newTitle = prompt('Enter new Title:', currentTitle ?? '');
    if (newTitle === null) return; // user cancelled

    const newYearStr = prompt('Enter new Year:', currentYear ?? '');
    if (newYearStr === null) return; // user cancelled

    const newGenre = prompt('Enter new Genre:', currentGenre ?? '');
    if (newGenre === null) return; // user cancelled

    // Validate inputs
    const parsedYear = parseInt(newYearStr, 10);
    if (!newTitle.trim() || Number.isNaN(parsedYear) || !newGenre.trim()) {
        alert('Invalid input. Title, valid Year and Genre are required.');
        return;
    }

    const updatedMovie = {
        id: id,
        title: newTitle.trim(),
        year: parsedYear,
        genre: newGenre.trim()
    };

    updateMovie(id, updatedMovie);
}

// Update movie (PUT)
function updateMovie(movieId, updatedMovieData) {
    console.log('Updating movie:', movieId, updatedMovieData);
    fetch(`${API_URL}/${encodeURIComponent(movieId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData),
    })
        .then(response => {
            if (!response.ok) throw new Error(`Failed to update movie: ${response.status}`);
            return response.json();
        })
        .then(returned => {
            console.log('Update response:', returned);
            fetchMovies();
        })
        .catch(error => console.error('Error updating movie:', error));
}

// Delete movie (DELETE)
function deleteMovie(movieId) {
    console.log('Deleting movie id:', movieId);
    fetch(`${API_URL}/${encodeURIComponent(movieId)}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) throw new Error(`Failed to delete movie: ${response.status}`);
            fetchMovies();
        })
        .catch(error => console.error('Error deleting movie:', error));
}
