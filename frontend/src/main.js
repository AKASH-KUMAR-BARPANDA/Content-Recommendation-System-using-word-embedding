/**
 * YouTube-like Video Recommender Frontend
 * Built by: AI Assistant
 * ---
 * Connects to the FastAPI backend for:
 *   - GET  /get_all      → list all videos
 *   - POST /add_video    → upload a new video
 *   - POST /algo_return  → get AI-powered recommendations
 */

const API_BASE = 'http://127.0.0.1:8000';

// ── DOM REFS ──
const searchInput       = document.getElementById('search-input');
const btnAddVideo       = document.getElementById('btn-add-video');
const modalOverlay      = document.getElementById('modal-overlay');
const modalClose        = document.getElementById('modal-close');
const uploadForm        = document.getElementById('upload-form');
const uploadStatus      = document.getElementById('upload-status');
const btnSubmitVideo    = document.getElementById('btn-submit-video');
const toast             = document.getElementById('toast');
const homeSection       = document.getElementById('home-section');
const searchSection     = document.getElementById('search-results-section');
const searchResultsGrid = document.getElementById('search-results-grid');
const btnBackHome       = document.getElementById('btn-back-home');
const apiVideoGrid      = document.getElementById('api-video-grid');
const apiVideosTitle    = document.getElementById('api-videos-title');
const navItems          = document.querySelectorAll('.nav-item');
const categoryPills     = document.querySelectorAll('.category-pill');

// ── STATE ──
let allVideos = [];

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  loadVideosFromAPI();
  setupEventListeners();
});

// ── EVENT LISTENERS ──
function setupEventListeners() {
  // Add Video modal
  btnAddVideo.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Upload form
  uploadForm.addEventListener('submit', handleUpload);

  // Search
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  });

  document.getElementById('search-icon-btn')?.addEventListener('click', handleSearch);

  // Video player modal
  document.getElementById('video-player-close')?.addEventListener('click', closeVideoPlayer);
  document.getElementById('video-player-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'video-player-overlay') closeVideoPlayer();
  });

  // Back to home
  btnBackHome.addEventListener('click', showHome);

  // Sidebar nav
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      showHome();
    });
  });

  // Category pills
  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const isActive = pill.classList.contains('active');
      categoryPills.forEach(p => p.classList.remove('active'));
      if (!isActive) {
        pill.classList.add('active');
        showToast(`Filtering: ${pill.dataset.category.toUpperCase()}`, 'info');
        searchInput.value = pill.dataset.category;
        handleSearch();
      } else {
        showHome();
      }
    });
  });

  // Interactive buttons (UX)
  document.querySelectorAll('.icon-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast('Action performed', 'info');
    });
  });

  document.querySelectorAll('.sub-item').forEach(sub => {
    sub.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Channel selected', 'info');
    });
  });

  document.getElementById('user-profile')?.addEventListener('click', () => {
    showToast('User profile opened', 'info');
  });

  // Escape to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// ── API: LOAD VIDEOS ──
