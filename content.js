function convertPrices() {
  chrome.runtime.sendMessage({ action: "getExchangeRate" }, (response) => {
    if (!response || !response.rate) return;

    const rate = response.rate;

    const priceContainers = document.querySelectorAll('.listing-item__prices');

    priceContainers.forEach(container => {
      if (container.querySelector('.listing-item__priceusd')) return;

      const priceElement = container.querySelector('.listing-item__price-primary');
      if (!priceElement) return;

      const rawPrice = priceElement.innerText.replace(/[^\d]/g, '');
      const priceByn = parseFloat(rawPrice);

      if (!isNaN(priceByn)) {
        const priceUsd = Math.round(priceByn * rate);

        const usdElement = document.createElement('div');
        usdElement.className = 'listing-item__priceusd';

        const formattedUsd = priceUsd.toLocaleString('ru-RU');
        usdElement.innerText = `≈ ${formattedUsd} $`;

        priceElement.after(usdElement);
      }
    });

    const cardPriceButton = document.querySelector('.card__price-button');
    
    if (cardPriceButton && !cardPriceButton.querySelector('.card__price-secondary')) {
      const rawPrice = cardPriceButton.innerText.replace(/[^\d]/g, '');
      const priceByn = parseFloat(rawPrice);

      if (!isNaN(priceByn)) {
        const usdValue = Math.round(priceByn * rate).toLocaleString('ru-RU');
        
        const usdDiv = document.createElement('div');
        usdDiv.className = 'card__price-secondary';
        usdDiv.innerText = `≈ ${usdValue} $`;

        cardPriceButton.appendChild(usdDiv);
      }
    }
  });
}

convertPrices();

const observer = new MutationObserver(() => convertPrices());
observer.observe(document.body, { childList: true, subtree: true });