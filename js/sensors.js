import GUI from 'lil-gui';

// Default sensor state (matches data.json schema)
const defaultState = {
  lightState: 'DAY',
  clear: 4962,
  blue: 617,
  green: 1273,
  temp: -1,
  humidity: 1.4,
};

// Normalized sensor state (0-1 ranges for shader consumption)
export const sensorState = {
  brightness: 0.5,      // from clear channel
  warmth: 0.5,          // from spectral balance + temp
  blurMultiplier: 1.0,  // from humidity
  speed: 1.0,           // from temp
  isNight: false,       // from lightState
  lightColor: { r: 0.96, g: 0.94, b: 0.91 },  // warm white
  shadowColor: { r: 0.23, g: 0.23, b: 0.29 },  // blue-grey
};

function normalize(value, min, max) {
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

// Derive visual parameters from raw sensor data
export function updateFromSensorData(raw) {
  // Brightness from clear channel (0-65535)
  const clearNorm = normalize(raw.clear, 0, 20000); // 20k is bright daylight for this sensor
  sensorState.brightness = 0.5 + clearNorm * 2.0;

  // Color balance from spectral channels
  const blueNorm = normalize(raw.blue, 0, 5000);
  const greenNorm = normalize(raw.green, 0, 5000);

  // Temperature drives background color: white (cold) → orange (warm)
  const tempWarmth = normalize(raw.temp, -10, 35);
  const white = { r: 0.96, g: 0.94, b: 0.91 };
  const orange = { r: 1.0, g: 0.85, b: 0.55 };
  sensorState.lightColor.r = white.r + (orange.r - white.r) * tempWarmth;
  sensorState.lightColor.g = white.g + (orange.g - white.g) * tempWarmth;
  sensorState.lightColor.b = white.b + (orange.b - white.b) * tempWarmth;

  // Shadow color: desaturated, blue-shifted
  sensorState.shadowColor.r = sensorState.lightColor.r * 0.25;
  sensorState.shadowColor.g = sensorState.lightColor.g * 0.25;
  sensorState.shadowColor.b = sensorState.lightColor.b * 0.3 + 0.05;

  // Blur from humidity (higher humidity = softer/hazier)
  sensorState.blurMultiplier = 0.6 + normalize(raw.humidity, 0, 100) * 1.4;

  // Animation speed from spectral balance
  const spectralWarmth = greenNorm / (blueNorm + 0.01);
  sensorState.speed = 0.5 + Math.min(1, spectralWarmth) * 0.5;

  // Night mode
  sensorState.isNight = raw.lightState === 'NIGHT';

  if (sensorState.isNight) {
    // Night: dark bg with faint cool light
    sensorState.lightColor = { r: 0.10, g: 0.11, b: 0.18 };
    sensorState.shadowColor = { r: 0.18, g: 0.22, b: 0.32 };
    sensorState.brightness = 1.5;
  }
}

// Load static sensor data
export async function loadSensorData() {
  try {
    const res = await fetch('data.json');
    const raw = await res.json();
    updateFromSensorData(raw);
    return raw;
  } catch (e) {
    console.warn('Could not load sensor data, using defaults');
    updateFromSensorData(defaultState);
    return defaultState;
  }
}

// GUI for simulation
export function createGUI(onUpdate) {
  const gui = new GUI({ title: 'Komorebi Controls' });

  const sim = {
    lightState: defaultState.lightState,
    clear: defaultState.clear,
    blue: defaultState.blue,
    green: defaultState.green,
    temp: defaultState.temp,
    humidity: defaultState.humidity,
    blurRadius: 10,
    shadowDarkness: 1.1,
    bakedStrength: 0.35,
    speed: 1.0,
  };

  const triggerUpdate = () => {
    updateFromSensorData(sim);
    onUpdate(sim);
  };

  const sensorFolder = gui.addFolder('Sensor Data');
  sensorFolder.add(sim, 'lightState', ['DAY', 'NIGHT']).onChange(triggerUpdate);
  sensorFolder.add(sim, 'clear', 0, 20000, 1).name('Clear Light').onChange(triggerUpdate);
  sensorFolder.add(sim, 'blue', 0, 5000, 1).name('Blue').onChange(triggerUpdate);
  sensorFolder.add(sim, 'green', 0, 5000, 1).name('Green').onChange(triggerUpdate);
  sensorFolder.add(sim, 'temp', -20, 45, 0.1).name('Temperature').onChange(triggerUpdate);
  sensorFolder.add(sim, 'humidity', 0, 100, 0.1).name('Humidity').onChange(triggerUpdate);

  const vizFolder = gui.addFolder('Visual Tuning');
  vizFolder.add(sim, 'blurRadius', 10, 150, 1).name('Blur Radius').onChange(triggerUpdate);
  vizFolder.add(sim, 'shadowDarkness', 0.5, 5, 0.1).name('Shadow Density').onChange(triggerUpdate);
  vizFolder.add(sim, 'bakedStrength', 0, 1, 0.01).name('Window Shadow').onChange(triggerUpdate);
  vizFolder.add(sim, 'speed', 0.1, 3, 0.01).name('Anim Speed').onChange(triggerUpdate);

  return { gui, sim };
}
