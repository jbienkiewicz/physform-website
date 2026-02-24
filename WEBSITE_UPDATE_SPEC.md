# PhysForm Website Update Spec
## For NVIDIA Inception / NVentures Readiness
**Date:** 2026-02-23

## Current State
- Clean, minimal site at physform.com
- Good: Toggle demo, validation stats, stack diagram
- Missing: Narrative layer, "why now", founder story

## Target Outcome
Transform from "here's what we built" → "here's the category we're creating"

---

## SECTION 1: New Hero Section (Replace/Enhance Current)

### Concept
Dark background with animated building floorplan showing physics heatmap overlay.
Slow pulse animation. Optional geometry/physics toggle.

### Copy
```
The training data layer for indoor spatial AI.

Indoor robots are blind to physics. WiFi dies behind concrete. 
Floors change friction. Sound carries through HVAC.

We encoded building physics from engineering standards 
into synthetic training environments. At scale.
```

### Stats Bar (below hero)
```
89 materials | 11 physics channels | 19 archetypes | 56,000+ lines shipped
```

---

## SECTION 2: "Why Now?" (NEW - Add after hero)

### Header
"Indoor spatial AI is emerging. The physics layer is missing."

### Copy
```
Outdoor AI has ImageNet, KITTI, Waymo Open.
Indoor AI has nothing.

• No physics-labeled indoor datasets
• No standard materials database  
• No RF/thermal/acoustic training data
• No indoor world models

But the need is exploding:

• Humanoids entering factories (Figure, 1X, Tesla Bot)
• Robots in hospitals, warehouses, homes
• Foundation models moving from words to worlds
• Digital twins need physics accuracy

Indoor AI breaks because buildings are physics-rich environments.
We built the missing layer.
```

### Visual
Timeline or trend lines showing: Humanoids, Indoor Robots, World Models, Digital Twins all converging on "2025-2027"

---

## SECTION 3: Physics Channels Grid (NEW - Add to "How it works")

### Visual Grid (3x4 or similar)
```
┌─────────────────┬─────────────────┬─────────────────┐
│ RF Permittivity │ RF Conductivity │ RF Penetration  │
│     ITU-R       │     ITU-R       │     ITU-R       │
├─────────────────┼─────────────────┼─────────────────┤
│ Thermal Cond.   │ Thermal Resist. │ Specific Heat   │
│    ASHRAE       │    ASHRAE       │    ASHRAE       │
├─────────────────┼─────────────────┼─────────────────┤
│    Density      │ Friction Static │ Friction Dyn.   │
│     ASTM        │   Engineering   │   Engineering   │
├─────────────────┼─────────────────┼─────────────────┤
│   Acoustic Abs. │ LIDAR Reflect.  │                 │
│   ASTM C423     │    Measured     │                 │
└─────────────────┴─────────────────┴─────────────────┘
```

### Badge Below Grid
"Built on engineering standards: ASHRAE • ITU-R • ASTM"

---

## SECTION 4: Platform Logos (Enhance existing)

### Add Visual Logos
- NVIDIA Isaac Sim (green accent)
- Unity
- Unreal Engine  
- ROS2
- MATLAB (optional)

### Copy
"One physics standard. Every major simulation platform."

---

## SECTION 5: Founder Story (NEW - Add before CTA)

### Header
"Built by someone who lived in both worlds."

### Copy
```
PhysForm exists because architectural data consistently failed in simulation.

I'm a licensed architect who spent 10 years at MathWorks building simulation 
tools — working on real estate projects, collaborating across engineering teams, 
and trying to bridge the gap between buildings and simulation.

Eventually I realized: the whole industry needs physics-labeled indoor environments. 
Not just MathWorks. Not just one platform. Everyone building indoor AI.

So I built it.

— Jake Bienkiewicz
   Licensed Architect (MA) | 10 years MathWorks | Founder, PhysForm
```

---

## SECTION 6: Update Validation Stats

### Current
- r = 0.74 ✓ (keep)
- p < 0.001
- +1.4% RF signal
- 1,000 paths, 20 buildings

### Updated (Comprehensive Validation)
- r = 0.74 ✓
- p < 0.000001 (update)
- +0.93 dBm signal advantage (update)
- 200 training runs, 100 paired evals (update)
- 72/100 physics wins (add)
- Cohen's d = 0.60 (add)

### Copy Update
```
"Physics-trained agents maintain +0.93 dBm better signal.
p < 0.000001 • Cohen's d = 0.60 • Physics wins 72/100 building pairs"
```

---

## SECTION 7: Enhanced Stack Diagram

### Current
Good, keep the layered stack visual

### Add
Highlight "Building Physics" row with PhysForm branding
Add note: "The layer NVIDIA doesn't have yet."

---

## IMPLEMENTATION NOTES

### File Structure
- Main file: `src/App.jsx`
- Backup: `src/App.jsx.backup-2026-02-23`
- Styles: Inline (current pattern) or `src/index.css`

### Design System (Current)
- Dark sections: #111 background
- Light sections: #fafafa or white
- Accent: #22c55e (green for validation)
- Text: #fff (dark bg), #111 (light bg), #666/#888 (secondary)
- Font: system-ui
- Max-width: 1100px centered

### Component Order (Proposed)
1. Navigation (existing)
2. Hero (enhanced)
3. Stats bar (new)
4. "Why Now?" section (new)
5. Geometry vs Physics toggle (existing, keep)
6. Physics Channels grid (new)
7. How it works (existing, keep)
8. Validation (updated stats)
9. Stack diagram (existing, enhanced)
10. Platform logos (enhanced)
11. Founder story (new)
12. CTA (existing)
13. Footer (existing)

---

## HOLDOUT RESULTS (Pending)

When holdout completes, also update:
- Add "Generalizes to unseen buildings" claim if results are positive
- Update stats if holdout shows different numbers

---

## SUCCESS CRITERIA

An NVIDIA reviewer should:
1. Immediately understand the category (indoor physics for AI)
2. See the "why now" market timing
3. Trust the technical depth (standards, stats, platforms)
4. Connect with the founder story
5. Want to click "Get Started" or email

Target: Go from 9.2/10 → 9.7/10 Inception readiness
