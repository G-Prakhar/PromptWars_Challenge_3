# PromptWars_Challenge_3

# TerraPulse

TerraPulse is an interactive Carbon Footprint Awareness and Reduction Platform. It gamifies and tracks personal carbon footprints through a live **Personal Biosphere** (procedurally generated HTML5 Canvas globe) and a **Double-Entry Carbon Ledger**.

## 🚀 Features

- **Personal Biosphere**: A self-rotating, interactive Canvas-based globe that changes dynamically based on lifestyle health.
- **Double-Entry Ledger**: Log emissions (expenses) against your baseline allowance and positive offsets (income).
- **Gamified Quests**: Accept real-world eco-challenges to earn credit points and offset carbon.
- **Upgrades Market**: Buy upgrades (like Wind Turbines, Solar Arrays, or Forests) to visually decorate your biosphere and deduct carbon daily.
- **2050 Climate Simulator**: Project climate effects if a percentage of the population adopted your footprint.
- **Visual Analytics**: Interactive SVG and HTML/CSS charts showing target usage and category breakdowns.

## 📂 Project Structure

- `index.html`: The main single-page application structure and layout.
- `styles.css`: Sleek glassmorphism visual styling and custom keyframe animations.
- `app.js`: Application state controller, ledger logs, charts, and slider bindings.
- `biosphere.js`: Canvas rendering logic for the 3D-like rotating sphere and procedural upgrades.
- `data.js`: Carbon coefficients, quests list, upgrades list, and climate constants.

## 💻 How to Run

Since the application uses standard JavaScript ES Modules, it requires a web server to resolve local files.

1. **Option A: Python HTTP Server (Recommended)**
   Open a terminal in the project directory and run:
   ```bash
   python -m http.server 8080
