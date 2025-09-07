const cardContainer = document.getElementById('cardContainer');
const likeBtn = document.getElementById('likeBtn');
const dislikeBtn = document.getElementById('dislikeBtn');

let currentCard = null;
let startX = 0;
let currentX = 0;
let isDragging = false;

// Köpek fotoğrafı getir
async function fetchDogImage() {
  const res = await fetch('https://dog.ceo/api/breeds/image/random');
  const data = await res.json();
  return data.message;
}

// Kart oluştur
async function createCard() {
  const img = await fetchDogImage();
  const card = document.createElement('div');
  card.className = 'card';
  card.style.backgroundImage = `url(${img})`;
  cardContainer.appendChild(card);
  currentCard = card;

  // Sürükle bırak için olaylar
  card.addEventListener('mousedown', startDrag);
  card.addEventListener('touchstart', startDrag, { passive: false });
  document.addEventListener('mousemove', dragCard);
  document.addEventListener('touchmove', dragCard, { passive: false });
  document.addEventListener('mouseup', endDrag);
  document.addEventListener('touchend', endDrag);
}

// Sürükleme başlat
function startDrag(e) {
  isDragging = true;
  startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
  currentCard.style.transition = 'none';
}

// Sürükle
function dragCard(e) {
  if (!isDragging || !currentCard) return;
  const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
  const diffX = clientX - startX;
  currentCard.style.transform = `translateX(${diffX}px) rotate(${diffX * 0.1}deg)`;
}

// Bırak
function endDrag() {
  if (!isDragging || !currentCard) return;
  isDragging = false;
  const transform = currentCard.style.transform;
  const translateX = parseInt(transform.replace(/[^0-9\-.,]/g, '').split(',')[0]) || 0;

  currentCard.style.transition = 'transform 0.5s ease';

  if (translateX > 100) {
    currentCard.classList.add('swipe-right');
    setTimeout(() => {
      currentCard.remove();
      createCard();
    }, 500);
  } else if (translateX < -100) {
    currentCard.classList.add('swipe-left');
    setTimeout(() => {
      currentCard.remove();
      createCard();
    }, 500);
  } else {
    currentCard.style.transform = '';
  }
}

// Butonlar
likeBtn.addEventListener('click', () => {
  if (currentCard) {
    currentCard.classList.add('swipe-right');
    setTimeout(() => {
      currentCard.remove();
      createCard();
    }, 500);
  }
});

dislikeBtn.addEventListener('click', () => {
  if (currentCard) {
    currentCard.classList.add('swipe-left');
    setTimeout(() => {
      currentCard.remove();
      createCard();
    }, 500);
  }
});

// İlk kartı yükle
createCard();

// PWA için service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/pet/sw.js')
      .then(reg => console.log('SW registered'))
      .catch(err => console.log('SW failed', err));
  });
}