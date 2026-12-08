# Investigations and Required Practicals

All six investigations use one shell (`js/labs/investigation.js`) with eleven stages:

1. **Objective**: aim, equipment, safety and ethics, spec refs.
2. **Prediction**: a choice plus a free-text reason, saved but not marked.
3. **Variables**: classify as IV, DV or CV; checked.
4. **Method**: reorder the steps with keyboard-accessible ▲/▼ buttons; checked against the model order.
5. **Experiment**: an interactive apparatus generates readings from the model with realistic noise. At least 6–10 readings are needed before continuing.
6. **Results table**: repeats, means and ranges. Possible anomalies are flagged ⚠ and can be excluded from the mean.
7. **Calculations**: worked from the learner's own data, with worked solutions.
8. **Graph**: means plotted on a canvas, with a best-fit line or curve and a text description of the data.
9. **Conclusion**: choose the best-supported conclusion, with feedback.
10. **Evaluation**: judge each statement valid or invalid, with a reason for each, plus a free-text improvement.
11. **Feedback**: summary, key points, and save to the field journal.

Every screen states **“Simulated data — not real measurements.”** The investigations complement hands-on practical work and do not replace it.

| # | Investigation | Spec | Tier / course | URL | Apparatus and data |
|---|---|---|---|---|---|
| 1 | **RP6**: light intensity and photosynthesis (pondweed) | 4.4.1.2 | Both tiers; inverse-square calculation is HT | `?practical=rp6` | Lamp distance 5–50 cm on a ruler; gas syringe or bubble counting; optional heat shield and NaHCO₃. Removing the heat shield warms the water; removing NaHCO₃ lets CO₂ deplete. Rate follows the inverse square law and plateaus close to the lamp. |
| 2 | **RP8**: light and seedling growth | 4.5.4.1 | Both tiers, **Biology only** | `?practical=rp8` | 10 cress seedlings per dish grown with `tropism.js` for 48 h in one of four conditions: one-sided light, all-round light, dark, or on its side in the dark. Records mean tip angle and length; dark-grown seedlings are etiolated. |
| 3 | Potometer: an environmental factor and water uptake | 4.2.3.2 | Both | `?practical=potometer` | Choose the factor (air movement, temperature, humidity or light). The bubble moves along a mm scale in 5 minutes, and a reservoir tap resets it. Calculations: rate in mm/min, and (HT) volume by πr²·d. |
| 4 | Stomatal density, upper vs lower surface | 4.2.3.1, 4.2.3.2, 4.1.1.5 | Both | `?practical=stomata` | A ×400 microscope field (diameter 0.4 mm, area 0.126 mm²) with procedurally placed stomata. The learner clicks each stoma to count, or uses “Count for me”. Calculations: field-of-view area, lower : upper ratio, magnification. |
| 5 | Interacting limiting factors | 4.4.1.2 | **HT** | `?practical=limiting` | Leaf discs with an oxygen sensor. Light 0–100 at 200, 400 or 1000 ppm CO₂ and 15, 25 or 35 °C; series are plotted on the same axes. |
| 6 | Greenhouse optimisation | 4.4.1.2 | **HT** | `?practical=greenhouseInv` | Weekly profit against CO₂ target in winter and summer (`greenhouse.js`). Shows diminishing returns, and losses in winter when light is limiting. |

The free-play greenhouse optimiser (`?lab=greenhouse`) lets learners set lighting, heating, CO₂ and ventilation together.
