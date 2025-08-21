let currentScene = 0;
const scenes = document.querySelectorAll('.scene');
let voices = [];
let selectedVoice = null;
let isSpeaking = false;
let currentUtterance = null;
let carouselInterval = null;

// Audio de fondo
const backgroundAudio = document.getElementById('background-audio');
backgroundAudio.volume = 0.1; // Volumen bajo (30%)

// Intentar reproducir el audio al cargar la página
window.addEventListener('load', () => {
    backgroundAudio.play().catch(() => {
        console.log("Autoplay bloqueado, esperando interacción del usuario");
        document.addEventListener('click', () => backgroundAudio.play(), { once: true });
    });
});

function showScene(index) {
    scenes.forEach((scene, i) => {
        scene.classList.toggle('active', i === index);
    });
}

function loadVoices() {
    voices = speechSynthesis.getVoices();
    console.log("Voces disponibles:");
    voices.forEach((voice, index) => {
        console.log(`${index}: ${voice.name} (${voice.lang})`);
    });

    const voiceSelect = document.getElementById("voiceSelect");
    voiceSelect.innerHTML = "";
    voices.forEach((voice, index) => {
        if (voice.lang.includes("es")) {
            const option = document.createElement("option");
            option.value = index;
            option.textContent = `${voice.name} (${voice.lang})`;
            voiceSelect.appendChild(option);
        }
    });

    selectedVoice = voices.find(voice => 
        voice.lang.includes("es") && 
        (voice.name.includes("Pablo") || voice.name.includes("Juan") || voice.name.includes("Jorge"))
    ) || voices.find(voice => voice.lang.includes("es"));
    if (selectedVoice) {
        voiceSelect.value = voices.indexOf(selectedVoice);
    }
}

function estimateNarrationTime(text) {
    const words = text.split(/\s+/).length;
    const wordsPerMinute = 150; // Promedio de palabras por minuto
    const minutes = words / wordsPerMinute;
    return minutes * 60 * 1000; // Milisegundos
}

function startCarousel(carousel) {
    const images = carousel.querySelector('.carousel-images');
    const totalImages = images.children.length;
    let currentImage = 0;
    const intervalTime = 3000; // 3 segundos por imagen

    clearInterval(carouselInterval);
    images.style.transform = `translateX(0)`; // Reiniciar al inicio
    carouselInterval = setInterval(() => {
        if (currentImage < totalImages - 1) {
            currentImage++;
            images.style.transform = `translateX(-${currentImage * 400}px)`;
        } else {
            currentImage = 0;
            images.style.transform = `translateX(0)`;
        }
    }, intervalTime);
}

function stopCarousel(carousel) {
    clearInterval(carouselInterval);
    carouselInterval = null;
    if (carousel) {
        const images = carousel.querySelector('.carousel-images');
        images.style.transform = `translateX(0)`; // Reiniciar al detener
    }
}

function narrateScene(text, button) {
    const carousel = button.closest('.scene').querySelector('.carousel');
    const narrationTime = estimateNarrationTime(text);

    if (isSpeaking && currentUtterance) {
        if (speechSynthesis.paused) {
            speechSynthesis.resume();
            button.textContent = "Pausar";
            startCarousel(carousel); // Inicia Carrusel
        } else {
            speechSynthesis.pause();
            button.textContent = "Reanudar";
            stopCarousel(carousel);
        }
        return;
    }

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "es-ES";

    const voiceSelect = document.getElementById("voiceSelect");
    selectedVoice = voices[voiceSelect.value] || 
                    voices.find(voice => 
                        voice.lang.includes("es") && 
                        (voice.name.includes("Pablo") || voice.name.includes("Juan") || voice.name.includes("Jorge"))
                    ) || 
                    voices.find(voice => voice.lang.includes("es"));

    if (selectedVoice) {
        speech.voice = selectedVoice;
        console.log("Voz seleccionada:", selectedVoice.name, selectedVoice.lang);
    }

    speech.rate = 1;
    speech.volume = 1;
    speech.pitch = 0.6;

    speech.onend = () => {
        isSpeaking = false;
        button.textContent = "Escuchar";
        currentUtterance = null;
        stopCarousel(carousel);
    };

    speech.onpause = () => {
        button.textContent = "Reanudar";
        stopCarousel(carousel);
    };

    speech.onresume = () => {
        button.textContent = "Pausar";
        startCarousel(carousel);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    isSpeaking = true;
    currentUtterance = speech;
    button.textContent = "Pausar";
    startCarousel(carousel);
}

// Cargar voces y mostrar escena inicial
speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();
showScene(currentScene);

// Eventos de navegación
document.getElementById("nextButton").addEventListener("click", () => {
    if (currentScene < scenes.length - 1) {
        currentScene++;
        showScene(currentScene);
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
            stopCarousel(document.querySelector('.scene.active .carousel'));
            document.querySelectorAll(".speakButton").forEach(btn => btn.textContent = "Escuchar");
        }
    }
});

document.getElementById("prevButton").addEventListener("click", () => {
    if (currentScene > 0) {
        currentScene--;
        showScene(currentScene);
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
            stopCarousel(document.querySelector('.scene.active .carousel'));
            document.querySelectorAll(".speakButton").forEach(btn => btn.textContent = "Escuchar");
        }
    }
});

// Carrusel interno (manual)
const carousels = document.querySelectorAll('.carousel');
carousels.forEach(carousel => {
    const images = carousel.querySelector('.carousel-images');
    const prev = carousel.querySelector('.carousel-prev');
    const next = carousel.querySelector('.carousel-next');
    let currentImage = 0;
    const totalImages = images.children.length;

    next.addEventListener('click', () => {
        if (currentImage < totalImages - 1) {
            currentImage++;
            images.style.transform = `translateX(-${currentImage * 400}px)`;
        }
    });

    prev.addEventListener('click', () => {
        if (currentImage > 0) {
            currentImage--;
            images.style.transform = `translateX(-${currentImage * 400}px)`;
        }
    });
});

// Evento para narrar
document.querySelectorAll(".speakButton").forEach(button => {
    button.addEventListener("click", () => {
        const textId = button.getAttribute("data-text");
        const textContent = document.getElementById(textId).textContent;
        narrateScene(textContent, button);
    });
});

// Menú desplegable
const menuToggle = document.getElementById('menu-toggle');
const menuDropdown = document.getElementById('menu-dropdown');

menuToggle.addEventListener('click', () => {
    menuDropdown.style.display = menuDropdown.style.display === 'block' ? 'none' : 'block';
});

document.addEventListener('click', (event) => {
    if (!menuToggle.contains(event.target) && !menuDropdown.contains(event.target)) {
        menuDropdown.style.display = 'none';
    }
});

// Botón "Volver al Cuenta Cuentos"
document.getElementById('home-button').addEventListener('click', () => {
    window.location.href = '../index.html';
});