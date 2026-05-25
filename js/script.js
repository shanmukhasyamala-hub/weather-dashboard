import { API_KEY } from "./config.js";
import {
  saveRecentSearch,
  getRecentSearches
} from "./storage.js";

import {
  showLoader,
  hideLoader,
  showError,
  clearError
} from "./ui.js";

import "./theme.js";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const loader = document.getElementById("loader");
const errorMessage = document.getElementById("errorMessage");

const weatherContent =
  document.getElementById("weatherContent");

const recentContainer =
  document.getElementById("recentContainer");

const weatherChart =
  document.getElementById("weatherChart");

let chart;

async function fetchWeather(city){

  try{

    clearError(errorMessage);

    showLoader(loader);

    weatherContent.classList.add("hidden");

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    if(!response.ok){
      throw new Error("City not found");
    }

    const data = await response.json();

    renderWeather(data);

    fetchAQI(data.coord.lat,data.coord.lon);

    saveRecentSearch(city);

    loadRecentSearches();

  }

  catch(error){

    showError(
      errorMessage,
      `<h3>${error.message}</h3>`
    );

  }

  finally{
    hideLoader(loader);
  }

}

function renderWeather(data){

  weatherContent.classList.remove("hidden");

  document.getElementById("cityName").innerHTML =
    `${data.name}, ${data.sys.country}`;

  document.getElementById("temperature").innerHTML =
    `${Math.round(data.main.temp)}°C`;

  document.getElementById("condition").innerHTML =
    data.weather[0].main;

  document.getElementById("humidity").innerHTML =
    `${data.main.humidity}%`;

  document.getElementById("wind").innerHTML =
    `${data.wind.speed} km/h`;

  document.getElementById("feelsLike").innerHTML =
    `${data.main.feels_like}°C`;

  document.getElementById("pressure").innerHTML =
    `${data.main.pressure} hPa`;

  document.getElementById("visibility").innerHTML =
    `${data.visibility / 1000} km`;

  document.getElementById("weatherIcon").src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  document.getElementById("sunrise").innerHTML =
    new Date(data.sys.sunrise * 1000).toLocaleTimeString();

  document.getElementById("sunset").innerHTML =
    new Date(data.sys.sunset * 1000).toLocaleTimeString();

  updateDateTime(data.timezone);

  updateTheme(data.weather[0].main);

  createChart(data);

}

function updateDateTime(timezone){

  const now = new Date();

  document.getElementById("dateTime").innerHTML =
    now.toLocaleString("en-US",{
      timeZone:"UTC"
    });

}

async function fetchAQI(lat,lon){

  try{

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );

    const data = await response.json();

    document.getElementById("aqi").innerHTML =
      data.list[0].main.aqi;

  }

  catch(error){
    console.log(error);
  }

}

function updateTheme(condition){

  const body = document.body;

  if(condition.includes("Rain")){
    body.style.background =
      "linear-gradient(135deg,#0f2027,#203a43,#2c5364)";
  }

  else if(condition.includes("Cloud")){
    body.style.background =
      "linear-gradient(135deg,#757f9a,#d7dde8)";
  }

  else if(condition.includes("Snow")){
    body.style.background =
      "linear-gradient(135deg,#83a4d4,#b6fbff)";
  }

  else{
    body.style.background =
      "linear-gradient(135deg,#141e30,#243b55)";
  }

}

function createChart(data){

  if(chart){
    chart.destroy();
  }

  chart = new Chart(weatherChart,{
    type:"line",
    data:{
      labels:["Temp","Feels Like","Min","Max"],
      datasets:[{
        label:"Temperature",
        data:[
          data.main.temp,
          data.main.feels_like,
          data.main.temp_min,
          data.main.temp_max
        ]
      }]
    }
  });

}

function loadRecentSearches(){

  recentContainer.innerHTML = "";

  const searches = getRecentSearches();

  searches.forEach(city=>{

    const div = document.createElement("div");

    div.classList.add("suggestion-item");

    div.innerHTML = city;

    div.addEventListener("click",()=>{
      fetchWeather(city);
    });

    recentContainer.appendChild(div);

  });

}

searchBtn.addEventListener("click",()=>{

  if(cityInput.value.trim()){
    fetchWeather(cityInput.value.trim());
  }

});

cityInput.addEventListener("keypress",(e)=>{

  if(e.key === "Enter"){
    fetchWeather(cityInput.value.trim());
  }

});

locationBtn.addEventListener("click",()=>{

  navigator.geolocation.getCurrentPosition(
    async(position)=>{

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );

      const data = await response.json();

      renderWeather(data);

    }
  );

});

loadRecentSearches();