const compassDegrees = {
  N: 0,
  NNE: 22.5,
  NE: 45,
  ENE: 67.5,
  E: 90,
  ESE: 112.5,
  SE: 135,
  SSE: 157.5,
  S: 180,
  SSW: 202.5,
  SW: 225,
  WSW: 247.5,
  W: 270,
  WNW: 292.5,
  NW: 315,
  NNW: 337.5
};

document.addEventListener("DOMContentLoaded", loadEvent);
const weatherAPIKey = "1fc285c8f2524f208ca82009262406";
const currencyAPIKey = "fca_live_GV3eK44hVPjx1dMWPkzQJKQmNsOW3YMVyYYnnSVY"
const weatherURLBase = `http://api.weatherapi.com/v1/current.json?key=${weatherAPIKey}&q=`; //Base + capital name = full URL
const allCountriesBase = "https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all";
const oneCountryBase = "https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/by-cca3/";  //Base + cca3 = full URL
const currencyURLBase = `https://api.freecurrencyapi.com/v1/latest?apikey=${currencyAPIKey}&currencies=EUR%2CUSD%2CGBP&base_currency=` //Base + origin currency = full URL
let currentIndex;
const singleCapitals = []

async function loadEvent(){
    const rootElement = document.getElementById("root");
    rootElement.addEventListener("click", handleClick);
    const capitalList = addNewElementToParent("ul", null, null, rootElement, "capital-list");
    const capitalWeather = addNewElementToParent("div", null, "capital-details", rootElement, "capital-details");
    capitalWeather.style.visibility = "hidden";
    const borderCapitalList = addNewElementToParent("ul", null, "border-capitals", rootElement, "capital-list");
    await getCapitalData();
    for (let i = 0; i < singleCapitals.length; i++){
        const country = singleCapitals[i];
        capitalList.insertAdjacentElement("beforeend", createListElement(country.capital, country.name.common, i));
    }
    createToolbar(capitalList);
    createBackground()
}

async function getCapitalData(){
    const countries = await fetchData(allCountriesBase);
    for (let country of countries){
        for (let capital of country.capitals){
            singleCapitals.push({name: country.name, cca3: country.cca3, capital: capital});
        }
    }
    singleCapitals.sort((a,b) => a.capital.localeCompare(b.capital));
}

async function fetchData(url){
    try{
    const response = await fetch(url);
    // if (!response.ok){
    //     throw new Error("Failed to fetch data", response.status);
    // }
    const data = await response.json();
    return data;
    }
    catch (error){
        console.error("Failed to fetch data", error.message);
        return null
    }
}

function createListElement(capital, country, index){
    const listElement = document.createElement("li");
    listElement.innerText = `${capital} - ${country}`;
    listElement.dataset.index = index;
    return listElement;
}

async function handleClick(event){
    if (event.target.dataset.index){
        currentIndex = Number(event.target.dataset.index);
        populateCapitalDetails(...(await getCapitalDetails(currentIndex)));
    }
}

async function getCapitalDetails(currentIndex){
        const countryData = await fetchData(oneCountryBase + singleCapitals[currentIndex].cca3);
        const weatherData = await fetchData(weatherURLBase + singleCapitals[currentIndex].capital);
        return [countryData, weatherData]
}

async function populateCapitalDetails(countryData, weatherData){
        document.getElementById("capital-details").style.visibility = "visible";
        populateBorders(currentIndex, countryData);
        populateCapitalWeather(weatherData, singleCapitals[currentIndex].capital);
        createLocalCurrency(countryData);
}

function addNewElementToParent(tag, innerText, id, parentDiv, newClass = null, position = "beforeend"){
    const newElement = document.createElement(tag);
    if (id) newElement.id = id;
    if (innerText) newElement.innerText = innerText;
    if (newClass) newElement.classList.add(newClass);
    parentDiv.insertAdjacentElement(position, newElement);
    return newElement;
}

async function populateCapitalWeather(weatherData, capitalName){
    const capitalDetails = document.getElementById("capital-details");
    capitalDetails.textContent = "";
    addNewElementToParent("h1", capitalName, "capitalName", capitalDetails);
    handleButtons();
    if (weatherData.error){
        addNewElementToParent("h1", "No weather data available", "error", capitalDetails);
        return
    }
    const weatherCondition = addNewElementToParent("div", weatherData.current.condition.text, "weatherCondition", capitalDetails);
    const weatherConditionIcon = document.createElement('img');
    weatherConditionIcon.id = 'weatherConditionIcon';
    weatherConditionIcon.src = weatherData.current.condition.icon;
    weatherCondition.insertAdjacentElement("afterbegin", weatherConditionIcon);
    addNewElementToParent("h1", `${weatherData.current.temp_c} °C`, "currentTemp", capitalDetails);
    addNewElementToParent("h2", `Humidity: ${weatherData.current.humidity}%`, "humidity", capitalDetails);
    addNewElementToParent("h2", `Risk of rain: ${weatherData.current.chance_of_rain}%`, "chanceOfRain", capitalDetails);
    const wind = addNewElementToParent("h4", `Wind: ${weatherData.current.wind_kph} k/h`, "windKph", capitalDetails);
    const windDirection = document.createElement('img');
    windDirection.id = 'windDirection';
    windDirection.src = "images/icons8-arrow-100.png";  
    windDirection.style.transform = `rotate(${compassDegrees[weatherData.current.wind_dir] + 90}deg)`  //+90 because faces right by default
    wind.insertAdjacentElement("beforeend", windDirection);
    colorChange(weatherData.current.temp_c);
}