async function loadVideosFromAPI() {
  try {
    const res = await fetch(`${API_BASE}/get_all`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    allVideos = await res.json();
    renderAPIVideos(allVideos);
  } catch (err) {
    console.warn('Could not load videos from API:', err.message);
    // Silently fail — placeholder videos are still visible
  }
}

function renderAPIVideos(videos) {
  if (!videos || videos.length === 0) {
    apiVideoGrid.innerHTML = '';
    apiVideosTitle.classList.add('hidden');
    return;
  }

  apiVideosTitle.classList.remove('hidden');

  const colors = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#4dd0e1', '#ff8a65', '#aed581'];

  apiVideoGrid.innerHTML = videos.map((v, i) => `
    <div class="video-card" onclick="window.playVideoInline('${escapeHtml(v.Video_url).replace(/'/g, "\\'")}', '${escapeHtml(v.Title).replace(/'/g, "\\'")}')">
      <div class="video-thumb">
        <img src="${escapeHtml(v.Thumbnail_url)}" alt="${escapeHtml(v.Title)}" 
             loading="lazy" onerror="this.src='/images/video_mountains.png'" />
        <span class="duration-badge">${formatDuration(v.Video_duration)}</span>
      </div>
      <div class="video-info">
        <div class="channel-avatar small" style="background:${colors[i % colors.length]}"></div>
        <div>
          <h4>${escapeHtml(v.Title)}</h4>
          <p class="channel-name">VIDEO LIBRARY</p>
        </div>
      </div>
    </div>
  `).join('');
}

// ── API: SEARCH / RECOMMENDATIONS ──
async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  searchResultsGrid.innerHTML = renderSkeletons(3);
  homeSection.classList.add('hidden');
  searchSection.classList.remove('hidden');

  try {
    const res = await fetch(`${API_BASE}/algo_return?query=${encodeURIComponent(query)}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const results = await res.json();

    if (results.length === 0) {
      searchResultsGrid.innerHTML = '<p style="color:var(--text-muted);padding:20px;">No results found.</p>';
      return;
    }

    const colors = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8'];

    searchResultsGrid.innerHTML = results.map((title, i) => {
      const dbVideo = allVideos.find(v => v.Title === title);
      const thumb = dbVideo ? dbVideo.Thumbnail_url : '/images/video_mountains.png';
      const duration = dbVideo ? formatDuration(dbVideo.Video_duration) : '—';
      const vUrl = dbVideo ? dbVideo.Video_url : '#';
      
      return `
      <div class="video-card" onclick="window.playVideoInline('${escapeHtml(vUrl).replace(/'/g, "\\'")}', '${escapeHtml(title).replace(/'/g, "\\'")}')">
        <div class="video-thumb">
          <img src="${escapeHtml(thumb)}" alt="${escapeHtml(title)}" loading="lazy" onerror="this.src='/images/video_mountains.png'" />
          <span class="duration-badge">${escapeHtml(duration)}</span>
        </div>
        <div class="video-info">
          <div class="channel-avatar small" style="background:${colors[i % colors.length]}"></div>
          <div>
            <h4>${escapeHtml(title)}</h4>
            <p class="channel-name">RECOMMENDED</p>
          </div>
        </div>
      </div>
    `}).join('');

    showToast(`Found ${results.length} recommendations`, 'success');
  } catch (err) {
    searchResultsGrid.innerHTML = `<p style="color:#ef5350;padding:20px;">Error: ${escapeHtml(err.message)}. Is the backend running?</p>`;
    showToast('Search failed — check backend', 'error');
  }
}

// ── API: UPLOAD VIDEO ──
async function handleUpload(e) {
  e.preventDefault();

  const title     = document.getElementById('video-title').value.trim();
  const thumbnail = document.getElementById('video-thumbnail').value.trim();
  const videoUrl  = document.getElementById('video-url').value.trim();
  const duration  = parseFloat(document.getElementById('video-duration').value);

  if (!title || !thumbnail || !videoUrl || isNaN(duration)) {
    showUploadStatus('Please fill in all fields', 'error');
    return;
  }

  btnSubmitVideo.disabled = true;
  btnSubmitVideo.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';

  try {
    const res = await fetch(`${API_BASE}/add_video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Title: title,
        Thumbnail_url: thumbnail,
        Video_url: videoUrl,
        Video_duration: duration,
      }),
    });

    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();

    showUploadStatus(`✓ ${data.message} (ID: ${data.id})`, 'success');
    showToast('Video uploaded successfully!', 'success');
    uploadForm.reset();

    // Refresh video list
    setTimeout(() => {
      loadVideosFromAPI();
      closeModal();
    }, 1500);
  } catch (err) {
    showUploadStatus(`✗ Upload failed: ${err.message}`, 'error');
    showToast('Upload failed', 'error');
  } finally {
    btnSubmitVideo.disabled = false;
    btnSubmitVideo.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Upload Video';
  }
}

// ── MODAL ──
function openModal() {
  modalOverlay.classList.remove('hidden');
  uploadStatus.classList.add('hidden');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('video-title').focus(), 100);
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  document.body.style.overflow = '';
  uploadForm.reset();
  uploadStatus.classList.add('hidden');
}

// ── NAVIGATION ──
function showHome() {
  homeSection.classList.remove('hidden');
  searchSection.classList.add('hidden');
  searchInput.value = '';
}

// ── VIDEO PLAYER ──
window.playVideoInline = function(url, title = "Now Playing") {
  if (!url || url === '#') {
    showToast('Video URL not available', 'error');
    return;
  }
  
  let embedUrl = url;
  if (url.includes('youtube.com/watch?v=')) {
    embedUrl = url.replace('watch?v=', 'embed/');
  } else if (url.includes('youtu.be/')) {
    embedUrl = url.replace('youtu.be/', 'youtube.com/embed/');
  }

  if (embedUrl.includes('?')) {
    embedUrl += '&autoplay=1';
  } else {
    embedUrl += '?autoplay=1';
  }

  document.getElementById('video-player-title').textContent = title;
  document.getElementById('video-player-iframe').src = embedUrl;
  
  const overlay = document.getElementById('video-player-overlay');
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
};

window.closeVideoPlayer = function() {
  document.getElementById('video-player-overlay').classList.add('hidden');
  document.getElementById('video-player-iframe').src = '';
  document.body.style.overflow = '';
};

// ── HELPERS ──
function showUploadStatus(msg, type) {
  uploadStatus.textContent = msg;
  uploadStatus.className = `upload-status ${type}`;
  uploadStatus.classList.remove('hidden');
}

function showToast(msg, type = 'info') {
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = Math.floor(minutes % 60);
  const secs = Math.round((minutes * 60) % 60);
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderSkeletons(count) {
  return Array.from({ length: count }, () => `
    <div class="video-card">
      <div class="video-thumb skeleton" style="aspect-ratio:16/9;"></div>
      <div class="video-info" style="padding:12px;">
        <div class="skeleton" style="width:28px;height:28px;border-radius:50%;"></div>
        <div style="flex:1;">
          <div class="skeleton" style="height:14px;width:80%;margin-bottom:6px;"></div>
          <div class="skeleton" style="height:10px;width:50%;"></div>
        </div>
      </div>
    </div>
  `).join('');
}
