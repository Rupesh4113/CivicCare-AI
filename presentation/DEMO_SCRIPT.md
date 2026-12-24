# CivicCare AI — 3-Minute Competition Demo Script

1. **Opening (0:00–0:30) — Landing Page (`/`)**
   - Show the headline: *"Your City. Your Voice. Your Impact."*
   - Highlight the core message: *"CivicCare AI doesn't just help citizens report problems. It helps communities understand, prioritize and measure the changes that make their cities better."*
   - Switch the navbar language to **Arabic (`العربية`)** to demonstrate instant RTL layout flipping, then switch back or to **Hindi / Urdu / Malayalam / Filipino**.

2. **Live Multilingual Reporting (0:30–1:30) — `/report`**
   - Upload a sample road pothole photo (or enter an Arabic/English description near Al Karama Metro).
   - Click **Analyze with CivicCare AI**: point out the explainable AI output (Category, Severity, Confidence, Visible Evidence, and honest AI Limitations notice).
   - Show the **Duplicate Detection** alert: explain how citizens can corroborate an existing report (+1) instead of creating clutter.
   - Pin the location on the **OpenStreetMap Dubai map**, submit, and show the generated `CC-DXB-2026-...` ID + **Dubai RTA (8009090)** / **Dubai Municipality (800900)** referral card with **Copy Summary** and **Open Official Channel**.

3. **Community Impact Dashboard (1:30–2:15) — `/dashboard`**
   - Show the interactive Leaflet map with **Heatmap Clusters** toggled ON.
   - Point out the strict separation of **1. Verified Outcomes (Live)**, **2. Estimated Potential Benefits**, and **3. Demonstration Data**.

4. **Admin Moderation & Transparency (2:15–3:00) — `/admin` & `/transparency`**
   - Briefly show `/admin` (protected by RBAC) where moderators review low-confidence/critical reports, export CSV, and reset demo data.
   - Close on `/transparency` emphasizing open-source GPL-3.0 architecture, privacy-first design, and global city scalability.
