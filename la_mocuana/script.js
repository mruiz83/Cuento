let currentScene = 0;
const scenes = document.querySelectorAll('.scene');
let voices = [];
let selectedVoice = null;
let isSpeaking = false;
let currentUtterance = null;

// Audio de fondo
const backgroundAudio = document.getElementById('background-audio');
backgroundAudio.volume = 0.1; // Volumen bajo (10%)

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
    // Pausar todos los videos
    document.querySelectorAll('.video-galeria').forEach(video => {
        video.pause();
        video.currentTime = 0;
    });
    // Reproducir primer video de la escena activa
    const activeCarousel = document.querySelector('.scene.active .carousel');
    if (activeCarousel) {
        const videos = activeCarousel.querySelectorAll('.video-galeria');
        if (videos.length > 0) {
            activeCarousel.dataset.currentIndex = 0;
            updateCarousel(activeCarousel, 0);
            videos[0].play();
        }
    }
}

function updateCarousel(carousel, index) {
    const videos = carousel.querySelectorAll('.video-galeria');
    const videoWidth = videos[0].offsetWidth;
    carousel.querySelector('.carousel-images').style.transform = `translateX(-${index * videoWidth}px)`;
    videos.forEach((video, i) => {
        if (i === index) {
            video.play();
        } else {
            video.pause();
            video.currentTime = 0;
        }
    });
    carousel.dataset.currentIndex = index;
}

function loadVoices() {
    voices = speechSynthesis.getVoices();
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

function narrateScene(text, button) {
    if (isSpeaking && currentUtterance) {
        if (speechSynthesis.paused) {
            speechSynthesis.resume();
            button.textContent = "Pausar";
        } else {
            speechSynthesis.pause();
            button.textContent = "Reanudar";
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
    }

    speech.rate = 1;
    speech.volume = 1;
    speech.pitch = 0.6;

    speech.onend = () => {
        isSpeaking = false;
        button.textContent = "Escuchar";
        currentUtterance = null;
    };

    speech.onpause = () => {
        button.textContent = "Reanudar";
    };

    speech.onresume = () => {
        button.textContent = "Pausar";
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    isSpeaking = true;
    currentUtterance = speech;
    button.textContent = "Pausar";
}

// Cargar voces y mostrar escena inicial
speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();
showScene(currentScene);

// Configurar carruseles
const carousels = document.querySelectorAll('.carousel');
carousels.forEach(carousel => {
    carousel.dataset.currentIndex = 0;
    const videos = carousel.querySelectorAll('.video-galeria');
    const prev = carousel.querySelector('.carousel-prev');
    const next = carousel.querySelector('.carousel-next');
    const totalVideos = videos.length;

    // Reproducción secuencial
    videos.forEach((video, index) => {
        video.addEventListener('ended', () => {
            const scene = carousel.closest('.scene');
            if (scene.classList.contains('active')) {
                const nextIndex = (index + 1) % totalVideos;
                updateCarousel(carousel, nextIndex);
            }
        });
    });

    // Navegación manual
    next.addEventListener('click', () => {
        let currentIndex = parseInt(carousel.dataset.currentIndex);
        if (currentIndex < totalVideos - 1) {
            currentIndex++;
            updateCarousel(carousel, currentIndex);
        }
    });

    prev.addEventListener('click', () => {
        let currentIndex = parseInt(carousel.dataset.currentIndex);
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel(carousel, currentIndex);
        }
    });
});

// Eventos de navegación de escenas
document.getElementById("nextButton").addEventListener("click", () => {
    if (currentScene < scenes.length - 1) {
        currentScene++;
        showScene(currentScene);
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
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
            document.querySelectorAll(".speakButton").forEach(btn => btn.textContent = "Escuchar");
        }
    }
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