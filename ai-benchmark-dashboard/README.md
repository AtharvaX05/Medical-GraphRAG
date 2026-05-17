# AI Benchmark Dashboard

A lightweight, pure vanilla HTML/CSS/JavaScript dashboard for benchmarking AI pipelines. Compare LLM, Basic RAG, and GraphRAG performance metrics in real-time.

## 🎯 Features

### Dashboard Page
- **Three Pipeline Cards**: LLM (Baseline), Basic RAG (Retrieval-Augmented), GraphRAG (Advanced)
- **Interactive Query Interface**: Send queries and get instant responses
- **Real-time Metrics Display**: 
  - Prompt Tokens
  - Completion Tokens
  - Total Tokens
  - Response Time
  - Cost
  - Accuracy Score
- **Key Insights Section**: 
  - Token Reduction (37%)
  - Response Time Improvement (48%)
  - Accuracy Improvement (27%)
  - Cost Efficiency (2.3x)

### Analytics Page
- **Token Analytics Chart**: Line chart comparing token usage across pipelines
- **Latency Analytics Chart**: Bar chart showing response times
- **Cost Comparison Chart**: Doughnut chart visualizing cost differences
- **Accuracy Metrics**: Progress bars showing accuracy percentages

### UI/UX
- 🎨 Glassmorphism design with backdrop blur effects
- ✨ Smooth page transitions and animations
- 📱 Fully responsive (desktop, tablet, mobile)
- 🌈 Gradient backgrounds and glowing effects
- 🚀 Instant page navigation with no reload

## 📁 Project Structure

```
ai-benchmark-dashboard/
├── index.html          # Main HTML structure (complete UI)
├── styles.css          # All styling (3000+ lines, responsive design)
├── app.js              # Pure JavaScript logic (400+ lines)
└── README.md           # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.6+ (or any HTTP server)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- **No Node.js, npm, or build tools required!**

### Run the Application

#### Option 1: Python HTTP Server (Recommended)
```bash
cd path/to/ai-benchmark-dashboard
python -m http.server 5173
```
Then open: **http://localhost:5173/**

#### Option 2: Node.js http-server
```bash
cd path/to/ai-benchmark-dashboard
npx http-server -p 5173
```

#### Option 3: PHP Built-in Server
```bash
cd path/to/ai-benchmark-dashboard
php -S localhost:5173
```

#### Option 4: Open Directly
Simply double-click `index.html` in your file explorer (limited functionality)

## 🛠️ Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Flexbox, Grid, Animations, Gradients
- **Vanilla JavaScript**: No frameworks or libraries
- **Chart.js**: Analytics charts (loaded from CDN)

## 💻 How It Works

### Current Mode (Mock Data)
The application currently uses mock data for demonstration. When you:
1. Click "Send" on a query → Response displays with typewriter effect
2. Navigate to "Analytics" → Charts render with sample data
3. Metrics update automatically with hardcoded values

### Features in Action

**Dashboard Page**:
- Enter a query in any pipeline card
- Press Enter or click "Send"
- Response appears with streaming effect
- Metrics populate automatically
- Switch between pipelines to compare

**Analytics Page**:
- View performance trends across multiple queries
- Analyze token usage patterns
- Compare latency and costs
- Monitor accuracy improvements

**Navigation**:
- Click nav links to switch between Dashboard and Analytics
- Active page is highlighted
- Smooth fade-in/out transitions

## 🔌 Backend Integration

This frontend is designed to connect to a backend API. To enable real data:

### Backend Endpoints to Implement

#### 1. **Query Execution** 
```
POST /api/benchmark/query
```
**Request:**
```json
{
  "pipeline": "llm|basicRag|graphRag",
  "query": "user's question here"
}
```
**Response:**
```json
{
  "response": "AI generated response text",
  "metrics": {
    "promptTokens": 150,
    "completionTokens": 45,
    "totalTokens": 195,
    "responseTime": 2.3,
    "cost": 0.024,
    "accuracy": 0.75,
    "bertScore": 0.82,
    "judgeVerdict": "Limited"
  }
}
```

#### 2. **Token Analytics**
```
GET /api/analytics/tokens
```
**Response:**
```json
[
  {
    "query": "Hypertension Management",
    "llm": 195,
    "basicRag": 158,
    "graphRag": 137
  },
  ...
]
```

#### 3. **Latency Analytics**
```
GET /api/analytics/latency
```
**Response:**
```json
[
  { "pipeline": "LLM Only", "time": 2.3 },
  { "pipeline": "Basic RAG", "time": 1.8 },
  { "pipeline": "GraphRAG", "time": 1.2 }
]
```

#### 4. **Cost Analytics**
```
GET /api/analytics/cost
```
**Response:**
```json
[
  { "name": "LLM Only", "value": 0.024 },
  { "name": "Basic RAG", "value": 0.018 },
  { "name": "GraphRAG", "value": 0.015 }
]
```

### Integration Steps

1. **Locate integration points** in `app.js`:
   - Search for `"BACKEND INTEGRATION"` comments
   - Found in `sendQuery()` function (line ~40)
   - Found in `initCharts()` function (line ~100)

2. **Replace mock data** with API calls:
   ```javascript
   // Current (mock):
   const data = mockBenchmarkData[pipeline];
   
   // Replace with:
   const response = await fetch('/api/benchmark/query', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ pipeline, query })
   });
   const data = await response.json();
   ```

3. **Update analytics data**:
   ```javascript
   // Fetch from backend instead of mock data
   const tokenData = await fetch('/api/analytics/tokens').then(r => r.json());
   const latencyData = await fetch('/api/analytics/latency').then(r => r.json());
   const costData = await fetch('/api/analytics/cost').then(r => r.json());
   ```

## 📊 Data Flow

```
User Input (Query)
    ↓
