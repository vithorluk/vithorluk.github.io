(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = document.getElementById('arch-stage');
  if (!stage) return;

  var KIND = {
    plain: { fill: '#0A101C', stroke: '#2F3F5F', dash: '' },
    core: { fill: '#1E293B', stroke: '#8FB2EE', dash: '' },
    guard: { fill: '#0A101C', stroke: '#8FB2EE', dash: '' },
    store: { fill: '#0A101C', stroke: '#3A4C70', dash: '6 4' },
    model: { fill: '#0A101C', stroke: '#E9EDF5', dash: '' },
    alert: { fill: '#1A0F14', stroke: '#C9626B', dash: '' }
  };

  var DIAGRAMS = [
    {
      id: 'gateway', tab: 'LLM gateway',
      title: 'Guarded LLM gateway',
      text: 'Every request is screened before it reaches a model and filtered on the way out. If a guardrail fails, the gateway answers 403 or 503. Nothing passes unchecked.',
      kpis: [{"v": "100%", "l": "of LLM traffic screened by guardrails"}, {"v": "0", "l": "unscreened requests reach a model"}, {"v": "3", "l": "new frontier model families evaluated"}, {"v": "~10", "l": "ML repositories on standardized CI"}],
      tags: ['LiteLLM', 'Model Armor', 'Prompt Shield', 'OpenTelemetry'],
      nodes: [
        { id: 'apps', x: 30, y: 175, w: 150, h: 70, t: 'Product apps', s: 'agents, web, batch', k: 'plain', d: 'Every team calls one endpoint and sends an attribution header, so cost and quality map back to a feature.' },
        { id: 'screen', x: 250, y: 50, w: 180, h: 70, t: 'Prompt screening', s: 'Model Armor, Shield', k: 'guard', d: 'Prompts are screened for injection and sensitive data before routing.' },
        { id: 'gw', x: 250, y: 175, w: 180, h: 70, t: 'LLM gateway', s: 'LiteLLM, routing', k: 'core', m: { v: '100%', l: 'screened' }, d: 'One control point for routing, keys, budgets and policy across every model provider.' },
        { id: 'fail', x: 250, y: 320, w: 180, h: 70, t: 'Fail closed', s: '403 / 503, no bypass', k: 'alert', m: { v: '0', l: 'unscreened' }, d: 'If a guardrail errors or times out, the request is rejected. Silent pass-through is not allowed.' },
        { id: 'claude', x: 540, y: 60, w: 160, h: 60, t: 'Claude', s: 'Anthropic, Bedrock', k: 'model', d: 'Frontier model family served behind the gateway.' },
        { id: 'gpt', x: 540, y: 180, w: 160, h: 60, t: 'GPT', s: 'OpenAI, Azure', k: 'model', d: 'Same contract and guardrails as every other model.' },
        { id: 'gem', x: 540, y: 300, w: 160, h: 60, t: 'Gemini', s: 'Vertex AI', k: 'model', m: { v: '3', l: 'new model families' }, d: 'New model families join through configuration and are evaluated before rollout.' },
        { id: 'filter', x: 780, y: 175, w: 190, h: 70, t: 'Output filter', s: 'exfiltration checks', k: 'guard', d: 'Responses are checked against data exfiltration before they leave the platform.' },
        { id: 'otel', x: 780, y: 320, w: 190, h: 70, t: 'OpenTelemetry', s: 'spans, cost, headers', k: 'plain', m: { v: 'Millions', l: 'of spans' }, d: 'Every call emits a trace with GenAI metrics and redacted transcripts.' }
      ],
      edges: [
        ['apps', 'screen'], ['screen', 'gw'], ['gw', 'claude'], ['gw', 'gpt'], ['gw', 'gem'],
        ['claude', 'filter'], ['gpt', 'filter'], ['gem', 'filter'], ['filter', 'otel'],
        { a: 'gw', b: 'fail', warn: true, label: 'on error' }
      ]
    },
    {
      id: 'rag', tab: 'RAG pipeline',
      title: 'Multi-backend RAG',
      text: 'One retrieval layer over pgvector, OpenSearch and Kendra. Results are reranked and grounded with citations before the model answers, then streamed back over WebSockets.',
      kpis: [{"v": "20,000+", "l": "users on one enterprise GenAI gateway"}, {"v": "4", "l": "business areas served"}, {"v": "3", "l": "vector stores behind one retrieval layer"}, {"v": "Real time", "l": "streaming over WebSockets"}],
      tags: ['pgvector', 'OpenSearch', 'Amazon Kendra', 'Bedrock'],
      nodes: [
        { id: 'user', x: 20, y: 175, w: 130, h: 70, t: 'User query', s: 'chat, API', k: 'plain', m: { v: '20,000+', l: 'users' }, d: 'A question arrives with the user, tenant and permissions attached.' },
        { id: 'rw', x: 190, y: 175, w: 150, h: 70, t: 'Query rewrite', s: 'intent, filters', k: 'plain', d: 'The query is rewritten and split into filters and search terms.' },
        { id: 'ret', x: 380, y: 175, w: 170, h: 70, t: 'Hybrid retrieval', s: 'embeddings + keywords', k: 'core', m: { v: '3', l: 'vector stores' }, d: 'Semantic and keyword search run together across every backend.' },
        { id: 'pg', x: 610, y: 40, w: 170, h: 60, t: 'Aurora pgvector', s: 'semantic search', k: 'store', d: 'Embeddings next to transactional data in PostgreSQL.' },
        { id: 'os', x: 610, y: 180, w: 170, h: 60, t: 'OpenSearch', s: 'keyword + vector', k: 'store', d: 'Fast filtered search over large document sets.' },
        { id: 'kd', x: 610, y: 300, w: 170, h: 50, t: 'Amazon Kendra', s: 'enterprise search', k: 'store', d: 'Managed search over enterprise sources and connectors.' },
        { id: 'rr', x: 830, y: 175, w: 150, h: 70, t: 'Rerank, ground', s: 'citations, filters', k: 'guard', d: 'Candidates are reranked and trimmed to what can be cited.' },
        { id: 'llm', x: 810, y: 355, w: 170, h: 70, t: 'LLM answer', s: 'Bedrock, streaming', k: 'model', m: { v: '4', l: 'business areas' }, d: 'The model answers only from retrieved context and streams tokens.' }
      ],
      edges: [
        ['user', 'rw'], ['rw', 'ret'], ['ret', 'pg'], ['ret', 'os'], ['ret', 'kd'],
        ['pg', 'rr'], ['os', 'rr'], ['kd', 'rr'], ['rr', 'llm'],
        { a: 'llm', b: 'user', fa: 'l', ta: 'b', label: 'WebSocket stream' }
      ]
    },
    {
      id: 'agents', tab: 'Multi-agent system',
      title: 'Multi-agent system',
      text: 'An orchestrator plans the work, specialist agents act through MCP tools, shared memory keeps context across steps, and review and guardrails gate the final result.',
      kpis: [{"v": "30+", "l": "engineers interviewed to build the team"}, {"v": "Thousands", "l": "of employees on the Gen 2 system"}, {"v": "Millions", "l": "of agent executions monitored in production"}],
      tags: ['LangGraph', 'MCP', 'Agent memory', 'LLM as judge'],
      nodes: [
        { id: 'req', x: 20, y: 185, w: 130, h: 70, t: 'Request', s: 'task or goal', k: 'plain', m: { v: 'Thousands', l: 'of employees' }, d: 'A goal arrives in natural language from a person or another system.' },
        { id: 'orch', x: 220, y: 170, w: 190, h: 100, t: 'Orchestrator', s: 'LangGraph, planning', k: 'core', m: { v: '30+', l: 'engineers interviewed' }, d: 'Breaks the goal into steps, routes work to agents and decides when it is done.' },
        { id: 'a1', x: 520, y: 30, w: 170, h: 64, t: 'Retrieval agent', s: 'RAG, citations', k: 'plain', d: 'Finds and cites knowledge from the retrieval layer.' },
        { id: 'a2', x: 520, y: 120, w: 170, h: 64, t: 'SQL agent', s: 'NL2SQL', k: 'plain', d: 'Turns questions into queries over company databases.' },
        { id: 'a3', x: 520, y: 210, w: 170, h: 64, t: 'Tool agent', s: 'MCP, APIs', k: 'plain', d: 'Calls external systems through typed, permissioned tools.' },
        { id: 'a4', x: 520, y: 300, w: 170, h: 64, t: 'Review agent', s: 'LLM as judge', k: 'plain', d: 'Scores drafts against a rubric before they are returned.' },
        { id: 'mcp', x: 790, y: 90, w: 180, h: 70, t: 'MCP tools', s: 'data, services', k: 'store', d: 'A standard interface to data and services, with scoped access.' },
        { id: 'gd', x: 790, y: 250, w: 180, h: 70, t: 'Guardrails, evals', s: 'quality gates', k: 'guard', m: { v: 'Millions', l: 'of executions watched' }, d: 'Safety and quality checks run on every agent output.' },
        { id: 'mem', x: 220, y: 340, w: 190, h: 70, t: 'Agent memory', s: 'short and long term', k: 'store', d: 'Working context and durable facts shared across agents and sessions.' }
      ],
      edges: [
        ['req', 'orch'], ['orch', 'a1'], ['orch', 'a2'], ['orch', 'a3'], ['orch', 'a4'],
        ['a1', 'mcp'], ['a2', 'mcp'], ['a3', 'gd'], ['a4', 'gd'],
        { a: 'orch', b: 'mem', label: 'read, write' }
      ]
    },
    {
      id: 'obs', tab: 'Observability and evals',
      title: 'LLM observability and evals',
      text: 'Every service emits OpenTelemetry spans with redaction and attribution. Dashboards and alerts run as code, and span history lands in Snowflake so quality can be measured over time.',
      kpis: [{"v": "Millions", "l": "of spans and traces collected"}, {"v": "Millions", "l": "of agent executions monitored"}, {"v": "4", "l": "obsolete components retired"}, {"v": "Nightly", "l": "incremental pipelines into Snowflake"}],
      tags: ['OpenTelemetry', 'Datadog', 'Dagster', 'dbt', 'Snowflake'],
      nodes: [
        { id: 's1', x: 20, y: 50, w: 170, h: 60, t: 'Agent services', s: 'traces, tokens', k: 'plain', d: 'Agent executions emit one span per step, tool call and model call.' },
        { id: 's2', x: 20, y: 190, w: 170, h: 60, t: 'ML services', s: 'inference, jobs', k: 'plain', d: 'Internal ML services report latency, errors and token usage.' },
        { id: 's3', x: 20, y: 330, w: 170, h: 60, t: 'Web clients', s: 'attribution headers', k: 'plain', d: 'Edge and NGINX add headers that name the feature behind each call.' },
        { id: 'oc', x: 270, y: 170, w: 190, h: 100, t: 'OTel collector', s: 'redact, attribute', k: 'core', m: { v: 'Millions', l: 'of traces' }, d: 'Redacts transcripts, attaches attribution and fans telemetry out.' },
        { id: 'dd', x: 560, y: 50, w: 180, h: 64, t: 'Datadog', s: 'dashboards as code', k: 'plain', m: { v: 'Millions', l: 'of agent runs' }, d: 'Cost, usage and health per service and feature, defined in code.' },
        { id: 'dg', x: 560, y: 190, w: 180, h: 64, t: 'dlt and Dagster', s: 'nightly incremental', k: 'plain', m: { v: 'Nightly', l: 'incremental' }, d: 'Scheduled pipelines load spans and evaluations incrementally.' },
        { id: 'al', x: 800, y: 50, w: 170, h: 64, t: 'Alerts', s: 'cost, health, usage', k: 'guard', m: { v: '4', l: 'components retired' }, d: 'Monitors page the owning team when spend or quality drifts.' },
        { id: 'sf', x: 800, y: 190, w: 170, h: 64, t: 'Snowflake, dbt', s: 'span history', k: 'store', d: 'A modeled history of agent spans and evaluations.' },
        { id: 'ev', x: 800, y: 330, w: 170, h: 64, t: 'Evals', s: 'quality over time', k: 'guard', d: 'Compare models and prompts against real production traffic.' }
      ],
      edges: [
        ['s1', 'oc'], ['s2', 'oc'], ['s3', 'oc'], ['oc', 'dd'], ['oc', 'dg'],
        ['dd', 'al'], ['dg', 'sf'], ['sf', 'ev']
      ]
    }
  ];

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  var DIR = { r: [1, 0], l: [-1, 0], t: [0, -1], b: [0, 1] };
  function anchor(n, side) {
    if (side === 'r') return [n.x + n.w, n.y + n.h / 2];
    if (side === 'l') return [n.x, n.y + n.h / 2];
    if (side === 't') return [n.x + n.w / 2, n.y];
    return [n.x + n.w / 2, n.y + n.h];
  }
  function pathFor(a, b, fa, ta) {
    if (!fa) {
      if (b.x >= a.x + a.w - 5) { fa = 'r'; ta = 'l'; }
      else if (b.x + b.w <= a.x + 5) { fa = 'l'; ta = 'r'; }
      else if (b.y > a.y) { fa = 'b'; ta = 't'; }
      else { fa = 't'; ta = 'b'; }
    }
    var s = anchor(a, fa), e = anchor(b, ta);
    var dist = Math.hypot(e[0] - s[0], e[1] - s[1]);
    var k = Math.max(36, dist * 0.42);
    var c1 = [s[0] + DIR[fa][0] * k, s[1] + DIR[fa][1] * k];
    var c2 = [e[0] + DIR[ta][0] * k, e[1] + DIR[ta][1] * k];
    return 'M' + s.join(',') + ' C' + c1.join(',') + ' ' + c2.join(',') + ' ' + e.join(',');
  }

  var svg = el('svg', { viewBox: '0 0 1000 440', role: 'img', 'aria-label': 'Animated architecture diagram', width: '100%', style: 'display:block;min-width:860px' });
  var defs = el('defs', {}, svg);
  var mk = el('marker', { id: 'arr', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M1,1 L9,5 L1,9 z', fill: '#3A4C70' }, mk);
  var gEdges = el('g', {}, svg), gPulses = el('g', {}, svg), gNodes = el('g', {}, svg);
  stage.appendChild(svg);

  var tabsBox = document.getElementById('arch-tabs');
  var tTitle = document.getElementById('arch-title');
  var tText = document.getElementById('arch-text');
  var tTags = document.getElementById('arch-tags');
  var tDetail = document.getElementById('arch-detail');
  var current = null, edgeEls = [], pulses = [], defaultDetail = window.matchMedia('(hover: none)').matches ? 'Tap a component to see what it does.' : 'Hover or focus a component to see what it does.';
  var visible = false, raf = 0, t0 = performance.now();

  var kpiBox = document.getElementById('arch-kpis');
  function countTo(node, finalText, delay) {
    var m = /^([~]?)([\d,]+)(\+?)$/.exec(finalText);
    if (!m || reduce || !window.anime) { node.textContent = finalText; return; }
    var target = parseInt(m[2].replace(/,/g, ''), 10), o = { v: 0 };
    node.textContent = m[1] + '0' + m[3];
    anime({ targets: o, v: target, round: 1, delay: delay || 0, duration: 1500, easing: 'easeOutExpo', update: function () { node.textContent = m[1] + o.v.toLocaleString('en-US') + m[3]; } });
  }
  function renderKpis(D) {
    clear(kpiBox);
    D.kpis.forEach(function (k, i) {
      var c = document.createElement('div');
      c.style.cssText = 'flex:1 1 200px;min-width:0;padding:4px 0 4px 18px;border-left:2px solid #8FB2EE';
      var v = document.createElement('div');
      v.style.cssText = "font-family:'Instrument Serif',Georgia,serif;font-size:46px;line-height:1;color:#E9EDF5";
      v.textContent = k.v;
      var l = document.createElement('div');
      l.style.cssText = 'font-size:13px;color:#8C98B0;margin-top:8px;max-width:220px';
      l.textContent = k.l;
      c.appendChild(v); c.appendChild(l); kpiBox.appendChild(c);
      countTo(v, k.v, 300 + i * 120);
    });
    document.querySelectorAll('#arch-stage .pill tspan[data-final]').forEach(function (t, i) { countTo(t, t.getAttribute('data-final'), 500 + i * 80); });
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  function render(idx) {
    var D = DIAGRAMS[idx];
    current = idx;
    clear(gEdges); clear(gPulses); clear(gNodes);
    edgeEls = []; pulses = [];
    svg.setAttribute('aria-label', D.title + ' architecture diagram');
    var byId = {};
    D.nodes.forEach(function (n) { byId[n.id] = n; });

    D.edges.forEach(function (raw) {
      var e = Array.isArray(raw) ? { a: raw[0], b: raw[1] } : raw;
      var d = pathFor(byId[e.a], byId[e.b], e.fa, e.ta);
      var warn = !!e.warn;
      var base = el('path', { d: d, fill: 'none', stroke: warn ? '#7A3B43' : '#2A3A55', 'stroke-width': '1.6', 'marker-end': 'url(#arr)', 'data-a': e.a, 'data-b': e.b }, gEdges);
      var flow = el('path', { d: d, fill: 'none', stroke: warn ? '#C9626B' : '#8FB2EE', 'stroke-width': '1.4', 'stroke-opacity': '0.55', class: 'flow', 'data-a': e.a, 'data-b': e.b }, gEdges);
      if (e.label) {
        var len0 = base.getTotalLength(), mid = base.getPointAtLength(len0 * 0.5);
        var lt = el('text', { x: mid.x + 12, y: mid.y + 4, 'text-anchor': 'start', fill: '#8C98B0', 'font-size': '10.5', 'font-family': 'JetBrains Mono, monospace' }, gEdges);
        lt.textContent = e.label;
      }
      var len = base.getTotalLength();
      edgeEls.push({ base: base, flow: flow, a: e.a, b: e.b, len: len, warn: warn });
      var count = len > 220 ? 2 : 1;
      for (var i = 0; i < count; i++) {
        var g = el('g', {}, gPulses);
        el('circle', { r: 9, fill: warn ? '#C9626B' : '#8FB2EE', opacity: '0.16' }, g);
        el('circle', { r: 3.4, fill: warn ? '#F0A0A6' : '#DDE9FF' }, g);
        pulses.push({ g: g, path: base, len: len, off: i / count + Math.random() * 0.4, speed: 105 + Math.random() * 30 });
      }
    });

    D.nodes.forEach(function (n) {
      var st = KIND[n.k];
      var g = el('g', { class: 'node', tabindex: '0', 'data-id': n.id, role: 'group', 'aria-label': n.t + ': ' + n.d }, gNodes);
      var r = el('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 10, fill: st.fill, stroke: st.stroke, 'stroke-width': n.k === 'core' ? 1.6 : 1.2 }, g);
      if (st.dash) r.setAttribute('stroke-dasharray', st.dash);
      if (n.k === 'core') el('rect', { x: n.x - 5, y: n.y - 5, width: n.w + 10, height: n.h + 10, rx: 14, fill: 'none', stroke: '#8FB2EE', 'stroke-opacity': '0.25', class: 'halo' }, g);
      var tt = el('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 - 4, 'text-anchor': 'middle', fill: '#E9EDF5', 'font-size': '14', 'font-weight': '700', 'font-family': 'Manrope, system-ui, sans-serif' }, g);
      tt.textContent = n.t;
      var ss = el('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + 14, 'text-anchor': 'middle', fill: n.k === 'alert' ? '#E39AA0' : '#8C98B0', 'font-size': '10.5', 'font-family': 'JetBrains Mono, monospace' }, g);
      ss.textContent = n.s;
      if (n.m) {
        var txt = n.m.v + ' ' + n.m.l, pw = txt.length * 6.4 + 18, px = n.x + n.w - pw + 10, py = n.y - 13;
        var pg = el('g', { class: 'pill' }, g);
        el('rect', { x: px, y: py, width: pw, height: 22, rx: 11, fill: '#1E293B', stroke: '#8FB2EE', 'stroke-width': '1' }, pg);
        var pt = el('text', { x: px + pw / 2, y: py + 15, 'text-anchor': 'middle', 'font-size': '11', 'font-family': 'JetBrains Mono, monospace', fill: '#C5CEE0' }, pg);
        var pv = el('tspan', { fill: '#DDE9FF', 'font-weight': '700', 'data-final': n.m.v }, pt);
        pv.textContent = n.m.v;
        var pl = el('tspan', {}, pt);
        pl.textContent = ' ' + n.m.l;
      }
      function on() { highlight(n.id, true); tDetail.textContent = n.t + ': ' + n.d; }
      function off() { highlight(n.id, false); tDetail.textContent = defaultDetail; }
      g.addEventListener('mouseenter', on); g.addEventListener('focus', on); g.addEventListener('click', on);
      g.addEventListener('mouseleave', off); g.addEventListener('blur', off);
    });

    tTitle.textContent = D.title;
    tText.textContent = D.text;
    clear(tTags);
    D.tags.forEach(function (t) {
      var s = document.createElement('span');
      s.textContent = t;
      s.style.cssText = "font-family:'JetBrains Mono',monospace;font-size:12px;color:#C5CEE0;border:1px solid #222E45;border-radius:999px;padding:5px 12px";
      tTags.appendChild(s);
    });
    renderKpis(D);
    tDetail.textContent = defaultDetail;
    Array.prototype.forEach.call(tabsBox.children, function (b, i) {
      b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      b.tabIndex = i === idx ? 0 : -1;
    });
    enter();
  }

  function highlight(id, on) {
    edgeEls.forEach(function (e) {
      var hit = e.a === id || e.b === id;
      e.base.style.opacity = on && !hit ? '0.15' : '1';
      e.flow.style.opacity = on && !hit ? '0.1' : '1';
      if (on && hit) { e.base.setAttribute('stroke', e.warn ? '#C9626B' : '#8FB2EE'); }
      else { e.base.setAttribute('stroke', e.warn ? '#7A3B43' : '#2A3A55'); }
    });
  }

  function enter() {
    if (reduce || !window.anime) return;
    anime({ targets: '#arch-stage .node', opacity: [0, 1], translateY: [14, 0], delay: anime.stagger(55), duration: 650, easing: 'easeOutCubic' });
    edgeEls.forEach(function (e, i) {
      e.base.style.strokeDasharray = e.len; e.base.style.strokeDashoffset = e.len;
      e.flow.style.opacity = 0;
      anime({
        targets: e.base, strokeDashoffset: [e.len, 0], delay: 250 + i * 70, duration: 700, easing: 'easeInOutQuad',
        complete: function () { e.base.style.strokeDasharray = ''; e.base.style.strokeDashoffset = ''; e.flow.style.opacity = 1; }
      });
    });
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    var t = (now - t0) / 1000;
    pulses.forEach(function (p) {
      var f = ((t * p.speed / p.len) + p.off) % 1;
      var pt = p.path.getPointAtLength(f * p.len);
      p.g.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')');
      p.g.style.opacity = f < 0.06 ? f / 0.06 : f > 0.94 ? (1 - f) / 0.06 : 1;
    });
  }

  DIAGRAMS.forEach(function (D, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.className = 'tab'; b.textContent = D.tab;
    b.addEventListener('click', function () { if (i !== current) render(i); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var n = (i + d + DIAGRAMS.length) % DIAGRAMS.length;
      render(n); tabsBox.children[n].focus();
    });
    tabsBox.appendChild(b);
  });

  render(0);
  if (!reduce) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.1 }).observe(stage);
    raf = requestAnimationFrame(tick);
  } else {
    pulses.forEach(function (p) { p.g.style.display = 'none'; });
    document.querySelectorAll('#arch-stage .flow').forEach(function (f) { f.style.animation = 'none'; });
  }
})();
