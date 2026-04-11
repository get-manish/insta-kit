<div align="center">
  <h1>📸 Insta-Kit</h1>
  <p><strong>A secure, high-performance web dashboard for bulk-managing, extracting, and exploring your Instagram Direct Messages.</strong></p>
  <br />
</div>

## 🎯 2. Problem Statement
Managing deep, multi-year conversation histories on Instagram native clients is notoriously difficult. Finding old media links, saving disappearing voice notes, or bulk-unsending messages requires tedious manual scrolling and is often bottlenecked by the browser DOM crashing.

**Insta-Kit** solves this by providing a hyper-optimized headless client that safely strips out text bloat, extracts raw media (Voice, Reels, Images, Links), and allows deeply paginated filtering without triggering Instagram's security checkpoints.

---

## 🚀 3. Solution Overview
Insta-Kit acts as a secure local proxy connecting to your active Instagram web session. It algorithmically fetches your entire inbox, allowing you to selectively jump into any thread history. 

By leveraging **chunk rendering** and **asynchronous lock sweeps**, it can extract thousands of interactive media items from deep within a thread while securely bypassing rate limits via stealth relay nodes.

---

## 🏗️ 4. Architecture Overview
The system implements a decoupled client-proxy architecture:
- **Client (Browser)**: A Next.js 14 React environment running a highly responsive UI with decoupled presentation logic using `React.memo` and `useMemo` for sub-millisecond visual updates.
- **Proxy Relay (Next.js Edge)**: Secure `/api/proxy/*` endpoints that format the user's `session_id` into headless network requests mirroring genuine Instagram Web API graphs.
- **Data Flow**: `Client` → requests thread IDs → `Proxy` → proxies to `i.instagram.com` → returns minimal JSON to `Client` → recursive hydration safely populates UI arrays.

> **Diagram**:
> `[ Local Browser ] <--> [ Next.js Internal API Route Proxy ] <--> [ Instagram GraphQL Servers ]`

---

## ⚙️ 5. Tech Stack

### Frontend
- **React 18** (UI rendering engine)
- **Next.js 14** (App Router, Dynamic Routing `[[...threadId]]`)
- **Tailwind CSS** (Utility-first atomic styling toolkit)
- **Lucide React** (Vector iconography)

### Backend / Proxy
- **Next.js Route Handlers** (Serverless local edge execution)
- **Node.js HTTP Fetch API** 

### Tools
- **TypeScript** (Strict application typing)
- **ESLint & Prettier** 

---

## ✨ 6. Features
- **Strict Media Categorization**: Instantly sort chat histories into Voice/Photos, IG Reels, or URLs natively.
- **Dynamic Thread Routing**: Deep-link to specific conversations (e.g., `/dashboard/12345678`), allowing seamless state preservation using `window.history.pushState`.
- **Bulk Unsending Engine**: Select massive arrays of sent media and iterate a quiet background deletion queue safely.
- **Micro-Render Limits**: Dynamically slices 50,000+ interactions into chunks of 30 items to actively prevent browser Memory Leaks.
- **Cross-Scraping Data Protection**: Implements `useRef` locks internally to enforce safe aborts when rapid-clicking between threads.

---

## 📂 7. Project Structure
```text
/src
  /app
    /api/proxy      # Server-side proxy endpoints protecting CORS
    /dashboard      # Dynamic Route wrapper for specific Thread IDs
    globals.css     # Global theme configuration
  /components
    /dashboard      # UI Segments (Sidebar, MediaGrid, MediaItem, Viewer)
    /ui             # Reusable primitive components (Dialog, Buttons)
  /utils            # Core extraction formats & pure functions
  /types            # Strict TypeScript models mapping API inputs
```

---

## 🛠️ 8. Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/insta-kit.git
   cd insta-kit
   ```

2. **Install dependancies**
   ```bash
   npm install
   ```

3. **Run the local development server**
   ```bash
   npm run dev
   ```
*(No critical ENV variables required; relies entirely on local storage DOM injection).*

---

## ▶️ 9. Usage
1. Open up `http://localhost:3000`
2. Enter your raw Instagram `session_id` cookie via the connection login flow.
3. The server natively syncs your inbox. Click any chat on the **Sidebar**.
4. The system automatically scrapes up to 1000 iteration blocks of media and securely injects them into your local dashboard.

