# EmberWatch — Fire & Smoke Monitoring Website

A responsive, front-end-only dashboard prototype for the fire/smoke/temperature IoT project.

## Run it

1. Extract the project ZIP.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox).
3. The dashboard starts in **DEMO DATA** mode and updates every two seconds.
4. Use **Pause simulation** to pause the changing demo values.

No backend, database, package installation, or build step is needed to preview this first version.

## What's included

- Temperature, smoke and flame sensor cards
- Overall SAFE / WARNING / DANGER-style status presentation
- Recent trend chart
- Alert history
- AI assessment placeholder
- Responsive desktop and mobile layout

## Important limitations

- All readings are simulated. They do not come from your ESP32.
- The AI panel is a transparent rule-based demo indicator, **not a trained AI model and not an AI confidence score**.
- Thresholds in `app.js` are placeholders. Calibrate them for your exact sensor modules and test setup.
- This prototype is not a certified fire alarm and must not replace approved life-safety equipment.

## How we will connect the real system later

The intended data flow is:

`ESP32 -> USB Serial (or Wi-Fi/MQTT) -> Python backend -> pre-trained sensor model -> website`

The front-end can later receive real values from backend endpoints, for example:

- `GET /api/latest` — latest sensor values and model result
- `GET /api/history` — historical sensor readings and events
- `WebSocket /ws` — real-time updates

The Python backend will read the ESP32 serial stream, validate/normalize the sensor features expected by the chosen pre-trained model, run inference, and send readings plus the model's actual output to the website.

## Customization

Edit `app.js`:
- `LIMITS` contains demo-only warning thresholds.
- `generateDemoReading()` generates simulated values. Replace this later with backend-fed values.
- `evaluateCondition()` controls the demo status banner. Replace/augment this with validated backend status and model output.

Edit `styles.css` to change the visual theme.
