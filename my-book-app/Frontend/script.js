

let booksData = [];// Stores books returned from Open Library 
let myLibraryBooks = [];// Stores books saved by the logged-in user (from MongoDB)


// SEARCH / LIBRARY PAGE

//  SAFE ELEMENT HELPER 
// It helps to safely get DOM elements by ID
// also prevents errors if an element does not exist on a specific page
function el(id) {
    return document.getElementById(id);
}

// TRENDING BOOKS 
// Loads default popular fiction books using Open Library search API
async function loadTrendingBooks() {
    if (!el("results")) return;

// Fetch popular fiction books from Open Library
    const res = await fetch(
        `https://openlibrary.org/search.json?q=subject:fiction&limit=20&sort=rating&language=eng`
    );
    const data = await res.json();

    // Open Library returns book data inside a 'docs' array
    booksData = data.docs || [];

    // Populate filters and display results
    populateFilters(booksData);
    displayResults(booksData, "results");
}


// SEARCH FUNCTIONALITY 

// Searches Open Library based on user input
function searchBooks() {
    if (!el("searchInput")) return;

    const query = el("searchInput").value.trim();
    if (!query) return alert("Enter a search term");

    // Show search results and hide library section
    el("results").style.display = "grid";
    if (el("myLibrarySection")) el("myLibrarySection").style.display = "none";

    // Fetch search results
    fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`)
        .then(res => res.json())
        .then(data => {
            booksData = data.docs || [];
            populateFilters(booksData);
            displayResults(booksData, "results");
        });
}

// LIBRARY (BACK-END INTEGRATION) 

// Fetches the logged-in user's saved books from MongoDB
async function loadMyLibrary() {
    if (!el("myLibrary")) return;

    const res = await fetch("/api/library");

    // If user is not authenticated, prevent access
    if (!res.ok) {
        alert("Please login to view your library");
        return;
    }

    const library = await res.json();

    if (!library.length) {
        el("myLibrary").innerHTML = "<p>Your library is empty.</p>";
        return;
    }

    // Store library books for sorting and filtering
    myLibraryBooks = library;

    populateFilters(myLibraryBooks);
    displayResults(myLibraryBooks, "myLibrary");
}

//  ADD / REMOVE BOOK FROM LIBRARY 

// Toggles saving a book to the user's personal library page
async function toggleLibrary(bookKey, btn) {

    // Check authentication status before saving
    const authRes = await fetch("/auth/me"); // sign up page 
    const authData = await authRes.json();

    if (!authData.loggedIn) {
        alert("Please login to save books");
        window.location.href = "auth.html";
        return;
    }

    // Find selected book from current search results
    const book = booksData.find(b => b.key === bookKey);
    if (!book) return alert("Book data not found");

    // Prepare book data for database storage
    const bookData = {
        bookId: book.key,
        title: book.title,
        authors: book.author_name || [],
        thumbnail: book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : 'images/book-placeholder.png',
        previewLink: `https://openlibrary.org${book.key}`,
        rating: book.ratings_average || 0
    };

    // Send book to backend API
    const res = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookData)
    });

    if (!res.ok) {
        alert("Failed to save book - please try again");
        return;
    }

    // Update UI heart icon state
    btn.classList.toggle("saved");
    btn.innerHTML = btn.classList.contains("saved") ? "❤︎" : "♡";
}

// DISPLAY BOOK CARDS 

