export function formatDuration(milliseconds: number) {
  const hundredths = Math.floor((milliseconds % 1000) / 10);
  const seconds = Math.floor((milliseconds / 1000) % 60);
  const minutes = Math.floor((milliseconds / 60000) % 60);
  const hours = Math.floor((milliseconds / 3600000) % 24);
  const days = Math.floor(milliseconds / 86400000);

  const formattedHundredths = String(hundredths).padStart(2, "0");
  const formattedSeconds = String(seconds).padStart(2, "0");
  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedHours = String(hours).padStart(2, "0");

  return {
    days,
    time: `${formattedHours}:${formattedMinutes}:${formattedSeconds}.${formattedHundredths}`,
  };
}