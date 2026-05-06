const API_URL = "https://web-api.av.by/currency";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getExchangeRate") {
    
    chrome.storage.local.get(['usdRate', 'lastUpdate'], (data) => {
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;

      if (data.usdRate && (now - data.lastUpdate < oneHour)) {
        sendResponse({ rate: data.usdRate });
      } else {
        fetch(API_URL)
          .then(response => response.json())
          .then(data => {
            const usdData = data.currencies.find(c => c.currencyLabel === 'usd');
            
            if (usdData) {
              const rate = usdData.currencyRate;
              chrome.storage.local.set({ usdRate: rate, lastUpdate: now });
              sendResponse({ rate: rate });
            } else {
              throw new Error("USD not found in API response");
            }
          })
          .catch(error => {
            console.error("Ошибка получения курса:", error);
            sendResponse({ rate: null });
          });
      }
    });
    return true; 
  }
});