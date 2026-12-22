(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'myaseenliaqat94@gmail.com';

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  /* ------------------------------------------------------------------ */
  /* Lens: who is reading                                                */
  /* ------------------------------------------------------------------ */
  const briefText = $('#brief-text');
  const msg = $('#msg');
  const PLACEHOLDERS = {
    hire: {
      brief: 'Paste the job description, for example: "We need an ML engineer to build retrieval pipelines on Azure and own evaluation..."',
      msg: 'The role, the team, the stack, and how to reach you.'
    },
    client: {
      brief: 'Describe the problem, for example: "Our support team answers the same policy questions all day and we need that to be accurate..."',
      msg: 'The problem, who it is for, and any deadline.'
    }
  };

  function setLens(lens, persist) {
    if (lens !== 'hire' && lens !== 'client') lens = 'hire';
    root.dataset.lens = lens;
    $$('[data-lens-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lensSet === lens)));
    briefText.placeholder = PLACEHOLDERS[lens].brief;
    msg.placeholder = PLACEHOLDERS[lens].msg;
    if (persist) store.set('lens', lens);
  }

  // The entrance animation is for the first load only; switching lens should be instant.
  setTimeout(() => root.classList.add('is-ready'), 1800);

  const fromUrl = new URLSearchParams(location.search).get('for');
  const startLens = fromUrl === 'client' || fromUrl === 'hire' ? fromUrl : (store.get('lens') || 'hire');
  setLens(startLens, false);
  $$('[data-lens-set]').forEach((b) => b.addEventListener('click', () => setLens(b.dataset.lensSet, true)));

  /* ------------------------------------------------------------------ */
  /* Case-study drawers                                                  */
  /* ------------------------------------------------------------------ */
  function setOpen(item, open) {
    item.classList.toggle('is-open', open);
    $('.work-toggle', item).setAttribute('aria-expanded', String(open));
  }

  $$('.work-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.work-item');
      setOpen(item, !item.classList.contains('is-open'));
    });
  });

  function openProject(id) {
    const item = document.getElementById(id);
    if (!item || !item.classList.contains('work-item')) return;
    setOpen(item, true);
    const top = item.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: prefersReduced() ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open]');
    if (trigger) openProject(trigger.dataset.open);
  });

  // Deep links, including the anchors the previous portfolio used
  const LEGACY = { 'case-ai-learning': 'learning-research', 'case-reflct': 'reflct', 'case-mabros': 'mabros' };
  const hashId = decodeURIComponent(location.hash.slice(1));
  if (hashId) {
    const target = LEGACY[hashId] || hashId;
    const item = document.getElementById(target);
    if (item && item.classList.contains('work-item')) {
      setOpen(item, true);
      window.addEventListener('load', () => openProject(target));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Evidence matcher: runs entirely in the browser                      */
  /* ------------------------------------------------------------------ */
  const CONCEPTS = [
    ['rag', 'retrieval and RAG', '\\b(?:rag|retrieval(?:-augmented)?|vector (?:db|database|databases|store|stores|search)|embeddings?|chroma(?:db)?|qdrant|pinecone|weaviate|faiss|semantic search|knowledge bases?|llama ?index|langchain|grounded|grounding|citations?|documents?|manuals?|pdfs?|question answering|answers? from)\\b'],
    ['llm', 'LLM applications', '\\b(?:llms?|large language models?|generative ai|gen ?ai|gpt|openai|claude|groq|prompt(?:s|ing)?|chat ?bots?|assistants?|copilots?|agents?|agentic)\\b'],
    ['ml', 'machine learning', '\\b(?:machine learning|ml|scikit-learn|sklearn|random forest|regression|classification|classifiers?|predict(?:s|ed|ion|ions|ive|ing)?|forecast(?:s|ed|ing)?|valuation|churn|supervised|feature engineering|xgboost|model training)\\b'],
    ['recsys', 'recommendation systems', '\\b(?:recommend(?:er|ers|ation|ations|ing)?|personali[sz](?:ation|ed|ing)|collaborative filtering|ranking|cold[- ]start)\\b'],
    ['nlp', 'NLP', '\\b(?:nlp|natural language|sentiment|text classification|clustering|transformers?|hugging ?face|bert|translation|named entity)\\b'],
    ['backend', 'backend and APIs', '\\b(?:back-?end|apis?|rest(?:ful)?|fastapi|flask|micro-?services?|integrations?|authentication|jwt|postgres(?:ql)?|sql|databases?|django)\\b'],
    ['cloud', 'cloud and deployment', '\\b(?:azure|gcp|google cloud|cloud run|docker|containers?|containeri[sz]ed|ci/?cd|github actions|deploy(?:ed|ment|ing)?|mlops|devops|mlflow)\\b'],
    ['mobile', 'mobile apps', '\\b(?:flutter|dart|mobile|android|ios|play store|app store)\\b'],
    ['frontend', 'front-end', '\\b(?:react|next\\.?js|typescript|front-?end|vite|javascript|web apps?|web applications?)\\b'],
    ['data', 'data pipelines', '\\b(?:etl|elt|pipelines?|data engineering|bigquery|warehouse|dataflow|analytics|dashboards?|power ?bi|tableau|pandas)\\b'],
    ['eval', 'evaluation and testing', '\\b(?:evaluat(?:e|ion|ions|ing)|testing|tests?|metrics?|benchmark(?:s|ing)?|accuracy|guardrails?|hallucinations?|reliab(?:le|ility)|safety|monitoring|validation|makes? up|made up|invent(?:s|ed)?|fabricat(?:e|es|ed)|accurate(?:ly)?)\\b'],
    ['edu', 'education', '\\b(?:education|edtech|learning platforms?|tutor(?:s|ing)?|students?|courses?|teaching|learners?)\\b'],
    ['automation', 'automation', '\\b(?:n8n|automation|automate|workflows?|zapier|scheduling)\\b'],
    ['support', 'customer support', '\\b(?:customer support|support (?:team|staff|agents?|tickets?)|help ?desk|tickets?|polic(?:y|ies)|orders?|returns?)\\b'],
    ['python', 'Python', '\\bpython\\b'],
    ['research', 'research', '\\b(?:research|experiments?|experimental|studies|study)\\b']
  ];

  // How much a mention says about fit. "RAG" is specific; "Python" or "backend" appear in almost every job description.
  const SPECIFICITY = { rag: 3, recsys: 3, edu: 2, nlp: 2, llm: 2, research: 2, support: 2, mobile: 2, eval: 2, automation: 2, data: 1.5, ml: 1.5, cloud: 1.5, backend: 1, frontend: 1, python: 0.5 };

  // Things I have not shipped, and the nearest thing I have. Kept honest on purpose.
  const GAPS = [
    ['\\baws\\b|amazon web services|sagemaker', 'AWS', 'I deploy on Azure and Google Cloud'],
    ['kubernetes|\\bk8s\\b', 'Kubernetes', 'my containers run on Azure Container Apps and Cloud Run'],
    ['\\bkafka\\b|\\bspark\\b|pyspark|databricks|airflow|\\bdbt\\b|snowflake', 'Kafka, Spark, Airflow, dbt or Snowflake', 'my pipeline work is Python and BigQuery'],
    ['\\bjava\\b|golang|\\brust\\b|c\\+\\+', 'Java, Go, Rust or C++', 'my backends are Python (FastAPI, Flask) and C# (ASP.NET MVC)'],
    ['fine-?tun|\\blora\\b|qlora|rlhf|\\bpeft\\b', 'model fine-tuning', 'my LLM work uses hosted models with retrieval and careful prompting, not fine-tuning'],
    ['computer vision|opencv|\\byolo\\b|object detection|image segmentation', 'computer vision', 'the closest is a digit-recognition network I wrote from scratch'],
    ['speech recognition|text-to-speech|\\basr\\b|\\btts\\b', 'speech', 'nothing close yet'],
    ['reinforcement learning', 'reinforcement learning', 'nothing close yet']
  ];

  const EXAMPLES = {
    rag: 'We need an engineer to build a RAG assistant over our internal documents, with citations and evaluation, deployed on Azure.',
    ml: 'Looking for someone to build a price prediction model and serve it as an API on Azure with CI/CD.',
    app: 'We want a mobile app in Flutter with a FastAPI backend and personalised recommendations.'
  };

  const items = $$('.work-item').map((el, index) => {
    const scores = {};
    (el.dataset.scores || '').split(',').forEach((pair) => {
      const [k, v] = pair.split(':');
      if (k) scores[k.trim()] = Number(v) || 0;
    });
    return { el, id: el.id, index, scores, name: $('.work-title', el).textContent.trim() };
  });

  const hlEls = $$('.js-hl');
  hlEls.forEach((el) => { el.dataset.orig = el.innerHTML; });

  function clearHighlights() {
    hlEls.forEach((el) => {
      if (el.dataset.hl) { el.innerHTML = el.dataset.orig; delete el.dataset.hl; }
    });
  }

  function applyHighlights(sources) {
    clearHighlights();
    if (!sources.length) return;
    const re = new RegExp(sources.map((s) => '(?:' + s + ')').join('|'), 'gi');
    hlEls.forEach((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      let changed = false;
      nodes.forEach((node) => {
        const text = node.nodeValue;
        re.lastIndex = 0;
        if (!re.test(text)) return;
        re.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        let m;
        while ((m = re.exec(text))) {
          if (m[0].length === 0) { re.lastIndex++; continue; }
          if (m.index > last) frag.append(text.slice(last, m.index));
          const mk = document.createElement('mark');
          mk.textContent = m[0];
          frag.append(mk);
          last = m.index + m[0].length;
        }
        frag.append(text.slice(last));
        node.replaceWith(frag);
        changed = true;
      });
      if (changed) el.dataset.hl = '1';
    });
  }

  function reorder(idsInOrder) {
    const list = $('#work-list');
    const before = new Map(items.map((i) => [i.el, i.el.getBoundingClientRect().top]));
    items.forEach((i) => {
      const pos = idsInOrder ? idsInOrder.indexOf(i.id) : -1;
      i.el.style.order = idsInOrder ? String(pos) : '';
    });
    if (prefersReduced() || !list) return;
    items.forEach((i) => {
      const dy = before.get(i.el) - i.el.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) {
        i.el.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.7,.1,1)' });
      }
    });
  }

  function countMatches(text, source) {
    const m = text.match(new RegExp(source, 'gi'));
    return m ? m.length : 0;
  }

  const verdict = $('#verdict');
  const clearBtn = $('#brief-clear');
  const note = $('.brief-note', $('#brief'));

  function runBrief(raw) {
    const text = (raw || '').trim();
    if (text.length < 12) {
      note.textContent = 'Write a sentence or two first, so there is something to match.';
      briefText.focus();
      return;
    }
    note.textContent = 'Runs in your browser. Nothing you type is sent anywhere.';

    const hits = CONCEPTS.map(([key, label, src]) => ({ key, label, src, n: countMatches(text, src) })).filter((c) => c.n > 0);
    const hitMap = Object.fromEntries(hits.map((h) => [h.key, h]));

    const scored = items.map((item) => {
      let score = 0;
      const why = [];
      hits.forEach((h) => {
        const w = item.scores[h.key] || 0;
        if (w > 0) {
          const spec = SPECIFICITY[h.key] || 1;
          score += w * spec * (1 + 0.25 * Math.min(h.n - 1, 3));
          if (w >= 2) why.push({ label: h.label, weight: w * spec * h.n });
        }
      });
      why.sort((a, b) => b.weight - a.weight);
      return { item, score, why: why.slice(0, 3).map((w) => w.label) };
    });

    const ranked = scored.slice().sort((a, b) => (b.score - a.score) || (a.item.index - b.item.index));
    const best = ranked.length ? ranked[0].score : 0;
    const matched = ranked.filter((r) => r.score > 0 && r.score >= best * 0.3);
    const top = matched.slice(0, 3);

    // Gaps: named technologies in the text that my work does not show
    const gaps = GAPS.filter(([src]) => new RegExp(src, 'i').test(text));

    // Reorder list, mark rows, highlight text
    reorder(ranked.map((r) => r.item.id));
    items.forEach((i) => {
      i.el.classList.remove('is-match');
      const fit = $('.work-fit', i.el);
      fit.hidden = true;
      fit.textContent = '';
    });
    matched.slice(0, 5).forEach((r, idx) => {
      r.item.el.classList.toggle('is-match', idx < 3);
      const fit = $('.work-fit', r.item.el);
      fit.hidden = false;
      fit.textContent = r.why.length ? 'Matches ' + r.why.join(', ') : 'Related';
    });
    applyHighlights(hits.map((h) => h.src));

    renderVerdict(top, gaps, hits.length === 0);
    clearBtn.hidden = false;
  }

  function renderVerdict(top, gaps, nothing) {
    verdict.innerHTML = '';
    const left = document.createElement('div');
    const h = document.createElement('h2');
    h.textContent = nothing ? 'I can\u2019t map that to my work yet' : 'What I can back up';
    const sub = document.createElement('p');
    sub.className = 'verdict-sub';
    sub.textContent = nothing
      ? 'Try the problem in plain words, or write to me and I\u2019ll answer directly.'
      : 'Ranked from the words you gave me. The matching words are marked below.';
    left.append(h, sub);

    const right = document.createElement('div');
    if (top.length) {
      const ol = document.createElement('ol');
      top.forEach((r) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'link-btn';
        b.dataset.open = r.item.id;
        b.textContent = r.item.name;
        const s = document.createElement('span');
        s.textContent = r.why.length ? 'Matches ' + r.why.join(', ') + '.' : 'Related to what you described.';
        li.append(b, s);
        ol.append(li);
      });
      right.append(ol);
    }
    if (gaps.length) {
      const p = document.createElement('p');
      p.className = 'verdict-gap';
      const parts = gaps.map(([, label, nearest]) => label + ' (' + nearest + ')');
      p.innerHTML = '<strong>Not in my shipped work yet:</strong> ';
      p.append(parts.join('; ') + '.');
      right.append(p);
    }
    verdict.append(left, right);
    verdict.hidden = false;
    verdict.style.animation = 'none';
    void verdict.offsetWidth;
    verdict.style.animation = '';
    const y = verdict.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top: y, behavior: prefersReduced() ? 'auto' : 'smooth' });
  }

  function clearBrief() {
    briefText.value = '';
    verdict.hidden = true;
    verdict.innerHTML = '';
    clearHighlights();
    reorder(null);
    items.forEach((i) => {
      i.el.classList.remove('is-match');
      const fit = $('.work-fit', i.el);
      fit.hidden = true;
      fit.textContent = '';
    });
    clearBtn.hidden = true;
    note.textContent = 'Runs in your browser. Nothing you type is sent anywhere.';
    briefText.focus();
  }

  $('#brief').addEventListener('submit', (e) => { e.preventDefault(); runBrief(briefText.value); });
  briefText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runBrief(briefText.value); }
  });
  clearBtn.addEventListener('click', clearBrief);
  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    briefText.value = EXAMPLES[c.dataset.example] || '';
    runBrief(briefText.value);
  }));

  /* ------------------------------------------------------------------ */
  /* Contact                                                             */
  /* ------------------------------------------------------------------ */
  $('#compose').addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = root.dataset.lens === 'client' ? 'Project enquiry from your portfolio' : 'Role enquiry from your portfolio';
    let body = msg.value.trim();
    if (!body && briefText.value.trim()) body = briefText.value.trim();
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

  const copyStatus = $('#copy-status');
  let copyTimer;
  $('#copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      copyStatus.textContent = 'Copied ' + EMAIL;
    } catch (err) {
      copyStatus.textContent = 'Copying was blocked. The address is ' + EMAIL;
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 4000);
  });
})();
