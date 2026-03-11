#  Content Recommendation System using word embedding
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)](https://streamlit.io/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-D71F00?style=flat-square&logo=sqlalchemy&logoColor=white)](https://www.sqlalchemy.org/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)

A content-based video recommendation system that uses **custom NLP algorithms** (Word2Vec embeddings + cosine similarity) to suggest relevant videos based on natural language queries. Features a modern dark-themed web UI and RESTful API.

---

## 📸 Screenshots

### Home Screen
![Home Screen](screenshots/home%20screen.png)

### Search Results
![Search Results](screenshots/search.png)

### Playing Video
![Playing Video](screenshots/playing%20video.png)

### Add New Video
![Add Video](screenshots/Add%20Video.png)

---

##  Project Architecture

```
Content Recommendation System/
├── algor/                    # 🧠 Core Recommendation Algorithms (Developer)
│   ├── tokenization.py       # Text tokenization & vocabulary building
│   ├── word2vecmodel.py      # Word2Vec neural network (PyTorch)
│   ├── vocabtotensor.py      # Vocabulary → tensor encoding
│   ├── sentence_vector.py    # Sentence-level vector computation
│   ├── cosine.py             # Cosine similarity ranking
│   └── main_engine.py        # Orchestrates the full pipeline
├── API/                      # 🔌 FastAPI Backend (Developer)
│   ├── app.py                # API endpoints
│   ├── alchemy.py            # SQLAlchemy ORM & database models
│   └── cors_wrapper.py       # CORS middleware (AI-built)
├── streamlit/                # 📊 Original Streamlit Frontend (Developer)
│   └── front1.py             # Basic Streamlit UI for testing
├── frontend/                 # 🎨 Web Frontend (AI-built)
│   ├── index.html            # Main HTML layout
│   ├── src/style.css         # Dark theme CSS
│   ├── src/main.js           # API integration & interactivity
│   └── public/images/        # Thumbnail assets
├── main.py                   # Original uvicorn entry point (Developer)
├── main_with_cors.py         # CORS-enabled entry point (AI-built)
├── database.db               # SQLite database
├── pyproject.toml            # Python dependencies
└── README.md                 # This file
```

---

##  Algorithm Documentation (Developer-Built)

The recommendation engine is a **content-based filtering system** built from scratch using PyTorch. It computes semantic similarity between a user's search query and all video titles in the database.

### Pipeline Overview

```
User Query → Tokenize → Encode → Word2Vec Embedding → Sentence Vector
                                                           ↓
Database Titles → Tokenize → Encode → Word2Vec Embedding → Sentence Vectors
                                                           ↓
                                              Cosine Similarity → Top 3 Results
```

### 1. Tokenization (`algor/tokenization.py`)

**Purpose:** Converts raw text into tokens and builds the vocabulary index.

- **`tokenize(sentence)`** — Lowercases the input and splits by whitespace, returning a list of word tokens.
- **`vocab_builder(titles)`** — Iterates over all video titles, tokenizes each one, and assigns a unique integer index to every new word. Returns a `dict[str, int]` mapping words to indices.

**Example:**
```python
titles = ["Morning Yoga Class", "Evening Yoga Routine"]
vocab = vocab_builder(titles)
# → {"morning": 0, "yoga": 1, "class": 2, "evening": 3, "routine": 4}
```

### 2. Word2Vec Model (`algor/word2vecmodel.py`)

**Purpose:** A neural embedding model that maps word indices to dense vector representations.

- **Architecture:** `nn.Embedding(vocab_size, embedding_dim=50)` — each word is represented as a 50-dimensional vector.
- **`forward(x)`** — Takes encoded word indices, looks up their embeddings, and returns the **mean** across all word vectors (producing a single sentence-level vector).

> **Key Insight:** This uses an untrained embedding layer. The embeddings are initialized randomly and used as-is (no pre-training step). The system relies on the **distributional structure** of the vocabulary for differentiation.

### 3. Vocabulary-to-Tensor Encoding (`algor/vocabtotensor.py`)

**Purpose:** Converts tokenized words into PyTorch tensors of vocabulary indices.

- **`encode(sentence, vocab)`** — Tokenizes the sentence, looks up each word in the vocabulary, and returns a `torch.LongTensor` of indices. Unknown words (not in vocab) are silently skipped.

### 4. Sentence Vector Computation (`algor/sentence_vector.py`)

**Purpose:** Generates a fixed-size vector representation for any sentence.

- **`sentence_vector(sentence, model, vocab)`** — Encodes the sentence, passes it through the Word2Vec model, and returns the mean embedding vector. If the sentence contains no known words, returns a zero vector of the correct dimension.

### 5. Cosine Similarity Ranking (`algor/cosine.py`)

**Purpose:** Finds the top-3 most similar video titles to a given query.

- **`top3title(query, model, vocab, title_vectors, titles)`** — Computes the sentence vector for the query, calculates cosine similarity against all pre-computed title vectors using `F.cosine_similarity`, and returns the top 3 titles by similarity score using `torch.topk`.

### 6. Main Engine (`algor/main_engine.py`)

**Purpose:** Orchestrates the complete recommendation pipeline.

- **`start(titles, query)`** — Builds the vocabulary from all titles, initializes the Word2Vec model, computes embeddings for all titles (stacked into a matrix), then calls `top3title` to find and return the best matches.

---

## 🔌 API Documentation (Developer-Built)

The backend is built with **FastAPI** and exposes 3 RESTful endpoints.

### Base URL
```
http://127.0.0.1:8000
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/add_video` | Add a new video to the database |
| `GET` | `/get_all` | Retrieve all videos |
| `POST` | `/algo_return` | Get AI-powered video recommendations |

#### `POST /add_video`

Add a new video entry to the database.

**Request Body (JSON):**
```json
{
  "Title": "Morning Yoga Class",
  "Thumbnail_url": "https://example.com/thumb.jpg",
  "Video_url": "https://youtube.com/watch?v=abc123",
  "Video_duration": 25.14
}
```

**Response:**
```json
{
  "message": "Video added successfully",
  "id": 1
}
```

#### `GET /get_all`

Returns all videos in the database.

**Response:** `list[Youtube_response]`
```json
[
  {
    "Title": "Morning Yoga Class",
    "Thumbnail_url": "https://example.com/thumb.jpg",
    "Video_url": "https://youtube.com/watch?v=abc123",
    "Video_duration": 25.14
  }
]
```

#### `POST /algo_return?query=yoga`

Runs the recommendation algorithm and returns top-3 matching titles.

**Query Parameter:** `query` (string) — the search query.

**Response:** `list[str]`
```json
["Morning Yoga Class", "Evening Yoga Routine", "Yoga for Beginners"]
```

---

## 🗄️ Database Schema (Developer-Built)

**Engine:** SQLite (`database.db`)  
**ORM:** SQLAlchemy

### Table: `Youtube`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `Integer` | Primary Key, Auto-increment | Unique video ID |
| `Title` | `String` | NOT NULL | Video title |
| `Thumbnail_url` | `String` | NOT NULL | URL to thumbnail image |
| `Video_url` | `String` | NOT NULL | URL to the video |
| `Video_duration` | `Float` | NOT NULL | Duration in minutes |

---

## 📊 Streamlit Frontend (Developer-Built)

The original frontend (`streamlit/front1.py`) is a minimal Streamlit app for testing the recommendation API:
- Text input for search queries
- "Get Recommendations" button that calls `POST /algo_return`
- Displays recommended video titles

**Run:** `uv run streamlit run streamlit/front1.py`

---

## 🎨 Web Frontend (AI-Built)

A modern, dark-themed web interface built with **Vite + vanilla HTML/CSS/JS** that matches a professional video platform design.

### Features
- **Inline Video Player** to watch videos directly within a modal overlay (Built by AI Assistant)
- **Dynamic Category Pills** that trigger instant searches when clicked, featuring FontAwesome icons (Built by AI Assistant)
- **Dark theme** with green accents matching the design reference
- **Sidebar** with navigation and subscription channels (Promotional card removed for cleaner UX)
- **Featured videos** hero section with large thumbnail cards
- **Search enhancements** with clickable search icon and proper thumbnail resolution for AI search results
- **Video grid** with hover animations, duration badges, and channel avatars
- **ADD VIDEO modal** — full upload form that posts to the API
- **Toast notifications** for upload success/failure feedback
- **Responsive design** with mobile breakpoints
- **Loading skeletons** while fetching data

### Run
```bash
# Terminal 1: Start the API with CORS
uv run python main_with_cors.py

# Terminal 2: Start the frontend
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🏷️ Attribution

| Component | Files | Built By |
|-----------|-------|----------|
| **Recommendation Algorithms** | `algor/tokenization.py`, `algor/word2vecmodel.py`, `algor/vocabtotensor.py`, `algor/sentence_vector.py`, `algor/cosine.py`, `algor/main_engine.py` | **Developer** |
| **FastAPI Backend** | `API/app.py`, `API/alchemy.py` | **Developer** |
| **Database Schema** | `API/alchemy.py`, `database.db` | **Developer** |
| **Streamlit Frontend** | `streamlit/front1.py` | **Developer** |
| **Entry Point** | `main.py` | **Developer** |
| **Project Config** | `pyproject.toml`, `.env`, `.gitignore` | **Developer** |
| **CORS Wrapper** | `API/cors_wrapper.py` | AI Assistant |
| **CORS Entry Point** | `main_with_cors.py` | AI Assistant |
| **Web Frontend** | `frontend/` (index.html, style.css, main.js) | AI Assistant |
| **UI Fixes (Inline Player, UX)** | `frontend/` code updates | AI Assistant |
| **README Documentation** | `README.md` | AI Assistant |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.13+
- [uv](https://docs.astral.sh/uv/) package manager
- Node.js 18+

### Setup & Run

```bash
# 1. Install Python dependencies
uv sync

# 2. Install frontend dependencies
cd frontend && npm install && cd ..

# 3. Start the API server (with CORS for web frontend)
uv run python main_with_cors.py

# 4. In a new terminal, start the web frontend
cd frontend && npm run dev
```

### Alternative: Streamlit only
```bash
# Start API without CORS (Streamlit doesn't need it)
uv run python main.py

# In a new terminal
uv run streamlit run streamlit/front1.py
```

---

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLAlchemy database connection string | `sqlite:///database.db` |

Configured in `.env` file at the project root.

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|-----------|
| ML / Algorithms | PyTorch, scikit-learn |
| Backend API | FastAPI, Uvicorn |
| Database ORM | SQLAlchemy |
| Database | SQLite |
| Original Frontend | Streamlit |
| Web Frontend | Vite, HTML5, CSS3, JavaScript |
| Package Manager | uv (Python), npm (JS) |
