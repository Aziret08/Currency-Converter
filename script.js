// Import helper to map currency to country flags
import { currencyToFlagCode } from './currency-to-flag-code.js'

// Select elements from the DOM
const inputSourceCurrency = document.getElementById('inputSourceCurrency');
const currencySelectElements = document.querySelectorAll('.currency-converter__select');

const imageSourceCurrency = document.getElementById('imageSourceCurrency');
const selectSourceCurrency = document.getElementById('selectSourceCurrency');

const imageTargetCurrency = document.getElementById('imageTargetCurrency');
const selectTargetCurrency = document.getElementById('selectTargetCurrency');

const buttonSwap = document.getElementById('buttonSwap');

const exchangeRateText = document.getElementById('exchangeRateText');
const buttonConvert = document.getElementById('buttonConvert');

let isFetching = false;
let conversionRate = 0;

let sourceCurrencyValue = 0;
let targetCurrencyValue = 0;


buttonSwap.addEventListener('click', () => {
    [selectSourceCurrency.value, selectTargetCurrency.value]
    =
    [selectTargetCurrency.value, selectSourceCurrency.value];


    [imageSourceCurrency.src, imageTargetCurrency.src]
    =
    [imageTargetCurrency.src, imageSourceCurrency.src];

    inputSourceCurrency.value = targetCurrencyValue;

    if (isFetching) {
        conversionRate = 1 / conversionRate;
    }

    updateExchangeRate();
});
// Update exchange rate upon input
inputSourceCurrency.addEventListener('input', () => {
    if (isFetching && inputSourceCurrency.value > 0) {
        updateExchangeRate();
    }
});

// Perform conversion when button is clicked
buttonConvert.addEventListener('click', async () => {
    if (inputSourceCurrency.value <= 0) {
        alert('Please enter a valid amount');
        return;
    }

    exchangeRateText.textContent = 'Fetching exchange rate, please wait...';

    const selectSourceCurrencyValue = selectSourceCurrency.value;
    const selectTargetCurrencyValue = selectTargetCurrency.value;

    try {
        const response = await fetch(
            `https://v6.exchangerate-api.com/v6/660bb48e5500a7d6a4ba1aae/pair/${selectSourceCurrencyValue}/${selectTargetCurrencyValue}`
        );

        const data = await response.json();
        conversionRate = data.conversion_rate;
        isFetching = true;

        updateExchangeRate();
    } catch (error) {
        console.log('Error fetching exchange rate!', error);
        exchangeRateText.textContent = 'Error fetching exchange rate';
    }
});

// Update exchange rate displayed
function updateExchangeRate() {
    sourceCurrencyValue = parseFloat(inputSourceCurrency.value).toFixed(2);
    targetCurrencyValue = (sourceCurrencyValue * conversionRate).toFixed(2);

    exchangeRateText.textContent =
        `${formatCurrency(sourceCurrencyValue)} ${selectSourceCurrency.value} = ` +
        `${formatCurrency(targetCurrencyValue)} ${selectTargetCurrency.value}`;
}

// Initialize select menus and flags
currencySelectElements.forEach(selectElement => {
    for (const [currency] of Object.entries(currencyToFlagCode)) {
        const newOptionElement = document.createElement('option');
        newOptionElement.value = currency;
        newOptionElement.textContent = currency;
        selectElement.appendChild(newOptionElement);
    }

    selectElement.addEventListener('change', () => {
        inputSourceCurrency.value = '';
        isFetching = false;
        updateExchangeRate();
        changeFlag(selectElement);
    });

    if (selectElement.id === 'selectTargetCurrency') {
        selectElement.value = 'KGS';
    }
});

// Change country flags upon select
function changeFlag(selectElement) {
    const selectValue = selectElement.value;
    const selectId = selectElement.id;
    const flagCode = currencyToFlagCode[selectValue];

    if (!flagCode) return;

    if (selectId === 'selectSourceCurrency') {
        imageSourceCurrency.src = `https://flagcdn.com/w640/${flagCode}.png`;
    } else {
        imageTargetCurrency.src = `https://flagcdn.com/w640/${flagCode}.png`;
    }
}

// Format currency
function formatCurrency(number) {
    return new Intl.NumberFormat().format(number);
}
