import { API_KEY } from "./config.js";

const container =
  document.getElementById("forecastCards");

async function fetchForecast(){

  const city =
    localStorage.getItem("recentSearches")
    ? JSON.parse(localStorage.getItem("recentSearches"))[0]
    : "London";

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
  );

  const data = await response.json();

  const daily = data.list.filter(item =>
    item.dt_txt.includes("12:00:00")
  );

  daily.forEach(day=>{

    const div = document.createElement("div");

    div.classList.add("forecast-card");

    div.innerHTML = `
      <h2>${new Date(day.dt_txt).toDateString()}</h2>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
      <h3>${day.main.temp}°C</h3>
      <p>${day.weather[0].main}</p>
    `;

    container.appendChild(div);

  });

}

fetchForecast();