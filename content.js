// Глобальные переменные
let currentSettings = {
    enabled: false,
    brightness: 100,
    contrast: 100
};

let overlayElement = null;

// Применение настроек к странице
function applySettings(settings) {
    currentSettings = { ...currentSettings, ...settings };
    
    if (currentSettings.enabled) {
        enableDarkMode();
    } else {
        disableDarkMode();
    }
}

// Включение тёмного режима
function enableDarkMode() {
    if (!overlayElement) {
        overlayElement = document.createElement('div');
        overlayElement.id = 'dark-mode-overlay-extension';
        overlayElement.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 2147483647;
            mix-blend-mode: multiply;
            transition: all 0.3s ease;
        `;
        document.documentElement.appendChild(overlayElement);
    }
    
    // Вычисляем цвет затемнения на основе яркости
    const darkness = Math.max(0, 100 - currentSettings.brightness);
    const opacity = Math.min(darkness / 100, 0.7);
    
    overlayElement.style.backgroundColor = `rgba(0, 0, 0, ${opacity})`;
    overlayElement.style.display = 'block';
    
    // Применяем контраст ко всей странице
    document.documentElement.style.filter = `contrast(${currentSettings.contrast}%)`;
    document.documentElement.style.transition = 'filter 0.3s ease';
    
    console.log('🌙 Dark mode enabled', currentSettings);
}

// Выключение тёмного режима
function disableDarkMode() {
    if (overlayElement) {
        overlayElement.style.display = 'none';
    }
    document.documentElement.style.filter = 'none';
    console.log('☀️ Dark mode disabled');
}

// Загрузка сохранённых настроек при инициализации
chrome.storage.local.get(['darkModeEnabled', 'brightness', 'contrast'], (result) => {
    if (result.darkModeEnabled) {
        applySettings({
            enabled: result.darkModeEnabled,
            brightness: result.brightness || 100,
            contrast: result.contrast || 100
        });
    }
});

// Слушаем сообщения от popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'applySettings') {
        applySettings(request.settings);
        sendResponse({ success: true });
    }
    return true;
});

// Сохраняем настройки при изменении через storage
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
        const newSettings = {};
        
        if (changes.darkModeEnabled) {
            newSettings.enabled = changes.darkModeEnabled.newValue;
        }
        if (changes.brightness) {
            newSettings.brightness = changes.brightness.newValue;
        }
        if (changes.contrast) {
            newSettings.contrast = changes.contrast.newValue;
        }
        
        if (Object.keys(newSettings).length > 0) {
            applySettings(newSettings);
        }
    }
});

console.log('✅ Dark Mode Extension content script loaded');