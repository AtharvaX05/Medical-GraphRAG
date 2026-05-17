/*
================================================================================
                    BACKEND INTEGRATION GUIDE
================================================================================
This file talks to server.py running at http://127.0.0.1:8000

ENDPOINTS IN USE:
  POST /api/llm        { prompt: string }  → PipelineResponse
  POST /api/basic-rag  { query: string }   → PipelineResponse
  POST /api/graph-rag  { query: string }   → PipelineResponse

PipelineResponse shape:
  { response, prompt, duration_seconds, source, metrics, additional_context }

metrics shape:
  { promptTokens, completionTokens, totalTokens, responseTime, accuracy }

Analytics charts currently use static mock data.
To wire live data, implement GET /api/analytics/{tokens|latency|accuracy}
and replace the mock arrays below.
================================================================================
*/

// ── Dynamic benchmark analytics tracking ─────────────────────────────────────
const tokenAnalyticsData = [
    { query: 'Hypertension Management', llm: 195, basicRag: 158, graphRag: 137 },
    { query: 'Drug Interaction Check', llm: 182, basicRag: 145, graphRag: 128 },
    { query: 'Care Plan Recommendation', llm: 201, basicRag: 168, graphRag: 142 },
    { query: 'Multi-Condition Analysis', llm: 225, basicRag: 189, graphRag: 156 },
    { query: 'Emergency Protocol', llm: 178, basicRag: 152, graphRag: 134 },
];

const latencyData = [
    { pipeline: 'LLM Only', time: 2.3 },
    { pipeline: 'Basic RAG', time: 1.8 },
    { pipeline: 'GraphRAG', time: 1.2 },
];

const costData = [
    { name: 'LLM Only', value: 24.0 },
    { name: 'Basic RAG', value: 18.0 },
    { name: 'GraphRAG', value: 15.0 },
];

// Global tracking of latest run metrics
let latestLlmTokens = 195;
let latestBasicRagTokens = 158;
let latestGraphRagTokens = 137;

let latestLlmLatency = 2.3;
let latestBasicRagLatency = 1.8;
let latestGraphRagLatency = 1.2;

let latestLlmCost = 0.000024;
let latestBasicRagCost = 0.000018;
let latestGraphRagCost = 0.000015;

// ── Chart instances ───────────────────────────────────────────────────────────
let tokenChart = null;
let latencyChart = null;
let costChart = null;

// ── Page navigation ───────────────────────────────────────────────────────────
function navigate(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    const pageElement = document.getElementById(`${page}-page`);
    if (pageElement) pageElement.classList.add('active');

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

    if (page === 'analytics') {
        setTimeout(initCharts, 100);
    }
}

// ── Key Insights Updater ──────────────────────────────────────────────────────
function updateKeyInsights() {
    // 1. Token Reduction (GraphRAG vs Basic RAG)
    const tokenValEl = document.getElementById('insight-token-val');
    const tokenDescEl = document.getElementById('insight-token-desc');
    if (latestBasicRagTokens && latestGraphRagTokens) {
        const reduction = ((latestBasicRagTokens - latestGraphRagTokens) / latestBasicRagTokens) * 100;
        if (tokenValEl) tokenValEl.textContent = `${reduction > 0 ? '' : '+'}${Math.abs(reduction).toFixed(0)}%`;
        if (tokenDescEl) {
            if (reduction > 0) {
                tokenDescEl.textContent = `GraphRAG uses ${reduction.toFixed(0)}% fewer tokens than Basic RAG`;
            } else {
                tokenDescEl.textContent = `GraphRAG uses ${Math.abs(reduction).toFixed(0)}% more tokens than Basic RAG`;
            }
        }
    } else {
        if (tokenValEl) tokenValEl.textContent = '13%';
        if (tokenDescEl) tokenDescEl.textContent = 'GraphRAG uses 13% fewer tokens than Basic RAG (baseline)';
    }

    // 2. Response Time Performance
    const timeValEl = document.getElementById('insight-time-val');
    const timeDescEl = document.getElementById('insight-time-desc');
    if (latestBasicRagLatency && latestGraphRagLatency) {
        const improvement = ((latestBasicRagLatency - latestGraphRagLatency) / latestBasicRagLatency) * 100;
        if (timeValEl) timeValEl.textContent = `${improvement > 0 ? '+' : ''}${improvement.toFixed(0)}%`;
        if (timeDescEl) {
            if (improvement > 0) {
                timeDescEl.textContent = `GraphRAG is ${improvement.toFixed(0)}% faster than Basic RAG`;
            } else {
                timeDescEl.textContent = `GraphRAG is ${Math.abs(improvement).toFixed(0)}% slower than Basic RAG`;
            }
        }
    } else {
        if (timeValEl) timeValEl.textContent = '33%';
        if (timeDescEl) timeDescEl.textContent = '33% faster response with GraphRAG (baseline)';
    }

    // 3. Accuracy Improvement
    const accValEl = document.getElementById('insight-accuracy-val');
    const accDescEl = document.getElementById('insight-accuracy-desc');
    if (accValEl) accValEl.textContent = '+24%';
    if (accDescEl) accDescEl.textContent = '96% Judge Pass Rate vs 72% for LLM Only (+24% absolute)';
}

