const search = document.querySelector("#search");
const cityInput = document.querySelector("#city-name");
const dayCards = document.querySelectorAll(".day-card");


// Weather conditions
function getWeatherCondition(code) {
    if (code === 0) return "☀️ Clear Sky";
    if (code === 1) return "🌤️ Mainly Clear";
    if (code === 2) return "⛅ Partly Cloudy";
    if (code === 3) return "☁️ Overcast";

    if ([45, 48].includes(code))
        return "🌫️ Fog";

    if ([51, 53, 55].includes(code))
        return "🌦️ Drizzle";

    if ([56, 57].includes(code))
        return "🧊 Freezing Drizzle";

    if ([61, 63, 65].includes(code))
        return "🌧️ Rain";

    if ([66, 67].includes(code))
        return "🌧️ Freezing Rain";

    if ([71, 73, 75].includes(code))
        return "❄️ Snow";

    if (code === 77)
        return "🌨️ Snow Grains";

    if ([80, 81, 82].includes(code))
        return "🌧️ Rain Showers";

    if ([85, 86].includes(code))
        return "🌨️ Snow Showers";

    if (code === 95)
        return "⛈️ Thunderstorm";

    if ([96, 99].includes(code))
        return "⛈️ Thunderstorm with Hail";

    return "❔ Unknown Weather";
}


// Weather emoji
function getWeatherEmoji(code) {
    return getWeatherCondition(code).split(" ")[0];
}


// Search event
search.addEventListener("submit", async function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    // Empty input
    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    cityInput.value = "";

    try {

        // Get city coordinates
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`
        );

        if (!response.ok) {
            throw new Error("Geocoding API error");
        }

        const data = await response.json();

        // City validation
        if (!data.results || data.results.length === 0) {
            alert("City not found!");
            return;
        }

        const latitude = data.results[0].latitude;
        const longitude = data.results[0].longitude;
        const cityName = data.results[0].name;


        // Get weather data
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Weather API error");
        }

        const weatherData = await weatherResponse.json();


        // Current weather information
        const temperature = weatherData.current.temperature_2m;
        const humidity = weatherData.current.relative_humidity_2m;
        const windSpeed = weatherData.current.wind_speed_10m;
        const weatherCode = weatherData.current.weather_code;
        const daily = weatherData.daily;


        // Display current weather
        document.querySelector("#city").textContent =
            `📍 ${cityName}`;

        document.querySelector("#temperature").textContent =
            `🌡️ ${temperature}°C`;

        document.querySelector("#humidity").textContent =
            `💧 ${humidity}%`;

        document.querySelector("#wind-speed").textContent =
            `💨 ${windSpeed} km/h`;

        document.querySelector("#weather").textContent =
            getWeatherCondition(weatherCode);


        // Display 5-day forecast
        dayCards.forEach(function(card, index) {

            const date = daily.time[index];
            const maxTemp = daily.temperature_2m_max[index];
            const minTemp = daily.temperature_2m_min[index];
            const dayWeatherCode = daily.weather_code[index];

            const emoji = getWeatherEmoji(dayWeatherCode);

            card.textContent =
                `${emoji}\n${date}\n↑ ${maxTemp}°C\n↓ ${minTemp}°C`;

        });

    } catch (error) {
        alert("Something went wrong! Please try again.");
        console.error(error);
    }
});