sendQuery() function
    ↓
[BACKEND CALL] POST /api/benchmark/query
    ↓
Receive Response + Metrics
    ↓
Display Response (typewriter effect)
    ↓
Update Metrics Display
    ↓
User sees results
```

```
Analytics Page Load
    ↓
initCharts() function
    ↓
[BACKEND CALLS] Fetch all analytics data
    ↓
Chart.js renders visualizations
    ↓
Display token, latency, cost, and accuracy charts
```

## 🎨 Customization

### Change Colors
Edit `styles.css`:
```css
/* Main gradient colors */
background: linear-gradient(45deg, #00ffff, #ff00ff, #8000ff);

/* Pipeline card border colors */
.llm-card { border-top: 3px solid #666; }
.rag-card { border-top: 3px solid #ffa500; }
.graphrag-card { border-top: 3px solid #00ff00; }
```

### Modify Layout
- **Dashboard grid**: `styles.css` line ~320 (`.dashboard-grid`)
- **Analytics grid**: `styles.css` line ~570 (`.analytics-grid`)
- **Metrics grid**: `styles.css` line ~360 (`.metrics-grid`)

### Update Mock Data
Edit `app.js` for testing without backend:
```javascript
const mockBenchmarkData = {
  llm: { response: "...", metrics: {...} },
  basicRag: { response: "...", metrics: {...} },
  graphRag: { response: "...", metrics: {...} }
};
```

## 📱 Responsive Design

- **Desktop** (1200px+): Full 3-column layout
- **Tablet** (768px-1199px): 2-column layout
- **Mobile** (< 768px): Single column, stacked layout

All breakpoints use CSS media queries for automatic adjustment.

## 🔧 Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 File Sizes

- `index.html`: ~15 KB
- `styles.css`: ~30 KB
- `app.js`: ~15 KB
- **Total**: ~60 KB (extremely lightweight)

## 🚀 Performance

- **No build step required** - instant deployment
- **Zero npm dependencies** - no security vulnerabilities
- **Fast load times** - minimal CSS/JS
- **Smooth animations** - CSS-based (hardware accelerated)
- **Responsive charts** - Chart.js from CDN

## 🐛 Troubleshooting

### Charts not showing?
- Make sure you're on the Analytics page
- Check browser console for errors (F12)
- Verify Chart.js CDN is accessible

### Styling looks broken?
- Clear browser cache (Ctrl+Shift+Delete)
- Check if `styles.css` is loading (F12 → Network tab)
- Ensure all 3 files are in the same directory

### Query input not working?
- Check browser console for JavaScript errors
- Ensure `app.js` is loaded (F12 → Sources tab)
- Try refreshing the page

## 📄 License

MIT License - Feel free to use and modify

## 🤝 Contributing

This is a frontend template ready for backend integration. To contribute:
1. Improve UI/UX
2. Add new analytics visualizations
3. Optimize performance
4. Enhance mobile experience

## ✨ Future Enhancements

- [ ] Dark/Light theme toggle
- [ ] Export analytics as PDF/CSV
- [ ] Real-time WebSocket updates
- [ ] User authentication
- [ ] Query history and bookmarks
- [ ] Advanced filtering and sorting
- [ ] Custom date range selection
- [ ] Comparative analysis views

---

**Created**: May 2026  
**Status**: Ready for backend integration  
**Contact**: For backend integration questions, check the "Backend Integration" section above.
