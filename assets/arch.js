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
      tags: ['LiteLLM', 'Model Armor', 'Prompt Shield', 'OpenTelemetry'],
      nodes: [
        { id: 'apps', x: 30, y: 175, w: 150, h: 70, t: 'Product apps', s: 'agents, web, batch', k: 'plain', tech: ['react', 'typescript'], d: 'Every team calls one endpoint and sends an attribution header, so cost and quality map back to a feature.' },
        { id: 'screen', x: 250, y: 50, w: 180, h: 70, t: 'Prompt screening', s: 'Model Armor, Shield', k: 'guard', tech: ['google-cloud', 'azure'], d: 'Prompts are screened for injection and sensitive data before routing.' },
        { id: 'gw', x: 250, y: 175, w: 180, h: 70, t: 'LLM gateway', s: 'LiteLLM, routing', k: 'core', tech: ['python', 'kubernetes'], d: 'One control point for routing, keys, budgets and policy across every model provider.' },
        { id: 'fail', x: 250, y: 320, w: 180, h: 70, t: 'Fail closed', s: '403 / 503, no bypass', k: 'alert', tech: ['python'], d: 'If a guardrail errors or times out, the request is rejected. Silent pass-through is not allowed.' },
        { id: 'claude', x: 540, y: 60, w: 160, h: 60, t: 'Claude', s: 'Anthropic, Bedrock', k: 'model', tech: ['claude', 'bedrock'], d: 'Frontier model family served behind the gateway.' },
        { id: 'gpt', x: 540, y: 180, w: 160, h: 60, t: 'GPT', s: 'OpenAI, Azure', k: 'model', tech: ['openai', 'azure'], d: 'Same contract and guardrails as every other model.' },
        { id: 'gem', x: 540, y: 300, w: 160, h: 60, t: 'Gemini', s: 'Vertex AI', k: 'model', tech: ['gemini', 'vertex-ai'], d: 'New model families join through configuration and are evaluated before rollout.' },
        { id: 'filter', x: 780, y: 175, w: 190, h: 70, t: 'Output filter', s: 'exfiltration checks', k: 'guard', tech: ['python', 'google-cloud'], d: 'Responses are checked against data exfiltration before they leave the platform.' },
        { id: 'otel', x: 780, y: 320, w: 190, h: 70, t: 'OpenTelemetry', s: 'spans, cost, headers', k: 'plain', tech: ['opentelemetry', 'datadog'], d: 'Every call emits a trace with GenAI metrics and redacted transcripts.' }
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
      tags: ['pgvector', 'OpenSearch', 'Amazon Kendra', 'Bedrock'],
      nodes: [
        { id: 'user', x: 20, y: 175, w: 130, h: 70, t: 'User query', s: 'chat, API', k: 'plain', tech: ['react'], d: 'A question arrives with the user, tenant and permissions attached.' },
        { id: 'rw', x: 190, y: 175, w: 150, h: 70, t: 'Query rewrite', s: 'intent, filters', k: 'plain', tech: ['fastapi'], d: 'The query is rewritten and split into filters and search terms.' },
        { id: 'ret', x: 380, y: 175, w: 170, h: 70, t: 'Hybrid retrieval', s: 'embeddings + keywords', k: 'core', tech: ['python', 'langchain', 'llamaindex'], d: 'Semantic and keyword search run together across every backend.' },
        { id: 'pg', x: 610, y: 40, w: 170, h: 60, t: 'Aurora pgvector', s: 'semantic search', k: 'store', tech: ['postgresql'], d: 'Embeddings next to transactional data in PostgreSQL.' },
        { id: 'os', x: 610, y: 180, w: 170, h: 60, t: 'OpenSearch', s: 'keyword + vector', k: 'store', tech: ['opensearch'], d: 'Fast filtered search over large document sets.' },
        { id: 'kd', x: 610, y: 300, w: 170, h: 50, t: 'Amazon Kendra', s: 'enterprise search', k: 'store', tech: ['aws'], d: 'Managed search over enterprise sources and connectors.' },
        { id: 'rr', x: 830, y: 175, w: 150, h: 70, t: 'Rerank, ground', s: 'citations, filters', k: 'guard', tech: ['python'], d: 'Candidates are reranked and trimmed to what can be cited.' },
        { id: 'llm', x: 810, y: 355, w: 170, h: 70, t: 'LLM answer', s: 'Bedrock, streaming', k: 'model', tech: ['bedrock'], d: 'The model answers only from retrieved context and streams tokens.' }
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
      tags: ['LangGraph', 'MCP', 'Agent memory', 'LLM as judge'],
      nodes: [
        { id: 'req', x: 20, y: 185, w: 130, h: 70, t: 'Request', s: 'task or goal', k: 'plain', tech: ['fastapi'], d: 'A goal arrives in natural language from a person or another system.' },
        { id: 'orch', x: 220, y: 170, w: 190, h: 100, t: 'Orchestrator', s: 'LangGraph, planning', k: 'core', tech: ['langgraph', 'langchain'], d: 'Breaks the goal into steps, routes work to agents and decides when it is done.' },
        { id: 'a1', x: 520, y: 30, w: 170, h: 64, t: 'Retrieval agent', s: 'RAG, citations', k: 'plain', tech: ['llamaindex'], d: 'Finds and cites knowledge from the retrieval layer.' },
        { id: 'a2', x: 520, y: 120, w: 170, h: 64, t: 'SQL agent', s: 'NL2SQL', k: 'plain', tech: ['postgresql', 'snowflake'], d: 'Turns questions into queries over company databases.' },
        { id: 'a3', x: 520, y: 210, w: 170, h: 64, t: 'Tool agent', s: 'MCP, APIs', k: 'plain', tech: ['mcp'], d: 'Calls external systems through typed, permissioned tools.' },
        { id: 'a4', x: 520, y: 300, w: 170, h: 64, t: 'Review agent', s: 'LLM as judge', k: 'plain', tech: ['claude'], d: 'Scores drafts against a rubric before they are returned.' },
        { id: 'mcp', x: 790, y: 90, w: 180, h: 70, t: 'MCP tools', s: 'data, services', k: 'store', tech: ['mcp'], d: 'A standard interface to data and services, with scoped access.' },
        { id: 'gd', x: 790, y: 250, w: 180, h: 70, t: 'Guardrails, evals', s: 'quality gates', k: 'guard', tech: ['google-cloud', 'azure'], d: 'Safety and quality checks run on every agent output.' },
        { id: 'mem', x: 220, y: 340, w: 190, h: 70, t: 'Agent memory', s: 'short and long term', k: 'store', tech: ['langgraph', 'redis'], d: 'Working context and durable facts shared across agents and sessions.' }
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
      tags: ['OpenTelemetry', 'Datadog', 'Dagster', 'dbt', 'Snowflake'],
      nodes: [
        { id: 's1', x: 20, y: 50, w: 170, h: 60, t: 'Agent services', s: 'traces, tokens', k: 'plain', tech: ['python'], d: 'Agent executions emit one span per step, tool call and model call.' },
        { id: 's2', x: 20, y: 190, w: 170, h: 60, t: 'ML services', s: 'inference, jobs', k: 'plain', tech: ['mlflow'], d: 'Internal ML services report latency, errors and token usage.' },
        { id: 's3', x: 20, y: 330, w: 170, h: 60, t: 'Web clients', s: 'attribution headers', k: 'plain', tech: ['nginx', 'react'], d: 'Edge and NGINX add headers that name the feature behind each call.' },
        { id: 'oc', x: 270, y: 170, w: 190, h: 100, t: 'OTel collector', s: 'redact, attribute', k: 'core', tech: ['opentelemetry'], d: 'Redacts transcripts, attaches attribution and fans telemetry out.' },
        { id: 'dd', x: 560, y: 50, w: 180, h: 64, t: 'Datadog', s: 'dashboards as code', k: 'plain', tech: ['datadog'], d: 'Cost, usage and health per service and feature, defined in code.' },
        { id: 'dg', x: 560, y: 190, w: 180, h: 64, t: 'dlt and Dagster', s: 'nightly incremental', k: 'plain', tech: ['D:Dagster', 'python'], d: 'Scheduled pipelines load spans and evaluations incrementally.' },
        { id: 'al', x: 800, y: 50, w: 170, h: 64, t: 'Alerts', s: 'cost, health, usage', k: 'guard', tech: ['datadog'], d: 'Monitors page the owning team when spend or quality drifts.' },
        { id: 'sf', x: 800, y: 190, w: 170, h: 64, t: 'Snowflake, dbt', s: 'span history', k: 'store', tech: ['snowflake', 'dbt:dbt'], d: 'A modeled history of agent spans and evaluations.' },
        { id: 'ev', x: 800, y: 330, w: 170, h: 64, t: 'Evals', s: 'quality over time', k: 'guard', tech: ['mlflow', 'python'], d: 'Compare models and prompts against real production traffic.' }
      ],
      edges: [
        ['s1', 'oc'], ['s2', 'oc'], ['s3', 'oc'], ['oc', 'dd'], ['oc', 'dg'],
        ['dd', 'al'], ['dg', 'sf'], ['sf', 'ev']
      ]
    },
    {
      id: 'ticket', tab: 'Autonomous ticket agent',
      title: 'Autonomous ticket delivery agent on GCP',
      text: 'A ticket comes in and an agent plans the change, writes the code in a sandbox, runs the tests and passes a policy gate. It opens a pull request for human approval, then deploys and updates the ticket. Every step is traced.',
      tags: ['Vertex AI', 'LangGraph', 'Model Armor', 'Cloud Build', 'Argo CD'],
      nodes: [
        { id: 'tk', x: 20, y: 175, w: 130, h: 70, t: 'Ticket', s: 'Jira backlog', k: 'plain', tech: ['jira'], d: 'A scoped ticket with acceptance criteria is the only input the agent needs.' },
        { id: 'in', x: 185, y: 175, w: 150, h: 70, t: 'Intake', s: 'Pub/Sub, triage', k: 'plain', tech: ['google-cloud'], d: 'Tickets are queued, checked for clarity and routed. Vague ones go back to a person.' },
        { id: 'pl', x: 380, y: 175, w: 170, h: 70, t: 'Planner agent', s: 'LangGraph, Gemini', k: 'core', tech: ['langgraph', 'vertex-ai'], d: 'Reads the ticket and the codebase, then writes a step by step plan and decides when the work is done.' },
        { id: 'cx', x: 380, y: 40, w: 170, h: 60, t: 'Repo context', s: 'code RAG, MCP', k: 'store', tech: ['mcp', 'vertex-ai'], d: 'Indexed code, docs and past pull requests, served to the agent through MCP tools.' },
        { id: 'mem', x: 380, y: 330, w: 170, h: 60, t: 'Run state', s: 'Firestore, memory', k: 'store', tech: ['google-cloud'], d: 'Plan, progress and decisions are stored so a run can resume after a failure.' },
        { id: 'cd', x: 600, y: 175, w: 170, h: 70, t: 'Coding agent', s: 'sandboxed workspace', k: 'model', tech: ['claude', 'docker'], d: 'Edits code and runs commands inside an isolated container with no production access.' },
        { id: 'gd', x: 600, y: 40, w: 170, h: 60, t: 'Policy gate', s: 'Model Armor, rules', k: 'guard', tech: ['google-cloud'], d: 'Screens prompts and diffs for secrets, risky changes and policy violations.' },
        { id: 'ci', x: 600, y: 330, w: 170, h: 60, t: 'Tests and CI', s: 'Cloud Build, Actions', k: 'plain', tech: ['github-actions', 'google-cloud'], d: 'Unit, integration and lint checks run on every change before a person sees it.' },
        { id: 'pr', x: 810, y: 175, w: 170, h: 70, t: 'Pull request', s: 'human approval', k: 'guard', tech: ['github'], d: 'The agent opens a pull request with the plan and test results. A person approves the merge.' },
        { id: 'dp', x: 810, y: 330, w: 170, h: 60, t: 'Deploy and close', s: 'Argo CD, Jira updated', k: 'plain', tech: ['argo-cd', 'kubernetes'], d: 'Approved changes roll out through GitOps and the ticket is updated with the result.' },
        { id: 'ob', x: 810, y: 40, w: 170, h: 60, t: 'Telemetry', s: 'OpenTelemetry, traces', k: 'plain', tech: ['opentelemetry'], d: 'Every plan, tool call and model call is traced for cost, quality and audit.' }
      ],
      edges: [
        ['tk', 'in'], ['in', 'pl'], ['cx', 'pl'], { a: 'pl', b: 'mem', label: 'plan, state' }, ['pl', 'cd'],
        ['cd', 'gd'], ['cd', 'ci'], ['gd', 'pr'], ['gd', 'ob'], ['ci', 'pr'], ['pr', 'dp']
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
      if (n.tech) {
        n.tech.forEach(function (t, ti) {
          var cx = n.x + 20 + ti * 28, cy = n.y - 1;
          var cg = el('g', { class: 'chip' }, g);
          el('circle', { cx: cx, cy: cy, r: 12, fill: '#0A101C', stroke: '#2F3F5F', 'stroke-width': '1' }, cg);
          var name = t;
          if (t.indexOf(':') > -1) {
            var parts = t.split(':'); name = parts[1];
            var mt = el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': parts[0].length > 1 ? '8' : '11', 'font-weight': '700', 'font-family': 'JetBrains Mono, monospace', fill: '#8FB2EE' }, cg);
            mt.textContent = parts[0];
          } else {
            el('image', { href: 'assets/tech/' + t + '.svg', x: cx - 8, y: cy - 8, width: 16, height: 16, preserveAspectRatio: 'xMidYMid meet' }, cg);
          }
          var tl = el('title', {}, cg);
          tl.textContent = name.replace(/-/g, ' ');
        });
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