function colorChange(currentTemp) {
    const capitalDetails = document.getElementById("capital-details");
    switch (true) {
        case currentTemp <= 0:
        capitalDetails.style.backgroundColor = "rgb(255,250,250)";
        break;
     case currentTemp <= 5: 
        capitalDetails.style.backgroundColor = "rgb(176,196,222)";
        break;
    case currentTemp <= 10:
        capitalDetails.style.backgroundColor = "rgb(98, 187, 222)";
        break;
    case currentTemp <= 15:
        capitalDetails.style.backgroundColor = "rgb(0, 255, 183)";
        break;
    case currentTemp <= 20:
        capitalDetails.style.backgroundColor = "rgb(0, 255, 72)";
        break;
    case currentTemp <= 25:
        capitalDetails.style.backgroundColor = "rgb(255,255,102)";
        break;
    case currentTemp <= 30:
        capitalDetails.style.backgroundColor = "rgb(255, 255, 0)";
        break;
    case currentTemp <= 35:
        capitalDetails.style.backgroundColor = "rgb(236, 52, 10)";
        break;
    default:
        capitalDetails.style.backgroundColor = "rgb(178,34,34)";
    }
};

async function createToolbar(capitalList){
    const toolbar = addNewElementToParent("div", null, "toolbar", capitalList, null, "afterbegin")
    const prevButton = addNewElementToParent("button", "Previous capital", "prev", toolbar);
    const nextButton = addNewElementToParent("button", "Next capital", "next", toolbar);
    nextButton.disabled = true;
    prevButton.disabled = true;
    nextButton.addEventListener("click", async () => {
        currentIndex++; populateCapitalDetails(...(await getCapitalDetails(currentIndex)));});
    prevButton.addEventListener("click", async () => {
        currentIndex--; populateCapitalDetails(...(await getCapitalDetails(currentIndex)));}); 
};

function handleButtons(){
    document.getElementById("prev").disabled = false;
    document.getElementById("next").disabled = false;
    if (currentIndex === 0){
        document.getElementById("prev").disabled = true;
    }
    else if (currentIndex === singleCapitals.length - 1){
        document.getElementById("next").disabled = true;
    }

};

function populateBorders(currentIndex, countryData){
    const borderCapitalList = document.getElementById("border-capitals");
    borderCapitalList.textContent = "Bordering Capitals"
    if (countryData.borders || countryData.capitals.length > 1){
        for (let i = 0; i < singleCapitals.length; i++){
            const country = singleCapitals[i];
            if ((country.cca3 === countryData.cca3 || countryData.borders.includes(country.cca3)) && i !== currentIndex){
                borderCapitalList.insertAdjacentElement("beforeend", createListElement(country.capital, country.name.common, i))
            }
        }
    }   
}

async function createLocalCurrency(countryData){
    const capitalDetails = document.getElementById("capital-details");
    addNewElementToParent("h2", Object.keys(countryData.currencies).length > 1 ? "Currencies:" : "Currency:", null, capitalDetails);
    const localCurency = addNewElementToParent("div", null, "localCurency", capitalDetails)
    for (let currency in countryData.currencies){
     const currencyElement = addNewElementToParent("h4", currency, null, localCurency, "currency-text")
     createCurrencyExchange(currencyElement, await getCurrencyExchangeData(currencyElement));
    }
};

async function getCurrencyExchangeData(currencyElement) {
    return (await fetchData(currencyURLBase+currencyElement.textContent)).data;    
}

function createCurrencyExchange(currencyElement, currencyExchangeRate){
    const currency = currencyElement.textContent;
    const currencyExchange = addNewElementToParent("table", null, null, currencyElement, "exchange-table");
    if (!currencyExchangeRate){
        currencyExchange.textContent = "No exchange data available."
        return;
    }
    for (let exchangeCurrency in currencyExchangeRate){
        if (exchangeCurrency !== currency){
            currencyExchange.insertAdjacentHTML("beforeend", `<tr><td>${exchangeCurrency}:</td><td>${currencyExchangeRate[exchangeCurrency]}</td></tr>`);
        }        
    }
    

}
//background icons

function createBackground() {
    const container = document.getElementById('iconContainer');
    const iconCount = 25; 
    const weatherIcons = [
    'fa-solid fa-sun',
    'fa-solid fa-cloud-rain',
    'fa-solid fa-cloud-bolt',
    'fa-solid fa-snowflake',
    'fa-solid fa-wind',
    'fa-solid fa-cloud-sun'
    ];
    for (let i = 0; i < iconCount; i++) {
        const iconElement = document.createElement('i');        
        const randomClass = weatherIcons[Math.floor(Math.random() * weatherIcons.length)];
        
        iconElement.className = `weather-icon ${randomClass}`;
        
        iconElement.style.left = `${Math.random() * 85 + 5}vw`;
        iconElement.style.top = `${Math.random() * 85 + 5}vh`;
        
        iconElement.style.fontSize = `${Math.random() * 20 + 24}px`;
        
        iconElement.style.animationDelay = `${Math.random() * 5}s`;

        container.appendChild(iconElement);
    }
}