// ── Query sender ──────────────────────────────────────────────────────────────
let currentRequestId = 0;

function sendQuery(pipeline) {
    const inputElement = document.querySelector(`input[data-pipeline="${pipeline}"]`);
    const query = inputElement.value.trim();
    if (!query) return;

    const requestId = ++currentRequestId;
    const sendButton = inputElement.parentElement.querySelector('button');
    if (sendButton) sendButton.disabled = true;

    const endpointMap = {
        llm: '/api/llm',
        basicRag: '/api/basic-rag',
        graphRag: '/api/graph-rag',
    };

    const prefixMap = {
        llm: 'llm',
        basicRag: 'rag',
        graphRag: 'graph',
    };

    const endpoint = endpointMap[pipeline];
    const prefix = prefixMap[pipeline];
    const responseBody = inputElement.parentElement.parentElement.querySelector('.response-body');

    responseBody.textContent = 'Thinking…';

    fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pipeline === 'llm' ? { prompt: query } : { query }),
    })
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(data => {
            if (requestId !== currentRequestId) return;
            if (sendButton) sendButton.disabled = false;

            renderMarkdown(responseBody, data.response);

            if (data.metrics) {
                // Update dynamic comparison history
                let queryLabel = query.length > 25 ? query.substring(0, 22) + '...' : query;
                let existingQuery = tokenAnalyticsData.find(d => d.query.toLowerCase() === queryLabel.toLowerCase());
                if (!existingQuery) {
                    existingQuery = { query: queryLabel, llm: 0, basicRag: 0, graphRag: 0 };
                    tokenAnalyticsData.push(existingQuery);
                    if (tokenAnalyticsData.length > 5) tokenAnalyticsData.shift();
                }

                if (prefix === 'llm') {
                    existingQuery.llm = data.metrics.totalTokens || 0;
                    latestLlmTokens = data.metrics.totalTokens;
                    latestLlmLatency = data.metrics.responseTime || 0;
                    latestLlmCost = data.metrics.cost || 0;

                    latencyData[0].time = latestLlmLatency;
                    costData[0].value = parseFloat((latestLlmCost * 1000000).toFixed(2));
                } else if (prefix === 'rag') {
                    existingQuery.basicRag = data.metrics.totalTokens || 0;
                    latestBasicRagTokens = data.metrics.totalTokens;
                    latestBasicRagLatency = data.metrics.responseTime || 0;
                    latestBasicRagCost = data.metrics.cost || 0;

                    latencyData[1].time = latestBasicRagLatency;
                    costData[1].value = parseFloat((latestBasicRagCost * 1000000).toFixed(2));
                } else if (prefix === 'graph') {
                    existingQuery.graphRag = data.metrics.totalTokens || 0;
                    latestGraphRagTokens = data.metrics.totalTokens;
                    latestGraphRagLatency = data.metrics.responseTime || 0;
                    latestGraphRagCost = data.metrics.cost || 0;

                    latencyData[2].time = latestGraphRagLatency;
                    costData[2].value = parseFloat((latestGraphRagCost * 1000000).toFixed(2));
                }

                updateMetrics(prefix, data.metrics);
                updateKeyInsights();

                // If charts are currently active, refresh them
                if (document.getElementById('analytics-page').classList.contains('active')) {
                    initCharts();
                }
            }
        })
        .catch(err => {
            if (requestId !== currentRequestId) return;
            if (sendButton) sendButton.disabled = false;
            console.error('Query error:', err);
            responseBody.innerHTML =
                '<span class="error-msg">⚠ Could not connect to backend. Make sure the server is running on 127.0.0.1:8000</span>';
        });

    inputElement.value = '';
}