// Dynamically creates book cards for search results and library
function displayResults(books, target) {
    const container = el(target);
    if (!container) return;

    container.innerHTML = "";

    books.forEach(book => {
        const title = book.title || "Unknown Title";
        const authors = (book.author_name || []).join(", ") || "Unknown";
        const coverUrl = book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : 'images/book-placeholder.png';
        const previewLink = `https://openlibrary.org${book.key}`;
        const bookId = book.key;

// title, authors name, read and heart buttons
        const card = document.createElement("div");
        card.className = "book-card";
        card.innerHTML = `
            <img src="${coverUrl}" alt="${title} cover">
            <div class="book-overlay">
                <h3>${title}</h3>
                <p>${authors}</p>
                <div class="card-buttons">
                    <button class="preview-btn" onclick="openPreview('${previewLink}')">Read</button>
                    <button class="heart-btn" onclick="toggleLibrary('${bookId}', this)">♡</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

//  SORT LIBRARY

// Sorts saved books by title, author, or date
function sortLibrary(criteria) {
    if (!myLibraryBooks.length) return;

    myLibraryBooks.sort((a, b) => {
        switch (criteria) {
            case 'title':
                return (a.title || '').localeCompare(b.title || '');
            case 'author':
                return (a.author_name || []).join(' ')
                    .localeCompare((b.author_name || []).join(' '));
            case 'date':
                return (a._id || '').localeCompare(b._id || '');
            default:
                return 0;
        }
    });

    displayResults(myLibraryBooks, "myLibrary");
}

//  PREVIEW ACCESS CONTROL 

// Prevents unauthenticated users from opening book previews
async function openPreview(link) {
    const authRes = await fetch("/auth/me");
    const authData = await authRes.json();

    if (!authData.loggedIn) {
        alert("Please log in to read books");
        window.location.href = "auth.html";
        return;
    }

    window.open(link, "_blank");
}

// FILTER DROPDOWNS 

// Populates author filter dynamically based on loaded books
function populateFilters(books) {
    if (!el("authorFilter")) return;

    const authors = new Set();
    books.forEach(b => (b.author_name || []).forEach(a => authors.add(a)));

    el("authorFilter").innerHTML = `<option value="">All Authors</option>`;
    authors.forEach(a => {
        el("authorFilter").innerHTML += `<option value="${a}">${a}</option>`;
    });
}

// APPLY FILTERS .

// Filters search results by selected author and rating
function applyFilters() {
    const authorFilter = el("authorFilter").value;
    const ratingFilter = parseFloat(el("ratingFilter").value) || 0;

    const filteredBooks = booksData.filter(book => {
        const matchesAuthor =
            !authorFilter || (book.author_name || []).includes(authorFilter);
        const matchesRating =
            !ratingFilter || (book.ratings_average >= ratingFilter);
        return matchesAuthor && matchesRating;
    });

    displayResults(filteredBooks, "results");
}


// NAVIGATION HELPERS 
function showHome() {
    el("results").style.display = "grid";
    if (el("myLibrarySection")) el("myLibrarySection").style.display = "none";
    loadTrendingBooks();
}

function showLibrary() {
    el("results").style.display = "none";
    el("myLibrarySection").style.display = "block";
    loadMyLibrary();
}

// THEME TOGGLE 

// Allows switching between dark and light themes with persistence
function toggleTheme() {
    document.body.classList.toggle("light-theme");
    const btn = el("themeToggle");
    btn.textContent = document.body.classList.contains("light-theme") ? "☀️" : "🌙";

    localStorage.setItem(
        "theme",
        document.body.classList.contains("light-theme") ? "light" : "dark"
    );
}



// MAIN PAGE 
// REVIEWS SLIDER SECTION

// Implements autoplay slider with pagination dots
document.addEventListener("DOMContentLoaded", () => {
    const track = document.getElementById("reviewsTrack");
    const dots = document.querySelectorAll(".dot");

    let currentIndex = 0;

    function updateSlide(index) {
        track.style.transform = `translateX(-${index * 100}%)`;
        dots.forEach(dot => dot.classList.remove("active"));
        dots[index].classList.add("active");
        currentIndex = index;
    }

    setInterval(() => {
        updateSlide((currentIndex + 1) % dots.length);
    }, 4000);
});


//  INITIAL LOAD 
// Loads saved theme and trending books on page load
window.onload = () => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
        el("themeToggle").textContent = "☀️";
    }

    if (el("results")) loadTrendingBooks();
};
