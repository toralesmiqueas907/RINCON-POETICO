// Cargar poemas desde localStorage o usar iniciales
let poems = [];

try {
  const saved = localStorage.getItem('rincon_poemas');
  if (saved) {
    poems = JSON.parse(saved);
  }
} catch (e) {
  console.log("Error al leer localStorage:", e);
}

if (!poems || poems.length === 0) {
  poems = [
    {
      id: 1,
      title: "Un pensamiento al aire",
      content: "Las estrellas son el reflejo\nde todo lo que no te digo,\npero que mi alma siente.",
      author: "Anónimo",
      likes: 3,
      date: "Ayer"
    }
  ];
}

// Frases para el botón de Inspiración
const inspirationIdeas = [
  { title: "Detalle que amo", text: "Me gusta cuando te reís sin darte cuenta y cómo hacés que cualquier momento simple sea especial." },
  { title: "Mirada al futuro", text: "Quiero seguir compartiendo risas, canciones y charlas de noche con vos." },
  { title: "Un instante lindo", text: "Hay días en los que me acuerdo de alguna charla nuestra y me saco una sonrisa solo." }
];

const classicVerses = [
  { text: "Te quiero como se quieren ciertas cosas oscuras, secretamente, entre la sombra y el alma.", author: "Pablo Neruda" },
  { text: "Rima LXXVII: Dices que tienes corazón, y sólo lo dices porque sientes sus latidos...", author: "Gustavo Adolfo Bécquer" },
  { text: "Te amo para amarte y no para ser amado, puesto que nada me complace tanto como verte feliz.", author: "George Sand" },
  { text: "Andábamos sin buscarnos pero sabiendo que andábamos para encontrarnos.", author: "Julio Cortázar" }
];

let musicPlaying = false;
let isDarkMode = false;

// Cargar al iniciar la página
document.addEventListener('DOMContentLoaded', () => {
  renderPoems();
  initPetals();
  setupFormEvents();
  setupTouchEffects();
});

function saveToLocalStorage() {
  try {
    localStorage.setItem('rincon_poemas', JSON.stringify(poems));
  } catch (e) {
    console.log("Error al guardar:", e);
  }
}