---

## 🔌 10. API Documentation (Internal Next.js Proxies)

### **Fetch Thread Data**
Endpoint proxying the official IG history node.
- **POST** `/api/proxy/thread`
- **Payload:**
  ```json
  {
    "sessionId": "session_hash...",
    "threadId": "3402823668417...",
    "cursor": "past_cursor_hash"
  }
  ```
- **Response Format:**
  `{ status: "ok", items: [...], has_older: true, oldest_cursor: "xyz..." }`

---

## 🔄 11. Workflow / Data Flow
1. User supplies `session_id`.
2. Next.js App routes user to `/dashboard` implicitly loading the `fetchInbox` API.
3. Sidebar populates. User selects Thread A.
4. Client triggers URL pseudo-update (`pushState`).
5. Client issues synchronous lock sweep (`setMedia([])`).
6. `while` loop aggressively recursively calls `/proxy/thread` until cursor runs out or `useRef` lock terminates the loop.

---

## 🧪 12. Testing
Currently scaling manual E2E browser tests to ensure memory boundaries. *Integration tools pending integration.*
```bash
# Future implementation target
npm run test:e2e
```

---

## 📊 13. Performance & Optimization
- **`useMemo` Sorting Algorithm:** The Sidebar aggressively caches inbox sorting algorithms avoiding redundant iterations on keystrokes.
- **`React.memo` Matrixing:** Individual Media Items reject prop-drilling redraws structurally using target-specific comparisons on `media.id`.
- **Render Capping (`renderLimit`)**: Renders items inside DOM specifically 30 units at a time via "Load More" arrays rather than 5,000 blocks.

---

## 🔐 14. Security Considerations
- **No Database Footprint**: Insta-Kit purposefully *does not write* personal DMs into a database. All payloads sit in your local runtime memory and expire immediately upon refresh.
- **No Third Party Callbacks**: Credentials (`session_id`) are never forwarded anywhere outside of `i.instagram.com`.
- **Automatic Failsafe Tripwires**: If Instagram issues a warning `Checkpoint` status flag indicating bot suspicion, the loop collapses itself immediately and deletes your cookie.

---

## 📦 15. Deployment
Deployable efficiently on Vercel as it relies natively on Next.js Route Edge architectures.
```bash
npm run build
npm run start
```
*Platform target:* Vercel / Netlify / Self-Hosted Node.js

---

## 🧠 16. Key Concepts Explained
- **Dynamic Client Routing (`[[...threadId]]`)**: Next.js optional-catch-all routing parameter that allows linking directly into the application dynamically without server-binding conflicts.
- **Synchronous Thread Locks**: Implementing `useRef` in active promise iteration blocks to stop the React engine from creating overlapping API cascades during aggressive state hopping.

---

## 🚧 17. Limitations
- Heavily reliant on Instagram's internal Web API structures which are subject to unofficial mutation or deprecations.
- Checkpoints will trigger if bulk-unsending commands run too frequently in tiny time windows.

---

## 🔮 18. Future Improvements
- Imparting custom caching delays for automated "unsends" using math variance logic.
- Service Workers (PWA) to allow background sync downloads of photo matrices locally.
- WebSockets for natively detecting read/receipt metadata incoming.

---

## 👥 19. Contributors
- Developed collaboratively as part of an Advanced Agentic Coding session via **Google Deepmind team (Antigravity)**.

---

## 📜 20. License
*MIT License*

---

## 🙌 21. Acknowledgements
Based on investigations into robust local client architecture scaling.

---

## ⭐ 22. Quick Start Summary
*TL;DR: Insta-Kit takes your existing IG web session cookie, acts as a headless proxy fetching thousands of nested DMs instantaneously, rips out formatting to showcase pure photos/reels/URLs, and enables safe bulk actions away from traditional browser freezing.*
> 1. `git clone` > 2. `npm install` > 3. `npm run dev` > 4. Input Session!