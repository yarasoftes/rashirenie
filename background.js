// При установке расширения
chrome.runtime.onInstalled.addListener(() => {
    console.log('🌙 Dark Mode Extension установлен');
    
    // Устанавливаем начальные настройки
    chrome.storage.local.set({
        darkModeEnabled: false,
        brightness: 100,
        contrast: 100
    });
});

// При клике на иконку расширения
chrome.action.onClicked.addListener((tab) => {
    console.log('Extension icon clicked', tab.url);
});

// Обработка сообщений
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSettings') {
        chrome.storage.local.get(['darkModeEnabled', 'brightness', 'contrast'], (result) => {
            sendResponse(result);
        });
        return true;
    }
});

console.log('✅ Background service worker запущен');