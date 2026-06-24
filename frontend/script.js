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
const weatherURLBase = `http://api.weatherapi.com/v1/current.json?key=${weatherAPIKey}&q=`; //Base + capital name = full URL
const allCountriesBase = "https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all";
const oneCountryBase = "https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/by-cca3/";  //Base + cca3 = full URL
let currentIndex;
const singleCapitalCountries = []

async function loadEvent(){
    const rootElement = document.getElementById("root");
    rootElement.addEventListener("click", handleClick);
    const capitalList = document.createElement("ul");
    capitalList.classList.add("capital-list");
    const capitalWeather = document.createElement("div");
    capitalWeather.id = "capital-weather";
    capitalWeather.classList.add("capital-weather")
    const countries = await fetchData(allCountriesBase);
    for (let country of countries){
        for (let capital of country.capitals){
            singleCapitalCountries.push({name: country.name, cca3: country.cca3, capital: capital});
        }
    }
    singleCapitalCountries.sort((a,b) => a.capital.localeCompare(b.capital));
    for (let i = 0; i < singleCapitalCountries.length; i++){
        const country = singleCapitalCountries[i];
        capitalList.insertAdjacentElement("beforeend", createListElement(country.capital, country.name.common, i));
    }
    rootElement.insertAdjacentElement("afterbegin", capitalList)
    rootElement.insertAdjacentElement("beforeend", capitalWeather)
    const borderCapitalList = document.createElement("ul");
    borderCapitalList.id = "border-capitals"
    borderCapitalList.classList.add("capital-list");
    rootElement.insertAdjacentElement("beforeend", borderCapitalList)
    createToolbar(capitalList);
}


async function fetchData(url){
    try{
    const response = await fetch(url)
    const data = await response.json();
    return data;
    }
    catch (error){
        return null
    }
}

function createListElement(capital, country, index){
    const listElement = document.createElement("li");
    listElement.innerText = `${capital} - ${country}`;
    listElement.dataset.index = index;
    return listElement;
}

function handleClick(event){
    if (event.target.dataset.index){
        currentIndex = Number(event.target.dataset.index);
        populateBorders(currentIndex);
        populateCapitalWeather(singleCapitalCountries[currentIndex].capital);
    }
}

function addNewElementToParent(tag, innerText, id, parentDiv){
    const newElement = document.createElement(tag);
    newElement.id = id;
    newElement.innerText = innerText;
    parentDiv.insertAdjacentElement("beforeend", newElement);
    return newElement;
}

async function populateCapitalWeather(capital){
    handleButtons();
    const capitalWeather = document.getElementById("capital-weather");
    capitalWeather.textContent = "";
    const weatherData = await fetchData(weatherURLBase + capital);
    addNewElementToParent("h1", capital, "capitalName", capitalWeather);
    if (weatherData.error){
        addNewElementToParent("h1", "No data available", "error", capitalWeather);
        return
    }
    const weatherCondition = addNewElementToParent("div", weatherData.current.condition.text, "weatherCondition", capitalWeather);
    const weatherConditionIcon = document.createElement('img');
    weatherConditionIcon.id = 'weatherConditionIcon';
    weatherConditionIcon.src = weatherData.current.condition.icon;
    weatherCondition.insertAdjacentElement("afterbegin", weatherConditionIcon);
    addNewElementToParent("h1", `${weatherData.current.temp_c} °C`, "currentTemp", capitalWeather);
    addNewElementToParent("h2", `Humidity: ${weatherData.current.humidity}`, "humidity", capitalWeather);
    addNewElementToParent("h2", `Risk of rain: ${weatherData.current.chance_of_rain}%`, "chanceOfRain", capitalWeather);
    const wind = addNewElementToParent("h4", `Wind: ${weatherData.current.wind_kph} k/h`, "windKph", capitalWeather);
    const windDirection = document.createElement('img');
    windDirection.id = 'windDirection';
    windDirection.src = "images/icons8-arrow-100.png";  
    windDirection.style.transform = `rotate(${compassDegrees[weatherData.current.wind_dir] + 90}deg)`  //+90 because faces right by default
    wind.insertAdjacentElement("beforeend", windDirection);
    
    let colorChange = function () {
        let currentTemp = weatherData.current.temp_c;
      if (currentTemp < 0) {
            document.body.style.backgroundColor = "rgb(255,250,250)";
        } else if (currentTemp <= 5) {
            document.body.style.backgroundColor = "rgb(176,196,222)";
        } else if (currentTemp <= 10) {
            document.body.style.backgroundColor = "rgb(135,206,235)";
        } else if (currentTemp <= 20) {
            document.body.style.backgroundColor = "rgb(0,191,255)";
        } else if (currentTemp <= 25) {
            document.body.style.backgroundColor = "rgb(255,255,102)";
        }else if (currentTemp <= 30) {
            document.body.style.backgroundColor = "rgba(255, 255, 0, 0.94)";
        }else if (currentTemp <= 35){
            document.body.style.backgroundColor = "rgb(236, 52, 10)";
        }else{
            document.body.style.backgroundColor = "rgb(178,34,34)";
        }
    };

    colorChange();
}

function createToolbar(capitalList){
    const toolbar = document.createElement('div');
    toolbar.id = 'toolbar';
    const prevButton = document.createElement("button");
    prevButton.id = "prev";
    const nextButton = document.createElement("button");    
    nextButton.id = "next";
    nextButton.disabled = true;
    prevButton.disabled = true;
    prevButton.innerText = "Previous capital";
    nextButton.innerText = "Next capital";
    toolbar.insertAdjacentElement("afterbegin", nextButton);
    toolbar.insertAdjacentElement("afterbegin", prevButton);
    capitalList.insertAdjacentElement("afterbegin", toolbar);
    nextButton.addEventListener("click", async () => {
        currentIndex++; populateCapitalWeather(singleCapitalCountries[currentIndex].capital); populateBorders(currentIndex);});
    prevButton.addEventListener("click", async () => {
        currentIndex--; populateCapitalWeather(singleCapitalCountries[currentIndex].capital); populateBorders(currentIndex);}); 
};

function handleButtons(){
    document.getElementById("prev").disabled = false;
    document.getElementById("next").disabled = false;
    if (currentIndex === 0){
        document.getElementById("prev").disabled = true;
    }
    else if (currentIndex === singleCapitalCountries.length - 1){
        document.getElementById("next").disabled = true;
    }

};

async function populateBorders(currentIndex){
    const borderCapitalList = document.getElementById("border-capitals");
    borderCapitalList.textContent = "";
    const countryData = await fetchData(oneCountryBase + singleCapitalCountries[currentIndex].cca3)
    if (countryData.borders || countryData.borders.length > 1){
        for (let i = 0; i < singleCapitalCountries.length; i++){
            const country = singleCapitalCountries[i];
            if ((country.cca3 === countryData.cca3 || countryData.borders.includes(country.cca3)) && i !== currentIndex){
                borderCapitalList.insertAdjacentElement("beforeend", createListElement(country.capital, country.name.common, i))
            }
        }
    }
}
