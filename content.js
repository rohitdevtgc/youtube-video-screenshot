// Wait for the video player to load
function init() {
  const player = document.querySelector('.html5-video-player');
  if (!player) {
    setTimeout(init, 500);
    return;
  }

  // Check if button already exists
  if (document.getElementById('yt-frame-saver-btn')) {
    return;
  }

  // Create the save frame button
  const btn = document.createElement('button');
  btn.id = 'yt-frame-saver-btn';
  btn.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 12v7H5v-7H3v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2zm-6 .67l2.59-2.58L17 11.5l-5 5-5-5 1.41-1.41L11 12.67V3h2z"/>
    </svg>
  `;
  btn.title = 'Save current frame';
  
  // Add click handler
  btn.addEventListener('click', saveFrame);
  
  // Insert button into YouTube's control bar
  const controls = document.querySelector('.ytp-right-controls');
  if (controls) {
    controls.insertBefore(btn, controls.firstChild);
  }
}

function saveFrame() {
  const video = document.querySelector('video');
  if (!video) {
    alert('No video found!');
    return;
  }

  // Create canvas to capture the frame
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  // Convert to blob and download
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // Generate filename with timestamp
    const videoTitle = document.querySelector('h1.ytd-watch-metadata yt-formatted-string')?.textContent || 'youtube-video';
    const timestamp = formatTime(video.currentTime);
    const filename = `${sanitizeFilename(videoTitle)}_${timestamp}.png`;
    
    a.download = filename;
    a.click();
    
    URL.revokeObjectURL(url);
  }, 'image/png');
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  if (h > 0) {
    return `${h}h${m}m${s}s`;
  }
  return `${m}m${s}s`;
}

function sanitizeFilename(name) {
  return name
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .substring(0, 100);
}

// Start when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Re-initialize when navigating to new videos (YouTube is a SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(init, 1000);
  }
}).observe(document, { subtree: true, childList: true });