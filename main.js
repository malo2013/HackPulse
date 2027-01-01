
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
        compensatorResult.textContent = " Goal reached! Ready to ship on Hackclub!";
    } else if (diffMinutes > 0) {
        compensatorResult.textContent = ` Behind pace: add +${diffMinutes} min/day to catch up!`;
    } else {
        compensatorResult.textContent = ` Ahead of schedule! (${Math.abs(diffMinutes)} min/day buffer)`;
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

syncBtn.addEventListener("click", async () => {
    const apiKey = apiKeyInput.value.trim();
    localStorage.setItem("hp_api_key", apiKey);
    if (!apiKey) {
        apiStatus.textContent = " Please enter your Hackatime API key.";
        return;
    }

    apiStatus.textContent = " Connecting to Hackatime...";
    try {
const targetUrl = "https://hackatime.hackclub.com/api/hackatime/v1/users/current/statusbar/today?api_key=" + apiKey;
const response = await fetch(targetUrl);


        if (!response.ok) throw new Error("Invalid API key");
        const data = await response.json();
        
        
        const totalSeconds = data.data.grand_total.total_seconds || 0;
        const hours = (totalSeconds / 3600).toFixed(2);
        
        currentHoursInput.value = hours;
        apiStatus.textContent = ` Synced! Today's coding time: ${hours}h`;
        updateDashboard();
    } catch (error) {
        apiStatus.textContent = " Could not reach Hackatime API directly (CORS) — use manual input for now.";
    }
    navStatus.innerHTML = 'Hackatime Connected <i class="fa-solid fa-circle-check"></i>';
navStatus.style.color = "#5ce1e6";
});
const navStatus = document.getElementById("nav-status");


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
