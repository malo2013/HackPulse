const hourArrow = document.querySelector(".hour");
const minuteArrow = document.querySelector(".minute");
const secondArrow = document.querySelector(".second");

const goalHoursInput = document.getElementById("goal-hours");
const goalDaysInput = document.getElementById("goal-days");
const currentHoursInput = document.getElementById("current-hours");
const saveGoalBtn = document.getElementById("save-goal");

const progressText = document.getElementById("progress-text");
const dailyTargetText = document.getElementById("daily-target");
const compensatorResult = document.getElementById("compensator-result");

function updateDashboard() {
    const targetHours = parseFloat(goalHoursInput.value) || 15;
    const totalDays = parseFloat(goalDaysInput.value) || 10;
    const codedHours = parseFloat(currentHoursInput.value) || 0;

    localStorage.setItem("hp_goal_hours", targetHours);
    localStorage.setItem("hp_goal_days", totalDays);
    localStorage.setItem("hp_coded_hours", codedHours);

    const percent = Math.min((codedHours / targetHours) * 100, 100);

    const hourDeg = (percent / 100) * 360;
    hourArrow.style.transform = `rotate(${hourDeg}deg)`;

    const extraMinutes = (codedHours % 1) * 60;
    const minuteDeg = (extraMinutes / 60) * 360;
    minuteArrow.style.transform = `rotate(${minuteDeg}deg)`;

    const remainingHours = Math.max(targetHours - codedHours, 0);
    const normalDailyHours = targetHours / totalDays;
    const remainingDays = Math.max(totalDays / 2, 1);
    const neededDailyHours = remainingHours / remainingDays;
    const diffMinutes = Math.round((neededDailyHours - normalDailyHours) * 60);

    progressText.textContent = `Progress: ${percent.toFixed(1)}% (${codedHours}h / ${targetHours}h)`;
    dailyTargetText.textContent = `Base pace: ${Math.round(normalDailyHours * 60)} min / day`;

    if (remainingHours === 0) {
        compensatorResult.textContent = "Goal reached! Ready to ship on Hack Club!";
    } else if (diffMinutes > 0) {
        compensatorResult.textContent = `Behind pace: add +${diffMinutes} min/day to catch up!`;
    } else {
        compensatorResult.textContent = `Ahead of schedule! (${Math.abs(diffMinutes)} min/day buffer)`;
    }
}

setInterval(() => {
    const now = new Date();
    const secDeg = (now.getSeconds() / 60) * 360;
    secondArrow.style.transform = `rotate(${secDeg}deg)`;
}, 1000);

const syncBtn = document.getElementById("sync-hackatime");
const apiKeyInput = document.getElementById("api-key");
const apiStatus = document.getElementById("api-status");
const navStatus = document.getElementById("nav-status");

syncBtn.addEventListener("click", async () => {
    const apiKey = apiKeyInput.value.trim();
    localStorage.setItem("hp_api_key", apiKey);

    if (!apiKey) {
        apiStatus.textContent = "Please enter your Hackatime API key.";
        return;
    }

    apiStatus.textContent = "Connecting to Hackatime...";
    const host = "https://hackatime.hackclub.com";

    try {
        let response = await fetch(host + "/api/hackatime/v1/users/current/stats/last_7_days?api_key=" + apiKey);
        let totalSeconds = 0;
        let label = "Total coding time";

        if (response.ok) {
            const data = await response.json();
            totalSeconds = (data.data && data.data.total_seconds) || 0;
        } else {
            response = await fetch(host + "/api/hackatime/v1/users/current/statusbar/today?api_key=" + apiKey);
            if (!response.ok) throw new Error("API error");
            const data = await response.json();
            totalSeconds = (data.data && data.data.grand_total && data.data.grand_total.total_seconds) || 0;
            label = "Today's coding time";
        }

        const hours = (totalSeconds / 3600).toFixed(2);
        currentHoursInput.value = hours;
        apiStatus.textContent = `Synced! ${label}: ${hours}h`;

        if (navStatus) {
            navStatus.innerHTML = 'Hackatime Connected <i class="fa-solid fa-circle-check"></i>';
            navStatus.style.color = "#5ce1e6";
        }

        updateDashboard();
    } catch (error) {
        apiStatus.textContent = "Could not reach Hackatime API — check your key or use manual input.";
    }
});

if (localStorage.getItem("hp_goal_hours")) {
    goalHoursInput.value = localStorage.getItem("hp_goal_hours");
}
if (localStorage.getItem("hp_goal_days")) {
    goalDaysInput.value = localStorage.getItem("hp_goal_days");
}
if (localStorage.getItem("hp_coded_hours")) {
    currentHoursInput.value = localStorage.getItem("hp_coded_hours");
}
if (localStorage.getItem("hp_api_key")) {
    apiKeyInput.value = localStorage.getItem("hp_api_key");
}

saveGoalBtn.addEventListener("click", updateDashboard);
updateDashboard();