// Renderizar las cartas
// Renderizar las cartas (CON BOTÓN DE DESCARGAR)
function renderPoems() {
  const container = document.getElementById('poems-container');
  if (!container) return;

  container.innerHTML = '';

  poems.forEach((poem) => {
    const card = document.createElement('div');
    card.className = 'envelope-wrapper';
    
    card.innerHTML = `
      <div class="envelope-header" onclick="toggleEnvelope(this)">
        <span class="envelope-title">✉️ ${escapeHTML(poem.title)}</span>
        <div class="envelope-seal">💌</div>
      </div>
      <div class="letter-content">
        <p>${escapeHTML(poem.content)}</p>
        <div class="poem-footer">
          <span>Por: <strong>${escapeHTML(poem.author)}</strong> • <small>${poem.date}</small></span>
          <div class="poem-actions">
            <button class="btn-action" onclick="likePoem(event, ${poem.id})">❤️ ${poem.likes}</button>
            <button class="btn-action" onclick="downloadPoem(event, ${poem.id})">📥 Descargar</button>
            <button class="btn-action" onclick="deletePoem(event, ${poem.id})">🗑️ Borrar</button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(card);
  });

  updateStats();
}

// NUEVA FUNCIÓN: Descargar la carta en archivo .txt
function downloadPoem(e, id) {
  e.stopPropagation(); // Para que no se cierre el sobre al hacer clic
  
  const poem = poems.find(p => p.id === id);
  if (!poem) return;

  // Formato del texto dentro del archivo descargado
  const textContent = 
`========================================
   ${poem.title.toUpperCase()}
========================================

${poem.content}

----------------------------------------
Por: ${poem.author}
Fecha: ${poem.date}
========================================`;

  // Crear archivo dinámico y disparar descarga
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  // Nombre del archivo (ej: Carta-Un-pensamiento.txt)
  const cleanTitle = poem.title.replace(/[^a-zA-Z0-9]/g, '_');
  link.download = `Carta_${cleanTitle}.txt`;
  link.href = url;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


function toggleEnvelope(element) {
  const wrapper = element.parentElement;
  wrapper.classList.toggle('open');
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

function setupFormEvents() {
  const form = document.getElementById('poem-form');
  const titleInput = document.getElementById('title-input');
  const contentInput = document.getElementById('content-input');
  const authorInput = document.getElementById('author-input');
  
  if (contentInput && titleInput) {
    const updatePreview = () => {
      const pPreview = document.getElementById('preview-content');
      const tPreview = document.getElementById('preview-title');
      if (pPreview) pPreview.textContent = contentInput.value || "Tu poema aparecerá acá...";
      if (tPreview) tPreview.textContent = titleInput.value || "Título del Poema";
    };

    contentInput.addEventListener('input', updatePreview);
    titleInput.addEventListener('input', updatePreview);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newPoem = {
        id: Date.now(),
        title: titleInput.value.trim() || "Sin Título",
        content: contentInput.value.trim(),
        author: authorInput.value.trim() || "Anónimo",
        likes: 0,
        date: new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })
      };

      if (!newPoem.content) return;

      poems.unshift(newPoem);
      saveToLocalStorage();
      renderPoems();

      form.reset();
      document.getElementById('preview-content').textContent = "Tu poema aparecerá acá...";
      document.getElementById('preview-title').textContent = "Título del Poema";
    });
  }
}

function likePoem(e, id) {
  e.stopPropagation();
  const poem = poems.find(p => p.id === id);
  if (poem) {
    poem.likes++;
    saveToLocalStorage();
    renderPoems();
  }
}

function deletePoem(e, id) {
  e.stopPropagation();
  if (confirm("¿Querés borrar esta carta?")) {
    poems = poems.filter(p => p.id !== id);
    saveToLocalStorage();
    renderPoems();
  }
}

function updateStats() {
  const totalElem = document.getElementById('total-letters');
  if (totalElem) totalElem.textContent = poems.length;
}

function changeQuote() {
  const randomVerse = classicVerses[Math.floor(Math.random() * classicVerses.length)];
  const verseText = document.getElementById('sidebar-verse-text');
  const verseAuthor = document.getElementById('sidebar-verse-author');
  
  if (verseText && verseAuthor) {
    verseText.textContent = `"${randomVerse.text}"`;
    verseAuthor.textContent = `— ${randomVerse.author}`;
  }
}

function getInspiration() {
  const idea = inspirationIdeas[Math.floor(Math.random() * inspirationIdeas.length)];
  const titleInput = document.getElementById('title-input');
  const contentInput = document.getElementById('content-input');

  if (titleInput && contentInput) {
    titleInput.value = idea.title;
    contentInput.value = idea.text;
    
    // Disparar evento para actualizar la vista previa
    contentInput.dispatchEvent(new Event('input'));
  }
}

function toggleMusic() {
  const bgMusic = document.getElementById('bg-music');
  const btn = document.getElementById('btn-music');
  if (!bgMusic) return;

  if (musicPlaying) {
    bgMusic.pause();
    musicPlaying = false;
    if (btn) btn.classList.remove('playing');
  } else {
    bgMusic.play().then(() => {
      musicPlaying = true;
      if (btn) btn.classList.add('playing');
    }).catch(err => {
      console.log("Reproductor bloqueado por navegador:", err);
      alert("Tocá la pantalla para activar el audio de tu navegador.");
    });
  }
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('btn-theme');
  if (btn) btn.textContent = isDarkMode ? '☀️' : '🌙';
  
  if (isDarkMode) {
    initStars();
  }
}

function initPetals() {
  const container = document.getElementById('petals-container');
  if (!container) return;

  for (let i = 0; i < 12; i++) {
    createPetal(container);
  }
}

function createPetal(container) {
  const petal = document.createElement('div');
  petal.className = 'petal';
  const colors = ['#f7cad0', '#ffb5a7', '#fcd5ce', '#f8edeb'];
  const size = Math.random() * 12 + 10;
  
  petal.style.width = `${size}px`;
  petal.style.height = `${size * 1.4}px`;
  petal.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.animationDuration = `${Math.random() * 5 + 6}s`;
  petal.style.animationDelay = `${Math.random() * 5}s`;
  
  container.appendChild(petal);
}

function setupTouchEffects() {
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) return;

    const heart = document.createElement('div');
    heart.className = 'touch-heart';
    heart.textContent = '💖';
    heart.style.left = `${e.clientX}px`;
    heart.style.top = `${e.clientY}px`;
    
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 800);
  });
}

function initStars() {
  const container = document.getElementById('stars-container');
  if (!container || container.children.length > 0) return;

  for (let i = 0; i < 35; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.width = `${Math.random() * 3 + 1}px`;
    star.style.height = star.style.width;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDuration = `${Math.random() * 2 + 1}s`;
    star.style.animationDelay = `${Math.random() * 2}s`;
    container.appendChild(star);
  }
}