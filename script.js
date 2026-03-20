const memeContainer = document.getElementById("memeContainer");
const skeletonContainer = document.getElementById("skeletonContainer");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const darkModeToggle = document.getElementById("darkModeToggle");

const modal = document.getElementById("memeModal");
const previewImg = document.getElementById("previewImg");
const topText = document.getElementById("topText");
const bottomText = document.getElementById("bottomText");
const topInput = document.getElementById("topInput");
const bottomInput = document.getElementById("bottomInput");
const closeModal = document.getElementById("closeModal");

let memesData = [];
let filteredMemes = [];

/* Skeleton */
function showSkeletons() {
  skeletonContainer.innerHTML = "";
  Array(12).fill().map(() => {
    const div = document.createElement("div");
    div.classList.add("skeleton-card");
    skeletonContainer.appendChild(div);
  });
}

/* Fetch */
async function fetchMemes() {
  showSkeletons();

  const res = await fetch("https://api.imgflip.com/get_memes");
  const data = await res.json();

  memesData = data.data.memes;
  filteredMemes = [...memesData];

  skeletonContainer.style.display = "none";
  memeContainer.style.display = "block";

  displayMemes(filteredMemes);
}

/* Display */
function displayMemes(memes) {
  memeContainer.innerHTML = "";

  memes.map((meme, index) => {
    const card = document.createElement("div");
    card.classList.add("meme-card");

    card.innerHTML = `
      <img src="${meme.url}">
      <div class="overlay">
        <h3>${meme.name}</h3>
        <div class="actions">
          <div class="copy-btn" onclick="copyLink('${meme.url}')">Copy</div>
          <div class="favorite" onclick="toggleFavorite('${meme.id}')">❤️</div>
        </div>
      </div>
    `;

    card.onclick = () => openMemeEditor(meme.url);

    memeContainer.appendChild(card);

    setTimeout(() => {
      card.classList.add("show");
    }, index * 80);
  });
}

/* Search */
searchInput.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase();
  filteredMemes = memesData.filter(m =>
    m.name.toLowerCase().includes(value)
  );
  displayMemes(filteredMemes);
});

/* Sort */
sortSelect.addEventListener("change", () => {
  let sorted = [...filteredMemes];

  if (sortSelect.value === "az") {
    sorted.sort((a,b)=>a.name.localeCompare(b.name));
  } else {
    sorted.sort((a,b)=>b.name.localeCompare(a.name));
  }

  displayMemes(sorted);
});

/* Copy */
function copyLink(url) {
  navigator.clipboard.writeText(url);
  alert("Copied!");
}

/* Favorites */
function toggleFavorite(id) {
  let fav = JSON.parse(localStorage.getItem("fav")) || [];
  fav.includes(id) ? fav = fav.filter(f=>f!==id) : fav.push(id);
  localStorage.setItem("fav", JSON.stringify(fav));
}

/* Dark Mode */
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  darkModeToggle.classList.toggle("active");
});

/* Modal */
function openMemeEditor(url) {
  modal.style.display = "flex";
  previewImg.src = url;
}

topInput.oninput = () => topText.innerText = topInput.value;
bottomInput.oninput = () => bottomText.innerText = bottomInput.value;

closeModal.onclick = () => modal.style.display = "none";

/* Drag Text */
function makeDraggable(el) {
  let isDragging = false, offsetX, offsetY;

  el.addEventListener("mousedown", (e) => {
    isDragging = true;
    offsetX = e.offsetX;
    offsetY = e.offsetY;
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    const rect = previewImg.getBoundingClientRect();
    el.style.left = (e.clientX - rect.left - offsetX) + "px";
    el.style.top = (e.clientY - rect.top - offsetY) + "px";
  });

  document.addEventListener("mouseup", () => isDragging = false);
}

makeDraggable(topText);
makeDraggable(bottomText);

/* Init */
window.onload = () => {
  document.body.style.opacity = "1";
  fetchMemes();
};