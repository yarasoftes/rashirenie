// DOM элементы
const darkModeToggle = document.getElementById('darkModeToggle');
const toggleLabel = document.getElementById('toggleLabel');
const settingsSection = document.getElementById('settingsSection');
const brightnessSlider = document.getElementById('brightness');
const contrastSlider = document.getElementById('contrast');
const brightnessValue = document.getElementById('brightnessValue');
const contrastValue = document.getElementById('contrastValue');
const applyBtn = document.getElementById('applyBtn');
const resetBtn = document.getElementById('resetBtn');
const currentSite = document.getElementById('currentSite');

// Загрузка сохранённых настроек
document.addEventListener('DOMContentLoaded', async () => {
    // Получаем текущий URL вкладки
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
        try {
            const url = new URL(tab.url);
            currentSite.textContent = url.hostname;
        } catch {
            currentSite.textContent = 'текущей странице';
        }
    }
    
    // Загружаем настройки из storage
    const settings = await chrome.storage.local.get([
        'darkModeEnabled',
        'brightness',
        'contrast'
    ]);
    
    // Применяем загруженные настройки
    darkModeToggle.checked = settings.darkModeEnabled || false;
    brightnessSlider.value = settings.brightness || 100;
    contrastSlider.value = settings.contrast || 100;
    
    updateToggleLabel();
    updateSliderValues();
    toggleSettingsVisibility();
    
    // Применяем настройки к странице
    applySettings();
});

// Обработчики событий
darkModeToggle.addEventListener('change', () => {
    updateToggleLabel();
    toggleSettingsVisibility();
    saveSettings();
    applySettings();
});

brightnessSlider.addEventListener('input', updateSliderValues);
contrastSlider.addEventListener('input', updateSliderValues);

applyBtn.addEventListener('click', () => {
    saveSettings();
    applySettings();
});

resetBtn.addEventListener('click', async () => {
    darkModeToggle.checked = false;
    brightnessSlider.value = 100;
    contrastSlider.value = 100;
    
    updateToggleLabel();
    updateSliderValues();
    toggleSettingsVisibility();
    
    await chrome.storage.local.clear();
    applySettings();
});

// Функции
function updateToggleLabel() {
    toggleLabel.textContent = darkModeToggle.checked ? 'Включено' : 'Выключено';
}

function updateSliderValues() {
    brightnessValue.textContent = brightnessSlider.value;
    contrastValue.textContent = contrastSlider.value;
}

function toggleSettingsVisibility() {
    settingsSection.style.opacity = darkModeToggle.checked ? '1' : '0.5';
    settingsSection.style.pointerEvents = darkModeToggle.checked ? 'auto' : 'none';
}

async function saveSettings() {
    await chrome.storage.local.set({
        darkModeEnabled: darkModeToggle.checked,
        brightness: brightnessSlider.value,
        contrast: contrastSlider.value
    });
}

async function applySettings() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab && tab.id) {
        chrome.tabs.sendMessage(tab.id, {
            action: 'applySettings',
            settings: {
                enabled: darkModeToggle.checked,
                brightness: parseInt(brightnessSlider.value),
                contrast: parseInt(contrastSlider.value)
            }
        }).catch(() => {
            // Перезагружаем content script если не отвечает
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js']
            });
        });
    }
}