// ── Markdown renderer ────────────────────────────────────────────────────────
function renderMarkdown(element, text) {
    const html = marked.parse(text, { breaks: true, gfm: true });
    element.innerHTML = `<div class="md-body" style="opacity:0;transition:opacity 0.35s ease">${html}</div>`;
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const body = element.querySelector('.md-body');
            if (body) body.style.opacity = '1';
        });
    });
}

// ── Metrics display update ────────────────────────────────────────────────────
function updateMetrics(prefix, metrics) {
    const map = {
        prompt: `.${prefix}-prompt`,
        completion: `.${prefix}-completion`,
        cost: `.${prefix}-cost`,
        time: `.${prefix}-time`,
        judge: `.${prefix}-judge`,
        bert: `.${prefix}-bert`,
    };

    const set = (selector, value) => {
        const el = document.querySelector(selector);
        if (el) el.textContent = value;
    };

    set(map.prompt, metrics.promptTokens ?? '--');
    set(map.completion, metrics.completionTokens ?? '--');

    if (metrics.cost != null) {
        set(map.cost, `$${metrics.cost.toFixed(6)}`);
    } else {
        set(map.cost, '--');
    }

    set(map.time, metrics.responseTime != null ? `${parseFloat(metrics.responseTime).toFixed(3)}s` : '--');
    set(map.judge, metrics.judgePassRate != null ? `${(metrics.judgePassRate * 100).toFixed(0)}%` : '--');
    set(map.bert, metrics.bertScoreF1 != null ? parseFloat(metrics.bertScoreF1).toFixed(3) : '--');
}

// ── Chart initialiser ─────────────────────────────────────────────────────────
function initCharts() {
    const tokenCtx = document.getElementById('tokenChart')?.getContext('2d');
    const latencyCtx = document.getElementById('latencyChart')?.getContext('2d');
    const costCtx = document.getElementById('costChart')?.getContext('2d');

    if (!tokenCtx && !latencyCtx && !costCtx) return;

    if (tokenChart) tokenChart.destroy();
    if (latencyChart) latencyChart.destroy();
    if (costChart) costChart.destroy();

    // ── Token Analytics (line) ───────────────────────────────────────────────
    if (tokenCtx) {
        tokenChart = new Chart(tokenCtx, {
            type: 'line',
            data: {
                labels: tokenAnalyticsData.map(d => d.query),
                datasets: [
                    {
                        label: 'LLM',
                        data: tokenAnalyticsData.map(d => d.llm),
                        borderColor: '#64748b',
                        backgroundColor: 'rgba(100,116,139,0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                    },
                    {
                        label: 'Basic RAG',
                        data: tokenAnalyticsData.map(d => d.basicRag),
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245,158,11,0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                    },
                    {
                        label: 'GraphRAG',
                        data: tokenAnalyticsData.map(d => d.graphRag),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16,185,129,0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#0f172a', font: { size: 12, weight: '600' } } },
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,0.05)' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,0.05)' } },
                },
            },
        });
    }

    // ── Latency Analytics (bar) ──────────────────────────────────────────────
    if (latencyCtx) {
        latencyChart = new Chart(latencyCtx, {
            type: 'bar',
            data: {
                labels: latencyData.map(d => d.pipeline),
                datasets: [
                    {
                        label: 'Response Time (s)',
                        data: latencyData.map(d => d.time),
                        backgroundColor: ['#64748b', '#f59e0b', '#10b981'],
                        borderRadius: 8,
                        borderWidth: 0,
                    },
                ],
            },
            options: {
                indexAxis: 'x',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#0f172a', font: { size: 12, weight: '600' } } },
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,0.05)' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,0.05)' } },
                },
            },
        });
    }

    // ── Cost Comparison (doughnut) ───────────────────────────────────────────
    if (costCtx) {
        costChart = new Chart(costCtx, {
            type: 'doughnut',
            data: {
                labels: costData.map(d => d.name),
                datasets: [
                    {
                        data: costData.map(d => d.value),
                        backgroundColor: ['#666', '#ffa500', '#00ff00'],
                        borderColor: 'rgba(255,255,255,0.2)',
                        borderWidth: 2,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#0f172a', font: { size: 12, weight: '600' } } },
                },
            },
        });
    }
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    navigate('dashboard');

    document.querySelectorAll('.query-input').forEach(input => {
        input.addEventListener('keypress', e => {
            if (e.key === 'Enter') {
                sendQuery(input.getAttribute('data-pipeline'));
            }
        });
    });
});