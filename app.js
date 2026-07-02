const inputCity = document.getElementById("input-city");
const btn = document.getElementById("btn");

btn.addEventListener("click", async() => {
    const city = inputCity.value;
    const { lat, long } = await getCoords(city);
    const weather = await getWeather(lat, long);

    showWeather(weather, city);
});
//LAS FUNCIONES ASYYNC SIEMPRE DEVUELVEN PROMISES AUNQUE SE HAYA RETORNADO ALGO
async function getCoords(city) {
    try {
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}`,
        );

        if (!response.ok) {
            throw new Error(`Error en la petición: ${response.status}`);
        }

        const data = await response.json();

        return {
            lat: data.results[0].latitude,
            long: data.results[0].longitude,
        };
    } catch (error) {
        console.error(error);
    }
}

async function getWeather(lat, long) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,&hourly=precipitation_probability`,
        );

        if (!response.ok) {
            throw new Error(`Error en la petición: ${response.status}`);
        }
        const data = await response.json();
        console.log(data);
        const weather = {
            temperature: data.current.temperature_2m,
            unit: data.current_units.temperature_2m,
            times: data.hourly.time,
            precipitation: data.hourly.precipitation_probability,
        };
        return weather;
    } catch (error) {
        console.error("Error:", error.message);
    }
}

function showWeather(weather, city) {
    const container = document.querySelector(".weather");
    const weatherInfo = document.querySelector(".weather-info");
    const cityTag = document.createElement("h3");
    const rainContainer = document.querySelector(".rain");

    weatherInfo.innerHTML = "";
    rainContainer.innerHTML = "";
    cityTag.textContent = city;
    cityTag.id = "city";
    weatherInfo.appendChild(cityTag);
    const temp = document.createElement("p");
    temp.id = "temp";
    temp.textContent = `${weather.temperature}${weather.unit}`;
    weatherInfo.appendChild(temp);

    const ul = document.createElement("ul");
    weather.times.slice(0, 13).forEach((time, index) => {
        const li = document.createElement("li");
        const icon = document.createElement("i");
        icon.className = "fa-solid fa-droplet";

        li.append(
            `${time.slice(11)} - `,
            icon,
            ` ${weather.precipitation[index]}%`,
        );
        ul.appendChild(li);
    });
    rainContainer.appendChild(ul);
}