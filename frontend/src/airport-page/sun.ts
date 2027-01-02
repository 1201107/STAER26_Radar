const RAD = Math.PI / 180;
const DAY = 86_400_000;

// Sunrise and sunset of the day (UTC) that contains `now`, after the sunrise
// equation used by NOAA. Accurate to a few minutes.
export function sunTimes(lat: number, lon: number, now: Date) {
  const julian = Math.floor(now.getTime() / DAY) + 2440588; // noon of that day
  const n = julian - 2451545 + 0.0008;
  const noon = n - lon / 360;
  const anomaly = (357.5291 + 0.98560028 * noon) % 360;
  const centre =
    1.9148 * Math.sin(anomaly * RAD) + 0.02 * Math.sin(2 * anomaly * RAD) + 0.0003 * Math.sin(3 * anomaly * RAD);
  const longitude = (anomaly + centre + 180 + 102.9372) % 360;
  const transit = 2451545 + noon + 0.0053 * Math.sin(anomaly * RAD) - 0.0069 * Math.sin(2 * longitude * RAD);
  const declination = Math.asin(Math.sin(longitude * RAD) * Math.sin(23.4397 * RAD));
  const cosHour =
    (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(declination)) /
    (Math.cos(lat * RAD) * Math.cos(declination));
  if (cosHour > 1) return "night" as const; // the sun does not rise
  if (cosHour < -1) return "day" as const; // the sun does not set
  const half = Math.acos(cosHour) / RAD / 360;
  const date = (j: number) => new Date((j - 2440587.5) * DAY);
  return { rise: date(transit - half), set: date(transit + half) };
}

// Relative humidity in % (Magnus formula)
export function humidity(temp: number, dewPoint: number) {
  const gamma = (t: number) => (17.625 * t) / (243.04 + t);
  return Math.min(100, Math.round(100 * Math.exp(gamma(dewPoint) - gamma(temp))));
}
