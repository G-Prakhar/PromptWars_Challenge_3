// TerraPulse Static Data & Carbon Coefficients

export const EMISSION_COEFFICIENTS = {
  transport: {
    car_petrol: { name: 'Petrol Car', factor: 0.18, unit: 'km', icon: '🚗' },
    car_diesel: { name: 'Diesel Car', factor: 0.17, unit: 'km', icon: '🚙' },
    car_ev: { name: 'Electric Vehicle', factor: 0.05, unit: 'km', icon: '⚡🚗' },
    bus: { name: 'Public Bus', factor: 0.08, unit: 'km', icon: '🚌' },
    train: { name: 'Train / Metro', factor: 0.04, unit: 'km', icon: '🚆' },
    flight_short: { name: 'Short Flight (<3hr)', factor: 0.25, unit: 'km', icon: '✈️' },
    flight_long: { name: 'Long Flight (>3hr)', factor: 0.15, unit: 'km', icon: '🛩️' },
    bicycle: { name: 'Bicycle / Walking', factor: 0.0, unit: 'km', icon: '🚲' }
  },
  food: {
    beef: { name: 'Beef (per kg)', factor: 27.0, unit: 'kg', icon: '🥩' },
    poultry: { name: 'Poultry / Pork (per kg)', factor: 6.9, unit: 'kg', icon: '🍗' },
    fish: { name: 'Fish / Seafood (per kg)', factor: 5.0, unit: 'kg', icon: '🐟' },
    veg_meal: { name: 'Vegetarian Meal', factor: 1.5, unit: 'meal', icon: '🥗' },
    vegan_meal: { name: 'Vegan Meal', factor: 0.8, unit: 'meal', icon: '🥦' },
    avg_meal: { name: 'Average Meat Meal', factor: 2.2, unit: 'meal', icon: '🍽️' }
  },
  energy: {
    electricity: { name: 'Grid Electricity', factor: 0.45, unit: 'kWh', icon: '⚡' },
    natural_gas: { name: 'Natural Gas', factor: 0.18, unit: 'kWh', icon: '🔥' },
    heating_oil: { name: 'Heating Oil', factor: 0.26, unit: 'kWh', icon: '🛢️' }
  },
  consumption: {
    clothing: { name: 'New Clothing Item', factor: 15.0, unit: 'item', icon: '👕' },
    smartphone: { name: 'New Smartphone', factor: 80.0, unit: 'item', icon: '📱' },
    laptop: { name: 'New Laptop / PC', factor: 300.0, unit: 'item', icon: '💻' },
    delivery_package: { name: 'Online Delivery Shipped', factor: 2.5, unit: 'order', icon: '📦' }
  }
};

export const QUESTS = [
  {
    id: 'meatless_monday',
    title: 'Meatless Day',
    description: 'Avoid all meat products for a full day. Opt for plant-based meals.',
    credits: 50,
    offset: 4.2, // kg CO2e saved
    category: 'food',
    icon: '🥗'
  },
  {
    id: 'pedal_power',
    title: 'Pedal Power Commute',
    description: 'Use a bicycle or walk for a short trip (at least 5 km total) instead of driving.',
    credits: 80,
    offset: 6.0,
    category: 'transport',
    icon: '🚲'
  },
  {
    id: 'vampire_slayer',
    title: 'Vampire Slayer',
    description: 'Unplug 5 standby electronic devices overnight to prevent passive power drain.',
    credits: 30,
    offset: 1.5,
    category: 'energy',
    icon: '🔌'
  },
  {
    id: 'cold_shower',
    title: 'Cold Shower Hero',
    description: 'Take cold showers for 3 days to reduce water heater energy usage.',
    credits: 100,
    offset: 7.5,
    category: 'energy',
    icon: '🥶'
  },
  {
    id: 'local_locavore',
    title: 'Locavore Feast',
    description: 'Prepare a meal using only locally grown, seasonal ingredients.',
    credits: 60,
    offset: 3.0,
    category: 'food',
    icon: '🍎'
  },
  {
    id: 'line_dry',
    title: 'Breeze Dried',
    description: 'Air-dry two full loads of laundry instead of running the electric tumble dryer.',
    credits: 40,
    offset: 2.8,
    category: 'energy',
    icon: '👕'
  }
];

export const UPGRADES = [
  {
    id: 'mini_forest',
    name: 'Afforestation Cluster',
    description: 'Plant a mini-forest of native saplings to sequester carbon and restore biodiversity.',
    cost: 120,
    dailyReduction: 0.8, // kg CO2 saved per day
    category: 'nature',
    icon: '🌲'
  },
  {
    id: 'solar_panel',
    name: 'Rooftop Solar Array',
    description: 'Install micro-solar panels to replace fossil-fuel grid electricity.',
    cost: 200,
    dailyReduction: 1.5,
    category: 'energy',
    icon: '☀️'
  },
  {
    id: 'wind_turbine',
    name: 'Micro Wind Turbine',
    description: 'Erect a silent vertical-axis wind turbine for clean energy generation.',
    cost: 280,
    dailyReduction: 2.5,
    category: 'energy',
    icon: '🌀'
  },
  {
    id: 'water_restoration',
    name: 'Wetland Bio-Filter',
    description: 'Reintroduce marsh plants to filter runoff water and support aquatic ecosystems.',
    cost: 150,
    dailyReduction: 1.0,
    category: 'water',
    icon: '🪷'
  },
  {
    id: 'bike_lanes',
    name: 'Greenway Mobility Hub',
    description: 'Add protected bicycle lanes and zero-emission transit pathways.',
    cost: 180,
    dailyReduction: 1.3,
    category: 'transport',
    icon: '🚲'
  }
];

// Paris Climate Agreement Targets
// To limit warming to 1.5°C, individual daily carbon target should be around 5.0 kg CO2e.
// Global average is currently around 13.0 kg CO2e.
export const GLOBAL_CONSTANTS = {
  PARIS_DAILY_TARGET: 5.0,
  GLOBAL_DAILY_AVG: 13.0,
  SIMULATOR_2050_FACTORS: {
    tempRise: { label: 'Global Temperature Rise', min: 1.1, max: 4.2, unit: '°C' },
    seaLevel: { label: 'Sea Level Rise', min: 0.15, max: 1.1, unit: 'm' },
    extremeWeather: { label: 'Extreme Weather Incidents', min: 1.2, max: 4.8, unit: 'x frequency' }
  }
};
