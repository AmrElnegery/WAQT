(function() {
  var localRoot = new URL("../", document.currentScript.src).href;
  function R(a) {
    return String(a || "").replace(/^\s+|\s+$/g, "")
  }

  function Z(a, b) {
    a && (a.classList && a.classList.add ? a.classList.add(b) : (" " + a.className + " ").indexOf(" " + b + " ") === -1 && (a.className = (a.className ? a.className + " " : "") + b))
  }

  function na(a, b) {
    return a ? a.classList && a.classList.contains ? a.classList.contains(b) : (" " + a.className + " ").indexOf(" " + b + " ") !== -1 : !1
  }

  function B(a, b) {
    var c;
    if (!a)
    return !1;
    for (c = 0; c < a.length; c++)
    if (a[c] === b)
    return !0;
    return !1
  }

  function E(a, b, c) {
    var d;
    for (d = 0; d < (a || []).length; d++)
    if (a[d] && a[d][b] === c)
    return a[d];
    return null
  }

  function oa(a) {
    var b, c, d;
    a = a || {};
    for (b = 1; b < arguments.length; b++)
    if (d = arguments[b])
    for (c in d)
    Object.prototype.hasOwnProperty.call(d, c) && (a[c] = d[c]);
    return a
  }

  function pa(a) {
    var b = [], c;
    if (a && a.length)
    for (c = 0; c < a.length; c++)
    B(b, a[c]) || b.push(a[c]);
    return {
      has : function(d) {
        return B(b, d)
      }, add : function(d) {
        B(b, d) || b.push(d);
        return this
      }, clear : function() {
        b = []
      }, toArray : function() {
        return b.slice(0)
      }
    }
  }

  function qa(a) {
    var b = window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || function(c) {
      return window.setTimeout(c, 16)
    };
    b(a)
  }

  function Ea(a, b) {
    var c;
    if (a)
    for (c = 0; c < a.length; c++)
    b(a[c], c)
  }

  async function Fa(a, b) {
    var text = String(a == null ? "" : a), copied = !1;
    if (!text.trim()) {
      b && b(!1);
      return !1
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        copied = !0
      }
    } catch (e) {}
    if (!copied && typeof document !== "undefined" && typeof document.execCommand === "function") {
      var previous = document.activeElement, area = null;
      try {
        area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.setAttribute("aria-hidden", "true");
        area.style.position = "fixed";
        area.style.left = "-9999px";
        area.style.top = "0";
        area.style.opacity = "0";
        area.style.pointerEvents = "none";
        document.body.appendChild(area);
        area.focus({
          preventScroll : !0
        });
        area.select();
        area.setSelectionRange(0, area.value.length);
        copied = document.execCommand("copy") == !0
      } catch (e) {
        copied = !1
      } finally {
        if (area && area.parentNode)
        area.parentNode.removeChild(area);
        try {
          if (previous && previous !== area && document.contains(previous) && typeof previous.focus === "function")
          previous.focus({
            preventScroll : !0
          })
        } catch (e) {
          try {
            previous.focus()
          } catch (e) {}
        }
      }
    }
    b && b(copied);
    return copied
  }

  function C(a, b) {
    var c = J.get(ra, []);
    c.push({
      name : a, data : b || {}, at : (new Date).getTime()
    });
    J.set(ra, c.slice( -Ga));
    S && window.console && console.info && console.info("[WAQT Assistant]", a, b || {})
  }

  function r(a) {
    a = String(a || "").toLowerCase();
    a = a.replace(/[\u064B-\u065F\u0670]/g, "");
    a = a.replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627");
    a = a.replace(/[\u0649]/g, "\u064a");
    a = a.replace(/[\u0624]/g, "\u0648");
    a = a.replace(/[\u0626]/g, "\u064a");
    a = a.replace(/[\u0621]/g, "");
    a = a.replace(/\u0629/g, "\u0647");
    a = a.replace(/\u0640/g, "");
    a = a.replace(/[\u2000-\u200F\u202A-\u202E\u2060-\u206F]/g, "");
    a = a.replace(/[\u061f?!.,\u060c:\u061b;"'`()\[\]{}<>_\-+=/*\\|~`^%$#@&]/g, " ");
    a = a.replace(/\s+/g, " ").replace(/(.)\1{2,}/g, "$1$1");
    return R(a)
  }

  function O(a) {
    a = r(a);
    a.length > 4 && a.indexOf("\u0627\u0644") === 0 && (a = a.slice(2));
    return a
  }

  function sa(a) {
    a = r(a).split(" ");
    var b = [], c, d;
    for (c = 0; c < a.length; c++)
    (d = O(a[c])) && b.push(d);
    return b
  }

  function I(a, b) {
    return (b = r(b)) ? (" " + a + " ").indexOf(" " + b + " ") !== -1 || a.indexOf(b) !== -1 : !1
  }

  function t(a, b) {
    var c;
    for (c = 0; c < (b || []).length; c++)
    if (I(a, b[c]))
    return !0;
    return !1
  }

  function Ha(a, b) {
    a = O(a);
    b = O(b);
    if (!a || !b)
    return 0;
    if (a === b)
    return 1;
    if (a.length < 5 || b.length < 5)
    return 0;
    if (a.indexOf(b) === 0 || b.indexOf(a) === 0)
    return .86;
    var c = a;
    var d = b;
    var g = c.length, e = d.length, f, h;
    if (g && e)
    if (Math.abs(g - e) > Math.max(2, Math.floor(Math.max(g, e) * .4)))
    c = 99;
    else {
      var l = [];
      for (h = 0; h <= e; h++)
      l[h] = h;
      for (f = 1; f <= g; f++) {
        var m = l[0];
        l[0] = f;
        for (h = 1; h <= e; h++) {
          var p = Math.min(l[h] + 1, l[h - 1] + 1, m + (c[f - 1] === d[h - 1] ? 0 : 1));
          m = l[h];
          l[h] = p
        }
      }
      c = l[e]
    } else c = 99;
    d = Math.min(a.length, b.length) >= 9 ? 2 : 1;
    return c <= d ? 1 - c / Math.max(a.length, b.length) : 0
  }

  function Ia() {
    var a, b;
    for (a = 0; a < v.length; a++) {
      var c = v[a];
      c._keywords = [];
      c._phrases = [];
      c._negative = [];
      for (b = 0; b < (c.keywords || []).length; b++)
      c._keywords.push(r(c.keywords[b]));
      for (b = 0; b < (c.phrases || []).length; b++)
      c._phrases.push(r(c.phrases[b]));
      for (b = 0; b < (c.negativeKeywords || []).length; b++)
      c._negative.push(r(c.negativeKeywords[b]))
    }
  }

  function ta(a) {
    a = r(a);
    sa(a);
    var b = {
      types : [], location : null, product : null, budget : null, color : null, order : !1, operation : null, problem : null, number : null
    }, c;
    if (c = a.match(/(?:^|\s)(\d{1,7})(?:\s|$)/))
    b.number = Number(c[1]), b.types.push("number"), /(?:\u0645\u0639\u0627\u064a\u0627|\u0645\u064a\u0632\u0627\u0646\u064a\u0647|\u0628\u0645\u064a\u0632\u0627\u0646\u064a\u0647|\u0628\u062d\u062f\u0648\u062f)\s*\d+|\d+\s*(?:\u062c\u0646\u064a\u0647|\u062c)/.test(a) && (b.budget = b.number, b.types.push("budget"));
    for (c = 0; c < n.LOCATIONS.length; c++)
    if (I(a, n.LOCATIONS[c])) {
      b.location = r(n.LOCATIONS[c]);
      break
    }
    b.location && b.types.push("location");
    t(a, n.ORDER) && (b.order = !0, b.types.push("order"));
    t(a, n.PRODUCT) && (b.product = /\u0633\u0627\u0639\u0647|\u0633\u0627\u0639\u0627\u062a/.test(a) ? "watch" : "product", b.types.push("product"));
    for (c = 0; c < n.COLORS.length; c++)
    if (I(a, n.COLORS[c])) {
      b.color = r(n.COLORS[c]);
      break
    }
    b.color && b.types.push("color");
    t(a, n.EXCHANGE) ? b.operation = "exchange" : t(a, n.RETURN) && (b.operation = "return");
    b.operation && b.types.push("operation");
    t(a, n.COMPLAINT) && (b.problem = /\u0645\u0643\u0633\u0648\u0631|\u0628\u0627\u064a\u0638|\u062e\u0631\u0628\u0627\u0646|\u0639\u064a\u0628/.test(a) ? "product_issue" : "order_issue", b.types.push("problem"));
    return b
  }

  function ua(a) {
    return /^(\u0637\u0628|\u0637\u064a\u0628|\u0648\u062f\u0647|\u062f\u064a|\u062f\u0647|\u0641\u064a\u0646\u0647|\u0641\u064a\u0646\u0647\u0627|\u0647\u0646\u0627\u0643|\u0648\u0627\u0644|\u0648|\u0627\u064a\u0646|\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0647|\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0629)/.test(a) || /\b(\u062f\u0647|\u062f\u064a|\u0628\u062a\u0627\u0639\u064a|\u0628\u062a\u0627\u0639\u062a\u064a|\u0647\u0627|\u0647)\b/.test(a)
  }

  function va(a, b) {
    var c = k.lastIntent;
    if (!c || k.turnsSinceIntent > Ja)
    return null;
    if (b.location && c === "shipping")
    return "shipping";
    if (I(a, "\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0647") || I(a, "\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0629")) {
      if (c === "tracking")
      return "tracking";
      if (c === "shipping")
      return "shipping";
      if (c === "returns_policy" || c === "return" || c === "exchange")
      return "returns_policy";
      if (c === "products")
      return "products";
      if (c === "contact")
      return "contact"
    }
    return /^(\u0637\u0628|\u0637\u064a\u0628|\u0648\u0627\u0644|\u0648)\s*(\u0627\u0644\u062f\u0641\u0639|\u0627\u0644\u0641\u0644\u0648\u0633|\u0627\u0644\u062d\u0633\u0627\u0628)/.test(a) ? "payment" : /^(\u0637\u0628|\u0637\u064a\u0628|\u0648\u0627\u0644|\u0648)\s*(\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639|\u0627\u0644\u0627\u0631\u062c\u0627\u0639|\u0627\u0644\u0631\u062c\u0648\u0639)/.test(a) ? "return" : /^(\u0637\u0628|\u0637\u064a\u0628|\u0648\u0627\u0644|\u0648)\s*(\u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644|\u0627\u0644\u062a\u0628\u062f\u064a\u0644|\u0627\u0644\u0628\u062f\u0644)/.test(a) ? "exchange" : /^(\u0637\u0628|\u0637\u064a\u0628|\u0648\u0627\u0644|\u0648)\s*(\u0627\u0644\u0634\u062d\u0646|\u0627\u0644\u062a\u0648\u0635\u064a\u0644|\u0627\u0644\u0645\u062d\u0627\u0641\u0638\u0647|\u0627\u0644\u0645\u062d\u0627\u0641\u0638\u0627\u062a)/.test(a) ? "shipping" : /^(\u0637\u0628|\u0637\u064a\u0628|\u0648\u0627\u0644|\u0648)\s*(\u0627\u0644\u062a\u062a\u0628\u0639|\u0627\u0644\u0637\u0644\u0628|\u0627\u0644\u0627\u0648\u0631\u062f\u0631)/.test(a) ? "tracking" : ua(a) && c ? c : a.split(" ").length <= 3 && c === "shipping" ? "shipping" : a.split(" ").length <= 3 && c === "tracking" ? "tracking" : null
  }

  function Ka(a) {
    return k.pendingClarification ? B(k.pendingOptions, "exchange") && t(a, n.EXCHANGE) ? "exchange" : B(k.pendingOptions, "return") && t(a, n.RETURN) ? "return" : null : null
  }

  function P(a, b, c) {
    var d = r(a), g = sa(d), e = 0;
    a = [];
    var f, h;
    for (h = 0; h < b._phrases.length; h++)
    (f = b._phrases[h]) && I(d, f) && (e += f.split(" ").length >= 2 ? 42 : 28, a.push(f));
    for (h = 0; h < b._keywords.length; h++)
    if (f = b._keywords[h])
    if (I(d, f))
    e = f.split(" ").length > 1 ? e + 24 : B(La, O(f)) ? e + 6 : e + 16, a.push(f);
    else if (f.split(" ").length === 1 && f.length >= 5) {
      var l, m = g, p = O(f), u = 0;
      if (p.length < 5)
      var x = 0;
      else {
        for (l = 0; l < m.length; l++)
        x = Ha(m[l], p), x > u && (u = x);
        x = u
      }
      x >= .84 && (e += x >= .94 ? 10 : 7, a.push(f + "~"))
    }
    for (h = 0; h < b._negative.length; h++)
    I(d, b._negative[h]) && (e -= 24);
    b.id === "tracking" && c.order && (e += 12);
    b.id === "tracking" && t(d, n.TRACKING) && (e += 6);
    b.id === "shipping" && c.location && (e += 14);
    b.id === "products" && (c.product || c.budget || c.color) && (e += 16);
    b.id === "return" && c.operation === "return" && (e += 8);
    b.id === "exchange" && c.operation === "exchange" && (e += 8);
    c = va(d, c);
    c === b.id && (e += 18);
    k.lastIntent === b.id && k.turnsSinceIntent <= 2 && ua(d) && (e += 12);
    e += Math.min(6, Math.round((b.priority || 0) / 20));
    c = Math.max(0, e);
    d = [];
    for (e = 0; e < (a || []).length; e++)
    B(d, a[e]) || d.push(a[e]);
    a = d;
    return {
      intent : b, score : c, matched : a
    }
  }

  function aa(a, b) {
    if (!a)
    return 0;
    var c = Math.min(100, Math.round(a.score * 1.45));
    b && (a = a.score - b.score, a >= 18 ? c += 7 : a >= 10 ? c += 3 : a <= 3 ? c -= 18 : a <= 6 && (c -= 8));
    return Math.max(0, Math.min(100, c))
  }

  function wa(a) {
    var b = r(a), c = ta(a), d, g;
    if (/^(\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064a\u0643\u0645|\u0633\u0644\u0627\u0645 \u0639\u0644\u064a\u0643\u0645|\u0627\u0647\u0644\u0627|\u0647\u0644\u0627|\u0647\u0627\u064a|hello|hi|\u0645\u0631\u062d\u0628\u0627|\u0645\u0633\u0627\u0621 \u0627\u0644\u062e\u064a\u0631|\u0635\u0628\u0627\u062d \u0627\u0644\u062e\u064a\u0631)(\s|$)/.test(b))
    return {
      type : "greeting", intents : [], confidence : 100, normalized : b, entities : c
    };
    if (/^(\u0634\u0643\u0631\u0627|\u062a\u0633\u0644\u0645|\u062a\u0645\u0627\u0645|\u062a\u0645\u0627\u0645 \u0643\u062f\u0647|\u062e\u0644\u0627\u0635|\u0628\u0627\u064a|\u0633\u0644\u0627\u0645)(\s|$)/.test(b))
    return {
      type : "closing", intents : [], confidence : 100, normalized : b, entities : c
    };
    if (d = Ka(b))
    return {
      type : "intent", intents : [{
        intent : E(v, "id", d), score : 100, matched : ["pending clarification"]
      }], confidence : 100, normalized : b, entities : c, pendingResolved : !0
    };
    if (t(b, y.returns_combined))
    return {
      type : "intent", intents : [{
        intent : E(v, "id", "returns_policy"), score : 100, matched : ["combined returns/exchange phrase"]
      }], confidence : 100, normalized : b, entities : c
    };
    d = P(a, E(v, "id", "complaint"), c);
    if (d.score >= 24)
    return {
      type : "complaint", intents : [d], confidence : Math.max(88, aa(d)), normalized : b, entities : c
    };
    d = va(b, c);
    var e = [];
    for (g = 0; g < v.length; g++)
    if (v[g].id !== "complaint") {
      var f = P(a, v[g], c);
      f.score > 0 && e.push(f)
    }
    e.sort(function(p, u) {
      return u.score - p.score || u.intent.priority - p.intent.priority
    });
    f = e.length ? e[0] : null;
    var h = e.length > 1 ? e[1] : null;
    var l = aa(f, h);
    d && (f = E(v, "id", d), f = P(a, f, c), f.score = Math.max(f.score, 20), f.matched.push("context-resolution"), e.unshift(f), e.sort(function(p, u) {
      return u.score - p.score || u.intent.priority - p.intent.priority
    }), f = e[0], h = e[1] || null, l = Math.max(aa(f, h), 72));
    var m = [];
    if (f)
    for (m.push(f), g = 1; g < e.length && !(e[g].score >= 20 && e[g].score >= Math.max(24, f.score * .5) && (B(m.map(function(p) {
      return p.intent.id
    }), e[g].intent.id) || m.push(e[g])), m.length >= 3); g++);
    c.operation === "exchange" && E(v, "id", "exchange") && (e = P(a, E(v, "id", "exchange"), c), e.score >= 24 && (m = [e].concat(m.filter(function(p) {
      return p.intent.id !== "exchange"
    })), l = Math.max(l, 78)));
    c.operation === "return" && E(v, "id", "return") && (a = P(a, E(v, "id", "return"), c), a.score >= 24 && (m = [a].concat(m.filter(function(p) {
      return p.intent.id !== "return"
    })), l = Math.max(l, 78)));
    a = !!(f && h && f.intent.id !== h.intent.id && Math.abs(f.score - h.score) <= 5 && l < 70);
    return {
      type : f ? "intent" : "unknown", intents : m, confidence : l, normalized : b, entities : c, ambiguous : a, contextIntent : d
    }
  }

  function Ma(a) {
    a = r(a);
    return (a = t(a, n.ORDER) || /\u0637\u0644\u0628|\u0627\u0648\u0631\u062f\u0631|\u0634\u062d\u0646\u0647|\u0627\u062a\u0627\u062e\u0631|\u0645\u062a\u0627\u062e\u0631|\u063a\u0644\u0637|\u0648\u0635\u0644\u0646\u064a/.test(a)) ? {
      answer : "\u0646\u0639\u062a\u0630\u0631 \u0639\u0646 \u0627\u0644\u062a\u0623\u062e\u064a\u0631 \u0623\u0648 \u0627\u0644\u0645\u0634\u0643\u0644\u0629. \u064a\u0645\u0643\u0646\u0643 \u0623\u0648\u0644\u064b\u0627 \u0627\u0644\u062a\u062d\u0642\u0642 \u0645\u0646 \u062d\u0627\u0644\u0629 \u0637\u0644\u0628\u0643 \u0645\u0646 \u0635\u0641\u062d\u0629 \u0627\u0644\u062a\u062a\u0628\u0639\u060c \u0648\u0625\u0630\u0627 \u0627\u062d\u062a\u062c\u062a \u0645\u0633\u0627\u0639\u062f\u0629 \u0625\u0636\u0627\u0641\u064a\u0629 \u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627 \u0645\u0628\u0627\u0634\u0631\u0629.", links : [{
        url : q.tracking, text : "\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628"
      }, {
        url : q.contact, text : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT"
      }], intent : "complaint", state : "COMPLAINT", followUps : ["\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    } : {
      answer : "\u0646\u0623\u0633\u0641 \u0644\u062d\u062f\u0648\u062b \u0630\u0644\u0643. \u0644\u0644\u062d\u0635\u0648\u0644 \u0639\u0644\u0649 \u0627\u0644\u0645\u0633\u0627\u0639\u062f\u0629 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629\u060c \u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627 \u0645\u0628\u0627\u0634\u0631\u0629 \u0648\u0633\u0646\u0633\u0627\u0639\u062f\u0643 \u0641\u064a \u0645\u062a\u0627\u0628\u0639\u0629 \u0627\u0644\u0645\u0634\u0643\u0644\u0629.", links : [{
        url : q.contact, text : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT"
      }], intent : "complaint", state : "COMPLAINT", followUps : ["\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }
  }

  function xa(a, b) {
    var c = r(a);
    a = b || ta(a);
    return a.product || a.budget || a.color || t(c, n.PRODUCT) || t(c, n.OFFERS) ? {
      answer : "\u064a\u0645\u0643\u0646\u0643 \u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a \u0627\u0644\u0645\u062a\u0627\u062d\u0629 \u062d\u0627\u0644\u064a\u064b\u0627 \u0644\u0645\u0639\u0631\u0641\u0629 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u062e\u064a\u0627\u0631\u0627\u062a \u0627\u0644\u0645\u062a\u0648\u0641\u0631\u0629.", links : [{
        url : q.products, text : "\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a"
      }], intent : "products", state : "SHOPPING_GUIDANCE", followUps : ["\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    } : a.order || t(c, n.ORDER) ? k.lastIntent === "tracking" ? {
      answer : "\u064a\u0645\u0643\u0646\u0643 \u0645\u062a\u0627\u0628\u0639\u0629 \u062d\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0635\u0641\u062d\u0629 \u0627\u0644\u062a\u062a\u0628\u0639\u060c \u0623\u0648 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627 \u0625\u0630\u0627 \u0627\u062d\u062a\u062c\u062a \u0645\u0633\u0627\u0639\u062f\u0629 \u0625\u0636\u0627\u0641\u064a\u0629.", links : [{
        url : q.tracking, text : "\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628"
      }, {
        url : q.contact, text : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT"
      }], intent : "tracking", state : "ORDER_SUPPORT", followUps : ["\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    } : {
      answer : "\u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 \u0641\u0631\u064a\u0642 WAQT \u0648\u0633\u0646\u0633\u0627\u0639\u062f\u0643 \u0641\u064a \u0627\u0633\u062a\u0641\u0633\u0627\u0631\u0643 \u0639\u0646 \u0627\u0644\u0637\u0644\u0628.", links : [{
        url : q.contact, text : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT"
      }], intent : "contact", state : "CONTACT", followUps : ["\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    } : t(c, n.CONTACT) ? {
      answer : "\u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 \u0641\u0631\u064a\u0642 WAQT \u0648\u0633\u0646\u0633\u0627\u0639\u062f\u0643 \u0641\u064a \u0627\u0633\u062a\u0641\u0633\u0627\u0631\u0643.", links : [{
        url : q.contact, text : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT"
      }], intent : "contact", state : "CONTACT"
    } : {
      answer : "\u0644\u0645 \u0623\u062c\u062f \u0625\u062c\u0627\u0628\u0629 \u062f\u0642\u064a\u0642\u0629 \u0644\u0633\u0624\u0627\u0644\u0643 \u062d\u0627\u0644\u064a\u064b\u0627. \u062c\u0631\u0651\u0628 \u0635\u064a\u0627\u063a\u062a\u0647 \u0628\u0637\u0631\u064a\u0642\u0629 \u0623\u062e\u0631\u0649 \u0623\u0648 \u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627 \u0645\u0628\u0627\u0634\u0631\u0629 \u0648\u0633\u0646\u0633\u0627\u0639\u062f\u0643.", links : [{
        url : q.contact, text : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT"
      }], intent : "unknown", state : "UNKNOWN"
    }
  }

  function Na(a) {
    a = [a.answer].concat(a.alternativeAnswers || []).filter(function(b) {
      return !!b
    });
    return a.length ? a[z.length % a.length] : ""
  }

  function ya(a, b) {
    var c = b.normalized;
    if (b.type === "greeting")
    return {
      answer : "\u0623\u0647\u0644\u064b\u0627 \u0628\u0643 \u0641\u064a \u0648\u064e\u0642\u0640\u062a \ud83d\udc4b \u0643\u064a\u0641 \u064a\u0645\u0643\u0646\u0646\u0627 \u0645\u0633\u0627\u0639\u062f\u062a\u0643\u061f", intent : "greeting", state : "GREETING"
    };
    if (b.type === "closing")
    return {
      answer : "\u0627\u0644\u0639\u0641\u0648\u060c \u062a\u062d\u062a \u0623\u0645\u0631\u0643 \ud83d\udc4b", intent : "closing", state : "CLOSING"
    };
    if (b.type === "complaint")
    return Ma(a);
    if (/^(\u0627\u0646\u0627\s*)?(\u0639\u0627\u064a\u0632|\u0639\u0627\u0648\u0632|\u0627\u0631\u064a\u062f)\s*(\u0627\u0631\u062c\u0639\u0647\u0627|\u0627\u0631\u062c\u0639\u0647|\u0627\u0631\u062c\u0639 \u0627\u0644\u0645\u0646\u062a\u062c|\u0627\u0631\u062c\u0639 \u0627\u0644\u0637\u0644\u0628)(\s|$)/.test(c) && !t(c, ["\u0627\u0633\u062a\u0631\u062c\u0627\u0639", "\u0627\u0633\u062a\u0628\u062f\u0627\u0644", "\u062a\u0628\u062f\u064a\u0644", "\u0627\u0628\u062f\u0644", "\u0628\u062f\u0644"]))
    return k.pendingClarification = "returns", k.pendingIntent = "returns", k.pendingOptions = ["exchange", "return"], a = {
      answer : "\u0623\u0643\u064a\u062f. \u0647\u0644 \u062a\u0642\u0635\u062f \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0623\u0645 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f", actions : [{
        text : "\u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644", question : "\u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644"
      }, {
        text : "\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", question : "\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639"
      }], intent : "clarification", state : "RETURNS_SUPPORT"
    };
    if (!b.intents.length || b.confidence < 38)
    return xa(a, b.entities);
    if (b.ambiguous)
    return {
      answer : "\u0647\u0644 \u064a\u0645\u0643\u0646\u0643 \u062a\u0648\u0636\u064a\u062d \u0645\u0627 \u062a\u0642\u0635\u062f\u0647 \u0642\u0644\u064a\u0644\u064b\u0627\u061f", intent : "clarification", state : "UNKNOWN"
    };
    c = b.intents.slice(0);
    var d = [], g = [], e = {}, f, h;
    if (c.length > 1) {
      var l = c[0].score;
      c = c.filter(function(p) {
        return p.score >= 20 && p.score >= l * .5
      })
    }
    for (f = 0; f < c.length; f++) {
      var m = c[f];
      if (m = m.intent)
      (h = Na(m)) && !B(d, h) && d.push(h), m.link && !e[m.link] && (e[m.link] = !0, g.push({
        url : m.link, text : m.linkText
      }))
    }
    return d.length ? {
      answer : d.join("\n\n"), links : g, intent : c[0].intent.id, state : c[0].intent.state, followUps : c[0].intent.followUpQuestions || []
    } : xa(a, b.entities)
  }

  function ba() {
    var a = [], b;
    for (b = 0; b < z.length; b++) {
      var c = z[b];
      c.role === "user" && /\d{7,}/.test(c.text || "") || a.push(c)
    }
    a = a.slice( -T);
    J.sset(ca, {
      history : a, context : k, used : M.toArray()
    });
    J.set(Oa, {
      welcomeDismissed : z.length > 0, lastState : k.state
    })
  }

  function Pa(a, b, c) {
    var d = a.intent && !B(["unknown", "clarification", "greeting", "closing"], a.intent);
    d ? (k.previousIntent = k.lastIntent, k.lastIntent = a.intent, k.recentTopics = [a.intent].concat(k.recentTopics.filter(function(g) {
      return g !== a.intent
    })).slice(0, 6), k.turnsSinceIntent = 0) : k.turnsSinceIntent = (k.turnsSinceIntent || 0) + 1;
    a.intent !== "clarification" && (k.pendingClarification = null, k.pendingIntent = null, k.pendingOptions = []);
    k.lastEntities = c || {};
    k.recentQuestions = [r(b)].concat(k.recentQuestions).slice(0, 6);
    k.state = a.state || k.state
  }

  function Qa(a, b) {
    var c = J.get(za, []);
    c.push({
      question : r(a), timestamp : (new Date).getTime(), score : b.confidence || 0, possibleIntents : (b.intents || []).map(function(d) {
        return d.intent.id
      })
    });
    J.set(za, c.slice( -Ra))
  }

  function da(a) {
    a && qa(function() {
      var b = Math.max(0, a.offsetTop + a.offsetHeight - w.clientHeight + 18);
      w.scrollTop = b
    })
  }

  function ea() {
    var a = w.querySelectorAll(".waqt-message").length, b = innerWidth <= 768 ? Math.min(innerHeight * .7, innerHeight - 100) : Math.min(520, innerHeight - 100), c = innerWidth <= 768 ? 390 : 360, d = innerWidth <= 768 ? 42 : 45;
    A.style.height = Math.round(Math.min(b, c + a * d)) + "px"
  }

  function fa(a, b, c) {
    var d = document.createElement("div"), g = document.createElement("div");
    d.className = "waqt-message " + b;
    b !== "user" || w.querySelector(".waqt-message.user") || Z(d, "first-user-message");
    var e = typeof a === "string" ? {
      answer : a
    } : a;
    g.className = "waqt-bubble";
    var f = document.createElement("div");
    f.className = "waqt-answer-text";
    f.textContent = b === "user" ? a.text || a : e.answer || "";
    g.appendChild(f);
    if (b === "bot" && (e.links || []).length) {
      f = document.createElement("div");
      var h;
      f.className = "waqt-answer-links";
      for (h = 0; h < e.links.length; h++) {
        var l = e.links[h];
        var m = document.createElement("a");
        m.className = "waqt-answer-link";
        m.href = l.url;
        m.target = "_self";
        m.rel = "noopener";
        m.textContent = l.text;
        (function(u, x) {
          m.addEventListener("click", function() {
            C("link_clicked", {
              intent : x.intent, url : u.url
            })
          })
        })(l, e);
        f.appendChild(m)
      }
      g.appendChild(f)
    }
    if (b === "bot" && (e.actions || []).length) {
      f = document.createElement("div");
      f.className = "waqt-answer-links";
      for (h = 0; h < e.actions.length; h++) {
        l = e.actions[h];
        var p = document.createElement("button");
        p.type = "button";
        p.className = "waqt-answer-action";
        p.textContent = l.text;
        (function(u) {
          p.addEventListener("click", function() {
            U(u.question)
          })
        })(l);
        f.appendChild(p)
      }
      g.appendChild(f)
    }
    b === "bot" && e.answer && (f = document.createElement("div"), f.className = "waqt-message-actions", h = document.createElement("button"), h.type = "button", h.className = "waqt-message-action", h.textContent = "\u0646\u0633\u062e \u0627\u0644\u0625\u062c\u0627\u0628\u0629", function(u, x) {
      x.addEventListener("click", function() {
        Fa(u, function(Sa) {
          x.textContent = Sa ? "\u062a\u0645 \u0627\u0644\u0646\u0633\u062e" : "\u062a\u0639\u0630\u0631 \u0627\u0644\u0646\u0633\u062e";
          setTimeout(function() {
            x.textContent = "\u0646\u0633\u062e \u0627\u0644\u0625\u062c\u0627\u0628\u0629"
          }, 1200)
        })
      })
    }(e.answer, h), f.appendChild(h), g.appendChild(f));
    d.appendChild(g);
    w.appendChild(d);
    ea();
    c && (z.push({
      role : b, text : b === "user" ? a.text || a : e.answer, payload : b === "bot" ? e : null
    }), z.length > T && (z = z.slice( -T)), ba());
    return d
  }

  function Aa() {
    var a = document.createElement("div");
    a.className = "waqt-welcome";
    a.innerHTML = '\x3cdiv class\x3d"waqt-welcome-title"\x3e\u0623\u0647\u0644\u0627\u064b \u0628\u0643 \u0641\u064a \u0648\u064e\u0642\u0640\u062a \ud83d\udc4b\x3c/div\x3e\x3cdiv class\x3d"waqt-welcome-text"\x3e\u0627\u062e\u062a\u0631 \u0623\u062d\u062f \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629 \u0623\u0648 \u0627\u0643\u062a\u0628 \u0633\u0624\u0627\u0644\u0643 \u0648\u0633\u0646\u0633\u0627\u0639\u062f\u0643.\x3c/div\x3e';
    w.appendChild(a);
    ha(ia)
  }

  function ha(a) {
    var b = document.getElementById("waqt-questions"), c;
    b && b.parentNode && b.parentNode.removeChild(b);
    b = document.createElement("div");
    b.className = "waqt-questions";
    b.id = "waqt-questions";
    for (c = 0; c < Math.min(6, (a || []).length); c++) {
      var d = a[c];
      var g = document.createElement("button");
      g.type = "button";
      g.className = "waqt-question" + (M.has(d) ? " used" : "");
      g.textContent = d;
      g.disabled = M.has(d);
      (function(e, f) {
        f.addEventListener("click", function() {
          M.add(e);
          Z(f, "used");
          f.disabled = !0;
          C("question_clicked", {
            question : r(e)
          });
          U(e);
          ba()
        })
      })(d, g);
      b.appendChild(g)
    }
    w.appendChild(b)
  }

  function Ta() {
    var a = document.createElement("div"), b = document.createElement("div"), c;
    a.className = "waqt-message bot";
    b.className = "waqt-bubble waqt-typing-bubble";
    for (c = 0; c < 3; c++) {
      var d = document.createElement("span");
      d.className = "waqt-typing-dot";
      b.appendChild(d)
    }
    a.appendChild(b);
    w.appendChild(a);
    ea();
    da(a);
    return a
  }

  function Ua() {
    var a = JSON.parse(JSON.stringify(k)), b = [["\u0641\u064a\u0646 \u0627\u0644\u0627\u0648\u0631\u062f\u0631 \u0628\u062a\u0627\u0639\u064a\u061f", "tracking"], ["\u0627\u0644\u0637\u0644\u0628 \u0648\u0635\u0644 \u0644\u0641\u064a\u0646\u061f", "tracking"], ["\u0639\u0627\u064a\u0632 \u0627\u0639\u0631\u0641 \u0627\u0644\u0634\u062d\u0646\u0629 \u0641\u064a\u0646", "tracking"], ["\u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0643\u0627\u0645\u061f", "shipping"], ["\u0628\u062a\u0648\u0635\u0644\u0648\u0627 \u0644\u0644\u0645\u0646\u0635\u0648\u0631\u0629\u061f", "shipping"], ["\u0647\u0644 \u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645 \u0645\u0648\u062c\u0648\u062f\u061f", "payment"], ["\u0627\u062f\u0641\u0639 \u0627\u0632\u0627\u064a\u061f", "payment"], ["\u0639\u0627\u064a\u0632 \u0627\u0631\u062c\u0639\u0647\u0627", "clarification"], ["\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", "return"], ["\u0639\u0627\u064a\u0632 \u0627\u0628\u062f\u0644 \u0627\u0644\u0645\u0646\u062a\u062c", "exchange"], ["\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f", "returns_policy"], ["\u0627\u064a\u0647 \u0634\u0631\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f", "return"], ["\u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0627\u0632\u0627\u064a\u061f", "exchange"], ["\u0627\u0644\u0627\u0633\u0628\u062f\u0627\u0644 \u0627\u0632\u0627\u064a\u061f", "exchange"], ["\u0627\u0644\u0633\u062a\u0631\u062c\u0627\u0639 \u0627\u0632\u0627\u064a\u061f", "return"], ["\u0627\u0644\u0637\u0644\u0628 \u0627\u062a\u0623\u062e\u0631", "complaint"], ["\u0627\u0644\u0633\u0627\u0639\u0629 \u0648\u0635\u0644\u062a \u0645\u0643\u0633\u0648\u0631\u0629", "complaint"], ["\u0639\u0627\u064a\u0632 \u0627\u0643\u0644\u0645 \u062d\u062f", "contact"], ["\u0645\u064a\u0646 \u0627\u0646\u062a\u0648\u061f", "about"], ["\u0645\u0639\u0627\u064a\u0627 500 \u062c\u0646\u064a\u0647 \u0648\u0639\u0627\u064a\u0632 \u0633\u0627\u0639\u0629 \u0633\u0648\u062f\u0627\u0621", "products"], ["\u0627\u0644\u0633\u0627\u0639\u0629 X \u0628\u0643\u0627\u0645\u061f", "products"], ["\u0647\u0644 \u0639\u0646\u062f\u0643\u0645 \u0633\u0627\u0639\u0629 \u0633\u0648\u062f\u0627\u0621\u061f", "products"], ["\u0641\u064a \u0639\u0631\u0648\u0636\u061f", "offers"], ["\u0641\u064a \u062e\u0635\u0648\u0645\u0627\u062a\u061f", "offers"], ["\u0634\u0643\u0631\u0627", "closing"], ["\u0647\u0627\u0649", "greeting"], ["asdasdasd", "unknown"], ["\u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0647\u0644 \u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645 \u0645\u0648\u062c\u0648\u062f\u061f", "multi"], ["\u0627\u0632\u0627\u064a \u0627\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628 \u0648\u0647\u0644 \u064a\u0646\u0641\u0639 \u0627\u0631\u062c\u0639\u0647\u061f", "multi"], ["\u0645\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644 \u0643\u0627\u0645 \u0648\u0642\u062a\u061f", "shipping"], ["\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0629\u061f", "context-tracking"], ["\u0637\u0628 \u0627\u0644\u0645\u0646\u0635\u0648\u0631\u0629\u061f", "context-shipping"], ["\u0637\u0628 \u0627\u0644\u062f\u0641\u0639\u061f", "payment"], ["\u0637\u064a\u0628 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f", "return"], ["\u0637\u0628 \u0644\u0648 \u0639\u0627\u064a\u0632 \u0627\u0628\u062f\u0644\u0647\u0627\u061f", "exchange"], ["\u0627\u0644\u0633\u0639\u0631 \u0643\u0627\u0645\u061f", "products"], ["\u0627\u0644\u0633\u0627\u0639\u0629 \u0628\u0643\u0627\u0645\u061f", "products"], ["\u0631\u0642\u0645 \u0627\u0644\u0648\u0627\u062a\u0633\u0627\u0628 \u0627\u064a\u0647\u061f", "contact"], ["\u062e\u062f\u0645\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0641\u064a\u0646\u061f", "contact"], ["\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646\u061f", "shipping"], ["\u0644\u0648 \u062d\u0628\u064a\u062a \u0627\u0631\u062c\u0639 \u0627\u0644\u0633\u0627\u0639\u0629 \u0627\u0639\u0645\u0644 \u0627\u064a\u061f", "return"], ["\u064a\u0646\u0641\u0639 \u0627\u0628\u062f\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u061f", "exchange"], ["\u0645\u0645\u0643\u0646 \u0627\u0628\u062f\u0644 \u0627\u0644\u0633\u0627\u0639\u0629\u061f", "exchange"], ["\u0645\u0645\u0643\u0646 \u0627\u0631\u062c\u0639 \u0627\u0644\u0637\u0644\u0628\u061f", "return"], ["\u0639\u0627\u064a\u0632 \u0627\u0634\u062a\u0643\u064a", "complaint"], ["\u0627\u0644\u0637\u0644\u0628 \u0648\u0635\u0644 \u063a\u0644\u0637", "complaint"], ["\u0627\u0644\u0645\u0646\u062a\u062c \u0641\u064a\u0647 \u0645\u0634\u0643\u0644\u0629", "complaint"], ["\u0635\u0628\u0627\u062d \u0627\u0644\u062e\u064a\u0631", "greeting"], ["\u062a\u0645\u0627\u0645 \u0643\u062f\u0647", "closing"], ["\u0625\u0632\u0627\u064a", "unknown"], ["\u0648\u0642\u062a", "unknown"], ["\u0637\u0644\u0628", "unknown"]], c = [], d;
    k.lastIntent = null;
    k.turnsSinceIntent = 99;
    k.pendingClarification = null;
    k.pendingOptions = [];
    for (d = 0; d < b.length; d++) {
      var g = b[d];
      g[1] === "context-tracking" ? (k.lastIntent = "tracking", k.turnsSinceIntent = 0) : g[1] === "context-shipping" && (k.lastIntent = "shipping", k.turnsSinceIntent = 0);
      var e = wa(g[0]);
      if (g[1] === "multi") {
        var f = e.intents.map(function(l) {
          return l.intent.id
        }).join("+");
        var h = f.indexOf("shipping") !== -1 && f.indexOf("payment") !== -1 || f.indexOf("tracking") !== -1 && f.indexOf("return") !== -1
      } else g[1] === "clarification" ? (f = e.type === "intent" && e.intents.length ? e.intents[0].intent.id : e.type, h = ya(g[0], e).intent === "clarification") : g[1] === "unknown" ? (f = e.type === "unknown" ? "unknown" : e.intents.length ? e.intents[0].intent.id : e.type, h = f === "unknown" || (g[0] === "\u0648\u0642\u062a" || g[0] === "\u0637\u0644\u0628") && e.confidence < 55) : (f = e.type === "complaint" ? "complaint" : e.type === "unknown" ? "unknown" : e.intents.length ? e.intents[0].intent.id : e.type, h = f === g[1]);
      c.push({
        input : g[0], expected : g[1], actual : f, confidence : e.confidence, pass : !!h
      })
    }
    k = oa(k, a);
    S && window.console && console.table && console.table(c);
    return c
  }

  function U(a) {
    var b = R(a);
    if (b && !V.disabled)
    if (b.toLowerCase() === "waqt")
    window.location.href = localRoot + "pages/about.html";
    else {
      a = fa({
        text : b
      }, "user", !0);
      da(a);
      C("message_sent", {
        question : r(b)
      });
      V.disabled = !0;
      D.disabled = !0;
      var c = Ta(), d = wa(b);
      C("intent_detected", {
        intents : (d.intents || []).map(function(g) {
          return g.intent.id
        }), confidence : d.confidence
      });
      setTimeout(function() {
        c && c.parentNode && c.parentNode.removeChild(c);
        var g = ya(b, d);
        g.intent === "unknown" && (C("fallback_shown"), Qa(b, d));
        g.intent === "clarification" && C("clarification_shown");
        Pa(g, b, d.entities);
        var e = fa(g, "bot", !0), f = g.followUps && g.followUps.length ? g.followUps : g.intent === "products" ? ["\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"] : ia;
        ha(f);
        da(e);
        C("answer_shown", {
          intent : g.intent
        });
        e = d;
        if (S) {
          f = [];
          var h;
          for (h = 0; h < (e.intents || []).length; h++) {
            var l = e.intents[h];
            f.push({
              intent : l.intent.id, score : l.score, matched : (l.matched || []).join(", ")
            })
          }
          window.console && console.table && console.table(f);
          window.console && console.info && console.info("[WAQT DEBUG]", {
            normalized : e.normalized, selected : g.intent, confidence : e.confidence, entities : e.entities, context : k, type : e.type
          })
        }
        V.disabled = !1;
        D.disabled = !1
      }, 650 + Math.floor(Math.random() * 350))
    }
  }

  function ja() {
    var a = A, b = "open";
    a && (a.classList && a.classList.remove ? a.classList.remove(b) : (b = new RegExp("(^|\\s)" + b + "(?\x3d\\s|$)", "g"), a.className = a.className.replace(b, " ").replace(/^\s+|\s+$/g, "")));
    C("assistant_closed");
    ba()
  }

  function Va() {
    if (innerWidth > 768 || !document.body)
    return null;
    var a = [];
    Ea(document.querySelectorAll("*"), function(b) {
      var c;
      if (c = b !== F) {
        a : {
          var d = b;
          for (c = "#waqt-chat-widget"; d && d !== document;) {
            if (d.matches && d.matches(c) || d.msMatchesSelector && d.msMatchesSelector(c) || d.webkitMatchesSelector && d.webkitMatchesSelector(c)) {
              c = d;
              break a
            }
            d = d.parentNode
          }
          c = null
        }
        c = !c
      }
      c && (d = getComputedStyle(b), c = b.getBoundingClientRect(), d.display === "none" || d.visibility === "hidden" || parseFloat(d.opacity || "1") === 0 || d.position !== "fixed" && d.position !== "sticky" || (d = innerHeight - c.bottom, d < -5 || d > 80 || c.width < innerWidth * .55 || c.height < 45 || c.height > 180 || a.push({
        el : b, h : c.height, b : d, w : c.width
      })))
    });
    a.sort(function(b, c) {
      return c.h + c.w / innerWidth * 100 - (b.h + b.w / innerWidth * 100)
    });
    return a.length ? a[0].el : null
  }

  function N() {
    ea();
    if (innerWidth > 768)
    F.style.setProperty("bottom", "20px", "important"), G.style.setProperty("bottom", "0px", "important"), G.style.setProperty("margin-bottom", "0px", "important"), A.style.setProperty("bottom", "62px", "important");
    else {
      var a = Va();
      a ? (a = a.getBoundingClientRect(), a = a.height + (innerHeight - a.bottom) + 14, F.style.setProperty("bottom", "calc(" + a + "px + env(safe-area-inset-bottom))", "important")) : F.style.setProperty("bottom", "105px", "important");
      G.style.setProperty("bottom", "0px", "important");
      G.style.setProperty("margin-bottom", "0px", "important");
      A.style.setProperty("bottom", "60px", "important")
    }
  }

  function ka() {
    if (!Q.__done) {
      Q.__done = !0;
      var a = J.sget(ca, null);
      if (a && Object.prototype.toString.call(a.history) === "[object Array]" && a.history.length) {
        z = a.history.slice( -T);
        k = oa(k, a.context || {});
        M = pa(a.used || []);
        for (a = 0; a < z.length; a++) {
          var b = z[a];
          fa(b.role === "bot" ? b.payload || {
            answer : b.text
          } : {
            text : b.text
          }, b.role, !1)
        }
        a = k.lastIntent ? E(v, "id", k.lastIntent) : null;
        ha(a && a.followUpQuestions ? a.followUpQuestions : ia);
        w.scrollTop = w.scrollHeight
      } else Aa();
      N();
      document.body && W.observe && W.observe(document.body, {
        childList : !0, subtree : !0
      });
      for (a = 0; a < 4; a++)
      Q.push(setTimeout(N, [300, 800, 1500, 2500][a]))
    }
  }

  function Wa() {
    var a;
    W.disconnect();
    document.removeEventListener("click", Ba);
    document.removeEventListener("DOMContentLoaded", ka);
    removeEventListener("resize", N);
    removeEventListener("orientationchange", Ca);
    for (a = 0; a < Q.length; a++)
    clearTimeout(Q[a]);
    F && F.parentNode && F.parentNode.removeChild(F);
    H && H.parentNode && H.parentNode.removeChild(H);
    window[la] = null
  }

  var K = '\n#waqt-chat-widget {\n  direction:rtl;\n  font-family:"Cairo",Arial,Tahoma,sans-serif;\n  position:fixed;\n  right:20px;\n  bottom:20px;\n  z-index:2147483647;\n  transition:bottom .25s ease\n}\n#waqt-chat-button {\n  width:48px!important;\n  height:48px!important;\n  padding:0!important;\n  margin:0!important;\n  border:1px solid rgba(255,255,255,.9);\n  border-radius:50%;\n  background:#111;\n  color:#fff;\n  display:flex;\n  align-items:center;\n  justify-content:center;\n  box-sizing:border-box;\n  cursor:pointer;\n  box-shadow:0 8px 24px rgba(0,0,0,.16);\n  transition:transform .2s ease,box-shadow .2s ease\n}\n#waqt-chat-button:hover {\n  transform:translateY(-2px);\n  box-shadow:0 10px 28px rgba(0,0,0,.2)\n}\n#waqt-chat-button svg {\n  width:23px!important;\n  height:23px!important;\n  min-width:23px!important;\n  max-width:23px!important;\n  min-height:23px!important;\n  max-height:23px!important;\n  display:block;\n  flex-shrink:0\n}\n#waqt-chat-box {\n  position:absolute;\n  right:0;\n  bottom:62px;\n  width:700px;\n  max-width:calc(100vw - 40px);\n  height:360px;\n  max-height:calc(100vh - 100px);\n  display:flex;\n  flex-direction:column;\n  transition:height .35s ease,opacity .2s ease,transform .2s ease,visibility .2s ease;\n  background:#fff;\n  border:1px solid #e7e7e7;\n  border-radius:18px;\n  box-shadow:0 15px 45px rgba(0,0,0,.16);\n  overflow:hidden;\n  opacity:0;\n  visibility:hidden;\n  transform:translateY(10px) scale(.98)\n}\n#waqt-chat-box.open {\n  opacity:1;\n  visibility:visible;\n  transform:translateY(0) scale(1)\n}\n.waqt-chat-header {\n  height:58px;\n  padding:0 16px;\n  display:flex;\n  align-items:center;\n  justify-content:space-between;\n  border-bottom:1px solid #eee;\n  box-sizing:border-box\n}\n.waqt-chat-brand {\n  display:flex;\n  align-items:center;\n  gap:10px\n}\n.waqt-chat-logo {\n  width:34px;\n  height:34px;\n  border-radius:50%;\n  overflow:hidden;\n  background:#111;\n  display:flex;\n  align-items:center;\n  justify-content:center;\n  flex-shrink:0\n}\n.waqt-chat-logo img {\n  width:100%;\n  height:100%;\n  display:block;\n  object-fit:cover\n}\n.waqt-chat-title {\n  font-size:14px;\n  font-weight:700;\n  color:#111\n}\n.waqt-chat-status {\n  font-size:11px;\n  color:#888;\n  margin-top:2px\n}\n.waqt-chat-header-actions {\n  display:flex;\n  align-items:center;\n  gap:3px\n}\n.waqt-chat-header-actions button {\n  width:32px;\n  height:32px;\n  border:0;\n  background:transparent;\n  color:#777;\n  cursor:pointer;\n  border-radius:50%;\n  font-family:inherit\n}\n.waqt-chat-header-actions button:hover {\n  background:#f5f5f5;\n  color:#111\n}\n#waqt-chat-close {\n  width:32px;\n  height:32px;\n  padding:0;\n  display:grid;\n  flex:0 0 32px;\n  place-items:center;\n  border:0;\n  border-radius:50%;\n  background:transparent;\n  color:#111;\n  cursor:pointer;\n  font:inherit;\n  box-sizing:border-box;\n  pointer-events:auto;\n  -webkit-font-smoothing:antialiased;\n  color-scheme:light\n}\n#waqt-chat-close svg {\n  width:16px;\n  height:16px;\n  display:block;\n  flex:0 0 auto\n}\n#waqt-chat-reset {\n  width:32px;\n  height:32px;\n  padding:0;\n  display:grid;\n  flex:0 0 32px;\n  place-items:center;\n  border:0;\n  border-radius:50%;\n  background:transparent;\n  box-sizing:border-box\n}\n#waqt-chat-reset svg {\n  width:18px;\n  height:18px;\n  display:block;\n  flex:0 0 auto\n}\n.waqt-chat-content {\n  padding:16px;\n  flex:1;\n  min-height:0;\n  max-height:none!important;\n  height:auto;\n  overflow-y:auto!important;\n  overflow-x:hidden!important;\n  box-sizing:border-box;\n  -webkit-overflow-scrolling:touch;\n  scrollbar-width:thin\n}\n.waqt-welcome {\n  margin-bottom:15px\n}\n.waqt-welcome-title {\n  font-size:16px;\n  font-weight:700;\n  color:#111;\n  margin-bottom:6px\n}\n.waqt-welcome-text {\n  font-size:13px;\n  line-height:1.7;\n  color:#777\n}\n.waqt-questions {\n  display:flex;\n  flex-direction:row;\n  flex-wrap:wrap;\n  align-items:center;\n  justify-content:flex-start;\n  gap:7px;\n  width:100%;\n  height:auto;\n  max-height:none!important;\n  overflow:visible!important;\n  box-sizing:border-box\n}\n.waqt-question {\n  width:auto;\n  max-width:100%;\n  height:auto;\n  min-height:0;\n  flex:0 0 auto;\n  padding:6px 11px;\n  margin:0;\n  background:#fff;\n  border:1px solid #ddd;\n  border-radius:999px;\n  color:#222;\n  font-family:inherit;\n  font-size:11px;\n  font-weight:400;\n  line-height:1.5;\n  text-align:center;\n  white-space:nowrap;\n  cursor:pointer;\n  box-sizing:border-box;\n  transition:background .15s,border-color .15s,transform .15s\n}\n.waqt-question:hover {\n  background:#f5f5f5;\n  border-color:#cfcfcf;\n  transform:translateY(-1px)\n}\n.waqt-question.used {\n  opacity:.52;\n  text-decoration:line-through\n}\n.waqt-message {\n  display:flex;\n  margin-bottom:10px\n}\n.waqt-message.first-user-message {\n  margin-top:26px!important\n}\n.waqt-message.user {\n  justify-content:flex-start\n}\n.waqt-message.bot {\n  justify-content:flex-end\n}\n.waqt-bubble {\n  max-width:82%;\n  padding:9px 12px;\n  border-radius:12px;\n  font-family:inherit;\n  font-size:12px;\n  line-height:1.7;\n  word-break:break-word\n}\n.waqt-message.user .waqt-bubble {\n  background:#111;\n  color:#fff;\n  border-bottom-left-radius:4px\n}\n.waqt-message.bot .waqt-bubble {\n  background:#f4f4f4;\n  color:#222;\n  border-bottom-right-radius:4px\n}\n.waqt-answer-text {\n  margin:0;\n  white-space:pre-line\n}\n.waqt-answer-links,.waqt-message-actions {\n  display:flex;\n  gap:6px;\n  flex-wrap:wrap;\n  margin-top:9px\n}\n.waqt-answer-link,.waqt-answer-action {\n  display:inline-flex;\n  align-items:center;\n  justify-content:center;\n  padding:6px 11px;\n  border-radius:8px;\n  background:#111;\n  color:#fff!important;\n  text-decoration:none!important;\n  font-family:inherit;\n  font-size:10.5px;\n  font-weight:600;\n  transition:opacity .15s,transform .15s;\n  border:0;\n  cursor:pointer\n}\n.waqt-answer-link:hover,.waqt-answer-action:hover {\n  opacity:.88;\n  transform:translateY(-1px)\n}\n.waqt-message-actions {\n  margin-top:6px\n}\n.waqt-message-action {\n  appearance:none;\n  -webkit-appearance:none;\n  border:0;\n  border-radius:0;\n  box-shadow:none;\n  background:transparent;\n  color:#777!important;\n  padding:1px 3px;\n  font-family:inherit;\n  font-size:10px;\n  font-weight:400;\n  line-height:inherit;\n  text-align:inherit;\n  cursor:pointer\n}\n.waqt-message-action:hover,\n.waqt-message-action:active {\n  appearance:none;\n  -webkit-appearance:none;\n  border:0;\n  box-shadow:none;\n  background:transparent;\n  color:#777!important;\n  transform:none\n}\n.waqt-message-action:focus-visible {\n  outline:1px solid #777;\n  outline-offset:2px;\n  border-radius:2px\n}\n.waqt-typing-bubble {\n  display:flex;\n  align-items:center;\n  gap:4px;\n  min-width:45px;\n  min-height:18px\n}\n.waqt-typing-dot {\n  width:5px;\n  height:5px;\n  background:#888;\n  border-radius:50%;\n  animation:waqtTyping 1.2s infinite ease-in-out\n}\n.waqt-typing-dot:nth-child(2) {\n  animation-delay:.15s\n}\n.waqt-typing-dot:nth-child(3) {\n  animation-delay:.3s\n}\n@keyframes waqtTyping {\n  0%,60%,100% {\n    transform:translateY(0);\n    opacity:.35\n  }\n  30% {\n    transform:translateY(-4px);\n    opacity:1\n  }\n}\n.waqt-chat-input-area {\n  padding:10px;\n  border-top:1px solid #eee;\n  display:flex;\n  gap:7px;\n  box-sizing:border-box\n}\n#waqt-chat-input {\n  flex:1;\n  min-width:0;\n  height:40px;\n  border:1px solid #ddd;\n  border-radius:10px;\n  padding:0 12px;\n  outline:0;\n  font-family:inherit;\n  font-size:12px;\n  direction:rtl;\n  box-sizing:border-box\n}\n#waqt-chat-input:focus {\n  border-color:#111\n}\n#waqt-chat-send {\n  width:40px;\n  height:40px;\n  border:0;\n  border-radius:10px;\n  background:#111;\n  color:#fff;\n  cursor:pointer;\n  display:flex;\n  align-items:center;\n  justify-content:center;\n  flex-shrink:0\n}\n#waqt-chat-send:disabled {\n  opacity:.5;\n  cursor:default\n}\n#waqt-chat-send svg {\n  width:17px;\n  height:17px\n}\n@media(max-width:768px) {\n  #waqt-chat-widget {\n    right:14px!important;\n    bottom:105px!important\n  }\n  #waqt-chat-button {\n    width:46px!important;\n    height:46px!important;\n    bottom:0!important;\n    margin:0!important\n  }\n  #waqt-chat-button svg {\n    width:22px!important;\n    height:22px!important;\n    min-width:22px!important;\n    max-width:22px!important;\n    min-height:22px!important;\n    max-height:22px!important\n  }\n  #waqt-chat-box {\n    right:0;\n    bottom:60px;\n    width:310px;\n    max-width:calc(100vw - 28px);\n    height:390px;\n    max-height:70vh;\n    border-radius:16px;\n    overflow:hidden\n  }\n  .waqt-chat-content {\n    flex:1;\n    min-height:0;\n    max-height:none!important;\n    height:auto;\n    overflow-y:auto!important;\n    overflow-x:hidden!important;\n    padding:16px;\n    -webkit-overflow-scrolling:touch;\n    scrollbar-width:thin\n  }\n  .waqt-questions {\n    height:auto;\n    max-height:none!important;\n    overflow:visible!important;\n    display:flex;\n    flex-wrap:wrap;\n    gap:6px;\n    width:100%\n  }\n  .waqt-question {\n    font-size:10.5px;\n    padding:6px 10px;\n    white-space:nowrap\n  }\n}\n@media(max-width:360px) {\n  #waqt-chat-box {\n    width:calc(100vw - 28px);\n    max-width:calc(100vw - 28px)\n  }\n  .waqt-question {\n    font-size:10px;\n    padding:5px 9px\n  }\n}\n@media(prefers-reduced-motion:reduce) {\n  #waqt-chat-button {\n    transition:box-shadow .2s ease\n  }\n  #waqt-chat-box {\n    transition:opacity .2s ease,transform .2s ease,visibility .2s ease\n  }\n  .waqt-typing-dot {\n    animation:none\n  }\n}\n', L = '\x3cdiv id\x3d"waqt-chat-widget"\x3e\n  \x3cdiv id\x3d"waqt-chat-box"\x3e\n    \x3cdiv class\x3d"waqt-chat-header"\x3e\n      \x3cdiv class\x3d"waqt-chat-brand"\x3e\n        \x3cdiv class\x3d"waqt-chat-logo"\x3e\n          \x3cimg src\x3d"__WAQT_LOCAL_LOGO__" alt\x3d"WAQT"\x3e\n        \x3c/div\x3e\n        \x3cdiv\x3e\n          \x3cdiv class\x3d"waqt-chat-title"\x3e\n            WAQT Assistant\n          \x3c/div\x3e\n          \x3cdiv class\x3d"waqt-chat-status"\x3e\n            \u0643\u064a\u0641 \u064a\u0645\u0643\u0646\u0646\u0627 \u0645\u0633\u0627\u0639\u062f\u062a\u0643\u061f\n          \x3c/div\x3e\n        \x3c/div\x3e\n      \x3c/div\x3e\n      \x3cdiv class\x3d"waqt-chat-header-actions"\x3e\n        \x3cbutton id\x3d"waqt-chat-reset" type\x3d"button" aria-label\x3d"\u0628\u062f\u0621 \u0645\u062d\u0627\u062f\u062b\u0629 \u062c\u062f\u064a\u062f\u0629" title\x3d"\u0628\u062f\u0621 \u0645\u062d\u0627\u062f\u062b\u0629 \u062c\u062f\u064a\u062f\u0629"\x3e\n          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">\n  <path d="M13.9998 8H18.9998V3M18.7091 16.3569C17.7772 17.7918 16.4099 18.8902 14.8079 19.4907C13.2059 20.0913 11.4534 20.1624 9.80791 19.6937C8.16246 19.225 6.71091 18.2413 5.66582 16.8867C4.62073 15.5321 4.03759 13.878 4.00176 12.1675C3.96593 10.4569 4.47903 8.78001 5.46648 7.38281C6.45392 5.98561 7.86334 4.942 9.48772 4.40479C11.1121 3.86757 12.8661 3.86499 14.4919 4.39795C16.1177 4.93091 17.5298 5.97095 18.5209 7.36556" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>\n</svg>\n        \x3c/button\x3e\n        \x3cbutton id\x3d"waqt-chat-close" type\x3d"button" aria-label\x3d"\u0625\u063a\u0644\u0627\u0642"\x3e\n          \x3csvg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18"\x3e\x3cpath fill="currentColor" d="M1.99.99c-.407 0-.773.247-.926.624-.153.377-.063.81.229 1.093L7.586 9l-6.293 6.293c-.261.25-.367.623-.275.974.091.35.365.624.715.715.35.092.723-.014.974-.275L9 10.414l6.293 6.293c.25.261.623.367.974.275.35-.091.624-.365.715-.715.092-.35-.014-.723-.275-.974L10.414 9l6.293-6.293c.296-.287.385-.727.224-1.107-.16-.38-.538-.622-.95-.61-.26.008-.507.117-.688.303L9 7.586 2.707 1.293C2.519 1.099 2.26.99 1.99.99z"\x3e\x3c/path\x3e\x3c/svg\x3e\n        \x3c/button\x3e\n      \x3c/div\x3e\n    \x3c/div\x3e\n    \x3cdiv class\x3d"waqt-chat-content" id\x3d"waqt-chat-content"\x3e\n    \x3c/div\x3e\n    \x3cform class\x3d"waqt-chat-input-area" id\x3d"waqt-chat-form"\x3e\n      \x3cinput id\x3d"waqt-chat-input" type\x3d"text" placeholder\x3d"\u0627\u0643\u062a\u0628 \u0633\u0624\u0627\u0644\u0643..." autocomplete\x3d"off"\x3e\n      \x3cbutton id\x3d"waqt-chat-send" type\x3d"submit" aria-label\x3d"\u0625\u0631\u0633\u0627\u0644"\x3e\n        \x3csvg viewBox\x3d"0 0 24 24" fill\x3d"none" xmlns\x3d"http://www.w3.org/2000/svg"\x3e\n          \x3cpath d\x3d"M21 3L10.5 13.5" stroke\x3d"currentColor" stroke-width\x3d"2" stroke-linecap\x3d"round"/\x3e\n          \x3cpath d\x3d"M21 3L14.5 21L10.5 13.5L3 9.5L21 3Z" stroke\x3d"currentColor" stroke-width\x3d"2" stroke-linejoin\x3d"round"/\x3e\n        \x3c/svg\x3e\n      \x3c/button\x3e\n    \x3c/form\x3e\n  \x3c/div\x3e\n  \x3cbutton id\x3d"waqt-chat-button" type\x3d"button" aria-label\x3d"\u0641\u062a\u062d \u0645\u0633\u0627\u0639\u062f WAQT"\x3e\n    \x3csvg viewBox\x3d"0 0 24 24" fill\x3d"none" xmlns\x3d"http://www.w3.org/2000/svg"\x3e\n      \x3cpath d\x3d"M17 18.4302H13L8.54999 21.3902C7.88999 21.8302 7 21.3602 7 20.5602V18.4302C4 18.4302 2 16.4302 2 13.4302V7.43018C2 4.43018 4 2.43018 7 2.43018H17C20 2.43018 22 4.43018 22 7.43018V13.4302C22 16.4302 20 18.4302 17 18.4302Z" stroke\x3d"#fff" stroke-width\x3d"1.5" stroke-miterlimit\x3d"10" stroke-linecap\x3d"round" stroke-linejoin\x3d"round"/\x3e\n      \x3cpath d\x3d"M11.9998 11.3599V11.1499C11.9998 10.4699 12.4198 10.1099 12.8398 9.81989C13.2498 9.53989 13.6598 9.1799 13.6598 8.5199C13.6598 7.5999 12.9198 6.85986 11.9998 6.85986C11.0798 6.85986 10.3398 7.5999 10.3398 8.5199" stroke\x3d"#fff" stroke-width\x3d"1.5" stroke-linecap\x3d"round" stroke-linejoin\x3d"round"/\x3e\n      \x3cpath d\x3d"M11.9955 13.75H12.0045" stroke\x3d"#fff" stroke-width\x3d"1.5" stroke-linecap\x3d"round" stroke-linejoin\x3d"round"/\x3e\n    \x3c/svg\x3e\n  \x3c/button\x3e\n\x3c/div\x3e', Da = "waqt-chat-widget-styles", X = document.getElementById(Da);
  X && X.parentNode && X.parentNode.removeChild(X);
  var H = document.createElement("style");
  H.id = Da;
  H.type = "text/css";
  H.appendChild(document.createTextNode(K));
  document.getElementsByTagName("head")[0] ? document.getElementsByTagName("head")[0].appendChild(H) : document.body && document.body.appendChild(H);
  K = document.createElement("div");
  K.innerHTML = L.replace("__WAQT_LOCAL_LOGO__", localRoot + "assets/branding/waqt-chat-avatar.jpg");
  document.body && document.body.appendChild(K.firstChild);
  var la = "__waqtSmartAssistant";
  (L = window[la]) && L.destroy && L.destroy();
  var F = document.getElementById("waqt-chat-widget"), G = document.getElementById("waqt-chat-button"), A = document.getElementById("waqt-chat-box");
  L = document.getElementById("waqt-chat-close");
  K = document.getElementById("waqt-chat-reset");
  var Y = document.getElementById("waqt-chat-form"), D = document.getElementById("waqt-chat-input"), w = document.getElementById("waqt-chat-content"), V = document.getElementById("waqt-chat-send");
  if (F && G && A && L && K && Y && D && w && V) {
    var S = !1, ca = "waqtAssistantSessionV3", Oa = "waqtAssistantPreferencesV3", za = "waqtAssistantUnknownV3", ra = "waqtAssistantEventsV3", Ra = 40, Ga = 120, T = 40, Ja = 5, q = {
      home : localRoot + "index.html", tracking : localRoot + "pages/track-order.html", shipping : localRoot + "pages/shipping.html", returns : localRoot + "pages/returns.html", contact : localRoot + "pages/contact.html", about : localRoot + "pages/about.html", products : localRoot + "pages/shop.html", payment : localRoot + "pages/waqt-payment.html"
    }, J = {
      get : function(a, b) {
        try {
          var c = JSON.parse(localStorage.getItem(a));
          return c === null || typeof c === "undefined" ? b : c
        } catch (d) {
          return b
        }
      }, set : function(a, b) {
        try {
          localStorage.setItem(a, JSON.stringify(b))
        } catch (c) {}
      }, sget : function(a, b) {
        try {
          var c = JSON.parse(sessionStorage.getItem(a));
          return c === null || typeof c === "undefined" ? b : c
        } catch (d) {
          return b
        }
      }, sset : function(a, b) {
        try {
          sessionStorage.setItem(a, JSON.stringify(b))
        } catch (c) {}
      }
    }, n = {
      ORDER : "\u0637\u0644\u0628;\u0627\u0648\u0631\u062f\u0631;\u0627\u0644\u0627\u0648\u0631\u062f\u0631;\u0627\u0644\u0634\u062d\u0646\u0647;\u0627\u0644\u0634\u062d\u0646;\u0637\u0644\u0628\u064a;\u0627\u0648\u0631\u062f\u0631\u0649;\u0627\u0644\u0627\u0648\u0631\u062f\u0631 \u0628\u062a\u0627\u0639\u064a;\u0627\u0644\u0637\u0644\u0628 \u0628\u062a\u0627\u0639\u064a;\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628".split(";"), TRACKING : "\u062a\u062a\u0628\u0639;\u0645\u062a\u0627\u0628\u0639\u0647;\u0645\u062a\u0627\u0628\u0639\u0629;\u0627\u062a\u0627\u0628\u0639 \u0627\u0644\u0637\u0644\u0628;\u0627\u0639\u0631\u0641 \u0645\u0643\u0627\u0646 \u0627\u0644\u0637\u0644\u0628;\u0627\u0639\u0631\u0641 \u0627\u0644\u0634\u062d\u0646\u0647;\u0645\u0643\u0627\u0646 \u0627\u0644\u0637\u0644\u0628;\u0645\u0643\u0627\u0646 \u0637\u0644\u0628\u064a;\u0627\u0644\u0637\u0644\u0628 \u0641\u064a\u0646;\u0637\u0644\u0628\u064a \u0641\u064a\u0646;\u0627\u0644\u0634\u062d\u0646\u0647 \u0641\u064a\u0646;\u0627\u0644\u0634\u062d\u0646\u0647 \u0648\u0635\u0644\u062a \u0641\u064a\u0646;\u0627\u0644\u0627\u0648\u0631\u062f\u0631 \u0641\u064a\u0646;\u0641\u064a\u0646 \u0627\u0644\u0627\u0648\u0631\u062f\u0631;\u0648\u0635\u0644 \u0641\u064a\u0646;\u0648\u0635\u0644 \u0644\u062d\u062f \u0641\u064a\u0646;\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0629;\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a;\u0627\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a;\u062a\u0627\u0628\u0639 \u0627\u0644\u0637\u0644\u0628;\u062d\u0627\u0644\u0647 \u0627\u0644\u0637\u0644\u0628;\u062d\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628".split(";"), SHIPPING : "\u0634\u062d\u0646;\u0627\u0644\u0634\u062d\u0646;\u062a\u0648\u0635\u064a\u0644;\u0627\u0644\u062a\u0648\u0635\u064a\u0644;\u064a\u0648\u0635\u0644;\u0647\u064a\u0648\u0635\u0644;\u0627\u0644\u0648\u0635\u0648\u0644;\u0645\u064a\u0639\u0627\u062f \u0627\u0644\u0648\u0635\u0648\u0644;\u0645\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644;\u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646;\u0628\u064a\u0627\u062e\u062f \u0643\u0627\u0645 \u064a\u0648\u0645;\u0647\u064a\u0648\u0635\u0644 \u0627\u0645\u062a\u0649;\u0627\u0644\u0634\u062d\u0646 \u0628\u064a\u0627\u062e\u062f \u0648\u0642\u062a;\u0627\u0644\u0634\u062d\u0646 \u0628\u064a\u0627\u062e\u062f \u0643\u0627\u0645;\u0627\u0644\u0645\u062d\u0627\u0641\u0638\u0627\u062a;\u0645\u062d\u0627\u0641\u0638\u0647;\u0645\u062d\u0627\u0641\u0638\u0629;\u0628\u062a\u0648\u0635\u0644\u0648\u0627;\u062a\u0634\u062d\u0646\u0648\u0627".split(";"), PAYMENT : "\u062f\u0641\u0639;\u0627\u0644\u062f\u0641\u0639;\u0627\u062f\u0641\u0639;\u0641\u0644\u0648\u0633;\u0643\u0627\u0634;\u0646\u0642\u062f\u064a;\u0627\u0633\u062a\u0644\u0627\u0645;\u062a\u062d\u0635\u064a\u0644;\u062d\u0633\u0627\u0628;\u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645;\u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639;\u0627\u062f\u0641\u0639 \u0627\u0632\u0627\u064a;\u0647\u062d\u0627\u0633\u0628 \u0627\u0632\u0627\u064a".split(";"), RETURN : "\u0627\u0633\u062a\u0631\u062c\u0627\u0639;\u0627\u0631\u062c\u0627\u0639;\u0631\u062c\u0648\u0639;\u064a\u0631\u062c\u0639;\u0627\u0631\u062c\u0639\u0647;\u0627\u0631\u062c\u0639\u0647\u0627;\u0639\u0627\u064a\u0632 \u0627\u0631\u062c\u0639;\u0639\u0627\u0648\u0632 \u0627\u0631\u062c\u0639;\u0627\u0631\u062c\u0639 \u0627\u0644\u0645\u0646\u062a\u062c;\u0627\u0631\u062c\u0639 \u0627\u0644\u0637\u0644\u0628;\u0627\u0633\u062a\u0631\u062f \u0641\u0644\u0648\u0633\u064a;\u0641\u0644\u0648\u0633\u064a \u062a\u0631\u062c\u0639;\u0645\u0634 \u0639\u0627\u064a\u0632 \u0627\u0644\u0645\u0646\u062a\u062c;\u0627\u0644\u0645\u0646\u062a\u062c \u0645\u0634 \u0645\u0646\u0627\u0633\u0628;\u0627\u0644\u0645\u0631\u062a\u062c\u0639;\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639;\u0634\u0631\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639".split(";"), EXCHANGE : "\u0627\u0633\u062a\u0628\u062f\u0627\u0644;\u062a\u0628\u062f\u064a\u0644;\u0628\u062f\u0644;\u0627\u0628\u062f\u0644;\u064a\u0628\u062f\u0644;\u0628\u062f\u0644\u0647;\u0628\u062f\u0644\u0647\u0627;\u0639\u0627\u064a\u0632 \u0627\u0628\u062f\u0644;\u0639\u0627\u0648\u0632 \u0627\u0628\u062f\u0644;\u0627\u0633\u062a\u0628\u062f\u0644 \u0627\u0644\u0645\u0646\u062a\u062c;\u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0645\u0646\u062a\u062c;\u0627\u063a\u064a\u0631 \u0627\u0644\u0645\u0646\u062a\u062c;\u0627\u0628\u062f\u0644 \u0627\u0644\u0633\u0627\u0639\u0629;\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644;\u0634\u0631\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644".split(";"), PRODUCT : "\u0633\u0627\u0639\u0647;\u0633\u0627\u0639\u0627\u062a;\u0645\u0646\u062a\u062c;\u0645\u0646\u062a\u062c\u0627\u062a;\u0627\u0644\u0645\u062a\u062c\u0631;\u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a;\u0627\u0644\u0627\u0633\u0639\u0627\u0631;\u0627\u0644\u0633\u0639\u0631;\u0628\u0643\u0627\u0645;\u0643\u0627\u0645 \u0633\u0639\u0631;\u0645\u062a\u0627\u062d;\u0645\u0648\u062c\u0648\u062f;\u062a\u0648\u0641\u0631;\u0627\u0644\u0648\u0627\u0646;\u0644\u0648\u0646;\u0645\u0642\u0627\u0633;\u0645\u0648\u0627\u0635\u0641\u0627\u062a;\u0627\u0641\u0636\u0644 \u0633\u0627\u0639\u0647;\u0627\u0646\u0633\u0628 \u0633\u0627\u0639\u0647;\u0639\u0627\u064a\u0632 \u0627\u0634\u062a\u0631\u064a;\u0639\u0627\u0648\u0632 \u0627\u0634\u062a\u0631\u064a;\u0645\u064a\u0632\u0627\u0646\u064a\u0647;\u0645\u0639\u0627\u064a\u0627".split(";"), CONTACT : "\u0627\u062a\u0648\u0627\u0635\u0644;\u062a\u0648\u0627\u0635\u0644;\u0627\u0643\u0644\u0645\u0643\u0645;\u0627\u0643\u0644\u0645 \u062d\u062f;\u0627\u062a\u0635\u0627\u0644;\u0648\u0627\u062a\u0633\u0627\u0628;\u0631\u0633\u0627\u0644\u0647;\u0631\u0633\u0627\u0644\u0629;\u0627\u0644\u062f\u0639\u0645;\u062e\u062f\u0645\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621;\u062e\u062f\u0645\u0647 \u0627\u0644\u0639\u0645\u0644\u0627\u0621;\u0639\u0627\u064a\u0632 \u0627\u0643\u0644\u0645 \u062d\u062f;\u0639\u0627\u0648\u0632 \u0627\u0643\u0644\u0645 \u062d\u062f;\u0631\u0642\u0645 \u0627\u0644\u062a\u0648\u0627\u0635\u0644;\u0645\u0631\u0627\u0633\u0644\u0647;\u0645\u0631\u0627\u0633\u0644\u0629;\u062e\u062f\u0645\u0647".split(";"), ABOUT : "\u0645\u064a\u0646 \u0627\u0646\u062a\u0648;\u0645\u0646 \u0627\u0646\u062a\u0645;\u0639\u0646 \u0648\u0642\u062a;\u0639\u0646 waqt;\u0639\u0646 \u0627\u0644\u0628\u0631\u0627\u0646\u062f;\u0627\u064a\u0647 \u0648\u0642\u062a;\u0645\u064a\u0646 \u0648\u0642\u062a;\u0627\u064a\u0647 \u0627\u0644\u0628\u0631\u0627\u0646\u062f;\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0639\u0646\u0643\u0645;\u0646\u0628\u0630\u0647 \u0639\u0646\u0643\u0645".split(";"), COMPLAINT : "\u0645\u0634\u0643\u0644\u0647;\u0645\u0634\u0643\u0644\u0629;\u0645\u062a\u0636\u0627\u064a\u0642;\u0634\u0643\u0648\u064a;\u0634\u0643\u0648\u0649;\u0627\u0634\u062a\u0643\u064a;\u0627\u062a\u0627\u062e\u0631;\u0627\u062a\u0623\u062e\u0631;\u0645\u062a\u0627\u062e\u0631;\u0645\u062a\u0623\u062e\u0631;\u063a\u0644\u0637;\u0645\u0643\u0633\u0648\u0631;\u0639\u064a\u0628;\u062e\u0631\u0628\u0627\u0646;\u0628\u0627\u064a\u0638;\u0628\u0627\u064a\u0638\u0647;\u0645\u0634 \u0631\u0627\u0636\u064a;\u0648\u0635\u0644\u0646\u064a \u063a\u0644\u0637;\u0648\u0635\u0644 \u063a\u0644\u0637;\u0627\u0644\u0637\u0644\u0628 \u0627\u062a\u0627\u062e\u0631;\u0627\u0644\u0637\u0644\u0628 \u0645\u062a\u0627\u062e\u0631;\u0627\u0644\u0645\u0646\u062a\u062c \u0641\u064a\u0647 \u0645\u0634\u0643\u0644\u0629".split(";"), OFFERS : "\u0639\u0631\u0648\u0636;\u0639\u0631\u0636;\u062e\u0635\u0648\u0645\u0627\u062a;\u062e\u0635\u0645;\u062a\u062e\u0641\u064a\u0636\u0627\u062a;\u062a\u062e\u0641\u064a\u0636;sale;discount;\u0643\u0648\u0628\u0648\u0646;\u0643\u0648\u062f \u062e\u0635\u0645".split(";"), LOCATIONS : "\u0627\u0644\u0642\u0627\u0647\u0631\u0647;\u0627\u0644\u062c\u064a\u0632\u0647;\u0627\u0644\u0627\u0633\u0643\u0646\u062f\u0631\u064a\u0647;\u0627\u0644\u062f\u0642\u0647\u0644\u064a\u0647;\u0627\u0644\u0645\u0646\u0635\u0648\u0631\u0647;\u0627\u0644\u0634\u0631\u0642\u064a\u0647;\u0627\u0644\u063a\u0631\u0628\u064a\u0647;\u0627\u0644\u0645\u0646\u0648\u0641\u064a\u0647;\u0627\u0644\u0642\u0644\u064a\u0648\u0628\u064a\u0647;\u0627\u0644\u0628\u062d\u064a\u0631\u0647;\u062f\u0645\u064a\u0627\u0637;\u0627\u0644\u0633\u0648\u064a\u0633;\u0628\u0648\u0631\u0633\u0639\u064a\u062f;\u0627\u0644\u0627\u0633\u0645\u0627\u0639\u064a\u0644\u064a\u0647;\u0627\u0633\u064a\u0648\u0637;\u0633\u0648\u0647\u0627\u062c;\u0642\u0646\u0627;\u0627\u0644\u0627\u0642\u0635\u0631;\u0627\u0633\u0648\u0627\u0646;\u0627\u0644\u0641\u064a\u0648\u0645;\u0628\u0646\u064a \u0633\u0648\u064a\u0641;\u0627\u0644\u0645\u0646\u064a\u0627".split(";"), COLORS : "\u0627\u0633\u0648\u062f \u0633\u0648\u062f\u0627\u0621 \u0627\u0628\u064a\u0636 \u0628\u064a\u0636\u0627\u0621 \u0627\u0632\u0631\u0642 \u0632\u0631\u0642\u0627\u0621 \u0627\u062d\u0645\u0631 \u062d\u0645\u0631\u0627\u0621 \u0641\u0636\u064a \u0630\u0647\u0628\u064a".split(" ")
    }, La = "\u0637\u0644\u0628 \u0627\u0648\u0631\u062f\u0631 \u0641\u064a\u0646 \u0643\u0627\u0645 \u0645\u0648\u062c\u0648\u062f \u0639\u0627\u064a\u0632 \u0639\u0627\u0648\u0632 \u0627\u0632\u0627\u064a \u0643\u064a\u0641 \u0648\u0642\u062a \u0641\u0644\u0648\u0633 \u0645\u0646\u062a\u062c".split(" "), y = {
      tracking : "\u0641\u064a\u0646 \u0627\u0644\u0627\u0648\u0631\u062f\u0631;\u0627\u0644\u0637\u0644\u0628 \u0648\u0635\u0644 \u0641\u064a\u0646;\u0639\u0627\u064a\u0632 \u0627\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628;\u0639\u0627\u064a\u0632 \u0627\u0639\u0631\u0641 \u0627\u0644\u0634\u062d\u0646\u0647 \u0641\u064a\u0646;\u0645\u0643\u0627\u0646 \u0627\u0644\u0637\u0644\u0628;\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628;\u0627\u0644\u0627\u0648\u0631\u062f\u0631 \u0641\u064a\u0646;\u0641\u064a\u0646 \u0627\u0644\u0635\u0641\u062d\u0629".split(";"), shipping : "\u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646;\u0645\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644;\u0627\u0644\u0634\u062d\u0646 \u0628\u064a\u0627\u062e\u062f;\u0628\u064a\u0627\u062e\u062f \u0643\u0627\u0645 \u064a\u0648\u0645;\u0647\u064a\u0648\u0635\u0644 \u0627\u0645\u062a\u0649;\u0628\u062a\u0648\u0635\u0644\u0648\u0627 \u0644\u0644\u0645\u062d\u0627\u0641\u0638\u0627\u062a;\u0628\u062a\u0648\u0635\u0644\u0648\u0627 \u0644\u0644\u0645\u0646\u0635\u0648\u0631\u0647;\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646".split(";"), payment : ["\u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645", "\u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639", "\u0627\u062f\u0641\u0639 \u0627\u0632\u0627\u064a", "\u0647\u062d\u0627\u0633\u0628 \u0627\u0632\u0627\u064a"], "return" : "\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639;\u0634\u0631\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639;\u0627\u0632\u0627\u064a \u0627\u0631\u062c\u0639 \u0627\u0644\u0645\u0646\u062a\u062c;\u064a\u0646\u0641\u0639 \u0627\u0631\u062c\u0639 \u0627\u0644\u0645\u0646\u062a\u062c;\u0639\u0627\u064a\u0632 \u0627\u0631\u062c\u0639;\u0639\u0627\u0648\u0632 \u0627\u0631\u062c\u0639".split(";"), exchange : "\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644;\u0634\u0631\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644;\u0627\u0632\u0627\u064a \u0627\u0628\u062f\u0644 \u0627\u0644\u0645\u0646\u062a\u062c;\u064a\u0646\u0641\u0639 \u0627\u0628\u062f\u0644 \u0627\u0644\u0645\u0646\u062a\u062c;\u0639\u0627\u064a\u0632 \u0627\u0628\u062f\u0644;\u0639\u0627\u0648\u0632 \u0627\u0628\u062f\u0644".split(";"), returns_combined : ["\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", "\u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", "\u0634\u0631\u0648\u0637 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", "\u0646\u0638\u0627\u0645 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", "\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0645\u0631\u062a\u062c\u0639 \u0648\u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644"], products : "\u0627\u0644\u0633\u0627\u0639\u0629 \u0628\u0643\u0627\u0645;\u0627\u0644\u0633\u0639\u0631 \u0643\u0627\u0645;\u0639\u0646\u062f\u0643\u0645 \u0633\u0627\u0639\u0627\u062a;\u0639\u0627\u064a\u0632 \u0633\u0627\u0639\u0629;\u0639\u0627\u0648\u0632 \u0633\u0627\u0639\u0629;\u0633\u0627\u0639\u0629 \u0633\u0648\u062f\u0627\u0621;\u0645\u0639\u0627\u064a\u0627 500 \u062c\u0646\u064a\u0647".split(";"), contact : ["\u0639\u0627\u064a\u0632 \u0627\u0643\u0644\u0645 \u062d\u062f", "\u0639\u0627\u0648\u0632 \u0627\u0643\u0644\u0645 \u062d\u062f", "\u062e\u062f\u0645\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621", "\u0631\u0642\u0645 \u0627\u0644\u0648\u0627\u062a\u0633\u0627\u0628", "\u0627\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0627\u0643\u0645"], about : ["\u0645\u064a\u0646 \u0627\u0646\u062a\u0648", "\u0645\u0646 \u0627\u0646\u062a\u0645", "\u0639\u0646 \u0627\u0644\u0628\u0631\u0627\u0646\u062f", "\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0639\u0646\u0643\u0645", "\u0627\u064a\u0647 waqt"], complaint : "\u0627\u0644\u0637\u0644\u0628 \u0627\u062a\u0627\u062e\u0631;\u0627\u0644\u0637\u0644\u0628 \u0645\u062a\u0627\u062e\u0631;\u0627\u0644\u0633\u0627\u0639\u0629 \u0648\u0635\u0644\u062a \u0645\u0643\u0633\u0648\u0631\u0629;\u0648\u0635\u0644\u0646\u064a \u0645\u0646\u062a\u062c \u063a\u0644\u0637;\u0641\u064a \u0645\u0634\u0643\u0644\u0629 \u0641\u064a \u0627\u0644\u0637\u0644\u0628;\u0639\u0627\u064a\u0632 \u0627\u0634\u062a\u0643\u064a".split(";"), offers : ["\u0641\u064a \u0639\u0631\u0648\u0636", "\u0641\u064a \u062e\u0635\u0648\u0645\u0627\u062a", "\u0639\u0646\u062f\u0643\u0645 \u062a\u062e\u0641\u064a\u0636\u0627\u062a", "\u0641\u064a sale", "\u0643\u0648\u062f \u062e\u0635\u0645"]
    }, v = [{
      id : "complaint", domain : "support", priority : 100, keywords : n.COMPLAINT, phrases : y.complaint, negativeKeywords : [], answer : "", state : "COMPLAINT", followUpQuestions : []
    }, {
      id : "returns_policy", domain : "returns", priority : 88, keywords : n.RETURN.concat(n.EXCHANGE), phrases : y.returns_combined, negativeKeywords : [], answer : "\u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u0627\u0637\u0644\u0627\u0639 \u0639\u0644\u0649 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639 \u0648\u0634\u0631\u0648\u0637\u0647\u0627 \u0645\u0646 \u0647\u0646\u0627.", link : q.returns, linkText : "\u0639\u0631\u0636 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", state : "RETURNS_SUPPORT", followUpQuestions : ["\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0645\u0627 \u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }, {
      id : "tracking", domain : "order", priority : 82, keywords : n.TRACKING, phrases : y.tracking, negativeKeywords : ["\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646", "\u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646", "\u0645\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644"], answer : "\u064a\u0645\u0643\u0646\u0643 \u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u0643 \u0645\u0646 \u0635\u0641\u062d\u0629 \u00ab\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628\u00bb \u0628\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u0641\u064a \u0627\u0644\u0637\u0644\u0628.", link : q.tracking, linkText : "\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u0643", state : "ORDER_SUPPORT", followUpQuestions : ["\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f", "\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }, {
      id : "shipping", domain : "delivery", priority : 78, keywords : n.SHIPPING, phrases : y.shipping, negativeKeywords : ["\u0641\u064a\u0646 \u0627\u0644\u0627\u0648\u0631\u062f\u0631", "\u0627\u0644\u0637\u0644\u0628 \u0641\u064a\u0646", "\u062a\u062a\u0628\u0639 \u0627\u0644\u0637\u0644\u0628"], answer : "\u0646\u0648\u0641\u0631 \u0634\u062d\u0646\u064b\u0627 \u0633\u0631\u064a\u0639\u064b\u0627 \u0625\u0644\u0649 \u0645\u062e\u062a\u0644\u0641 \u0627\u0644\u0645\u062d\u0627\u0641\u0638\u0627\u062a. \u0645\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644 \u062a\u0639\u062a\u0645\u062f \u0639\u0644\u0649 \u0627\u0644\u0645\u062d\u0627\u0641\u0638\u0629 \u0648\u0634\u0631\u0643\u0629 \u0627\u0644\u0634\u062d\u0646.", link : q.shipping, linkText : "\u0639\u0631\u0636 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644", state : "SHIPPING_SUPPORT", followUpQuestions : ["\u0647\u0644 \u064a\u0648\u062c\u062f \u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645\u061f", "\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f"]
    }, {
      id : "payment", domain : "payment", priority : 76, keywords : n.PAYMENT, phrases : y.payment, negativeKeywords : ["\u0627\u0644\u0633\u0627\u0639\u0647 \u0628\u0643\u0627\u0645", "\u0627\u0644\u0633\u0639\u0631", "\u0633\u0639\u0631 \u0627\u0644\u0645\u0646\u062a\u062c"], answer : "\u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645\u060c \u062d\u0633\u0628 \u0637\u0631\u064a\u0642\u0629 \u0627\u0644\u062f\u0641\u0639 \u0627\u0644\u0645\u062a\u0627\u062d\u0629 \u0644\u0644\u0637\u0644\u0628.", link : q.payment, linkText : "\u0639\u0631\u0636 \u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639 \u0627\u0644\u0645\u062a\u0627\u062d\u0629", state : "ORDER_SUPPORT", followUpQuestions : ["\u0645\u0627 \u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f", "\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }, {
      id : "exchange", domain : "returns", priority : 74, keywords : n.EXCHANGE, phrases : y.exchange, negativeKeywords : [], answer : "\u064a\u0645\u0643\u0646\u0643 \u0637\u0644\u0628 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u062e\u0644\u0627\u0644 14 \u064a\u0648\u0645\u064b\u0627 \u0648\u0641\u0642\u064b\u0627 \u0644\u0634\u0631\u0648\u0637 WAQT.", link : q.returns, linkText : "\u0639\u0631\u0636 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", state : "RETURNS_SUPPORT", followUpQuestions : ["\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0645\u0627 \u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }, {
      id : "return", domain : "returns", priority : 74, keywords : n.RETURN, phrases : y["return"], negativeKeywords : [], answer : "\u064a\u0645\u0643\u0646\u0643 \u0637\u0644\u0628 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639 \u062e\u0644\u0627\u0644 14 \u064a\u0648\u0645\u064b\u0627 \u0648\u0641\u0642\u064b\u0627 \u0644\u0634\u0631\u0648\u0637 WAQT.", link : q.returns, linkText : "\u0639\u0631\u0636 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639", state : "RETURNS_SUPPORT", followUpQuestions : ["\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u0645\u0627 \u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }, {
      id : "offers", domain : "catalog", priority : 58, keywords : n.OFFERS, phrases : y.offers, negativeKeywords : [], answer : "\u062a\u0642\u062f\u0631 \u062a\u0634\u0648\u0641 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a \u0627\u0644\u0645\u062a\u0627\u062d\u0629 \u062d\u0627\u0644\u064a\u064b\u0627 \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0645\u0646 \u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u062a\u062c\u0631\u060c \u0648\u0623\u064a \u0639\u0631\u0648\u0636 \u0645\u062a\u0627\u062d\u0629 \u0647\u062a\u0638\u0647\u0631 \u0647\u0646\u0627\u0643.", link : q.products, linkText : "\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a", state : "SHOPPING_GUIDANCE", followUpQuestions : ["\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }, {
      id : "products", domain : "catalog", priority : 56, keywords : n.PRODUCT, phrases : y.products, negativeKeywords : ["\u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645", "\u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639", "\u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0634\u062d\u0646"], answer : "\u062a\u0642\u062f\u0631 \u062a\u0634\u0648\u0641 \u0627\u0644\u0633\u0627\u0639\u0627\u062a \u0648\u0627\u0644\u062e\u064a\u0627\u0631\u0627\u062a \u0627\u0644\u0645\u062a\u0627\u062d\u0629 \u062d\u0627\u0644\u064a\u064b\u0627 \u0645\u0646 \u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a.", link : q.products, linkText : "\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a", state : "SHOPPING_GUIDANCE", followUpQuestions : ["\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f", "\u0645\u0627 \u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639 \u0627\u0644\u0645\u062a\u0627\u062d\u0629\u061f"]
    }, {
      id : "contact", domain : "support", priority : 72, keywords : n.CONTACT, phrases : y.contact, negativeKeywords : [], answer : "\u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT \u0645\u0628\u0627\u0634\u0631\u0629 \u0645\u0646 \u062e\u0644\u0627\u0644 \u0635\u0641\u062d\u0629 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0648\u0633\u0646\u0633\u0627\u0639\u062f\u0643 \u0641\u064a \u0627\u0633\u062a\u0641\u0633\u0627\u0631\u0643.", link : q.contact, linkText : "\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 WAQT", state : "CONTACT", followUpQuestions : ["\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f", "\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a"]
    }, {
      id : "about", domain : "brand", priority : 45, keywords : n.ABOUT, phrases : y.about, negativeKeywords : ["\u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646", "\u0645\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644"], answer : "WAQT \u0645\u062a\u062c\u0631 \u064a\u0647\u062a\u0645 \u0628\u062a\u0642\u062f\u064a\u0645 \u0645\u0646\u062a\u062c\u0627\u062a \u0645\u062e\u062a\u0627\u0631\u0629 \u0628\u0639\u0646\u0627\u064a\u0629\u060c \u0645\u0639 \u0627\u0644\u062a\u0631\u0643\u064a\u0632 \u0639\u0644\u0649 \u0627\u0644\u062c\u0648\u062f\u0629 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629 \u0648\u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0639\u0627\u062f\u0644 \u0648\u062a\u062c\u0631\u0628\u0629 \u0634\u0631\u0627\u0621 \u0628\u0633\u064a\u0637\u0629 \u0648\u0648\u0627\u0636\u062d\u0629.", link : q.about, linkText : "\u0627\u0639\u0631\u0641 \u0627\u0644\u0645\u0632\u064a\u062f \u0639\u0646 WAQT", state : "BROWSING", followUpQuestions : ["\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a", "\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f"]
    }];
    Ia();
    var ia = "\u0645\u0627 \u0637\u0631\u0642 \u0627\u0644\u062f\u0641\u0639 \u0627\u0644\u0645\u062a\u0627\u062d\u0629\u061f;\u0645\u0627 \u0645\u062f\u0629 \u0627\u0644\u0634\u062d\u0646 \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0644\u061f;\u0643\u064a\u0641 \u0623\u062a\u062a\u0628\u0639 \u0637\u0644\u0628\u064a\u061f;\u0645\u0627 \u0633\u064a\u0627\u0633\u0629 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u061f;\u062a\u0635\u0641\u062d \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a;\u0643\u064a\u0641 \u0623\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643\u0645\u061f".split(";"), k = {
      lastIntent : null, previousIntent : null, lastEntities : {}, recentQuestions : [], recentTopics : [], state : "BROWSING", pendingClarification : null, pendingIntent : null, pendingOptions : [], turnsSinceIntent : 0
    }, M = pa(), z = [];
    S && (window.runAssistantTests = Ua);
    var Ba = function(a) {
      !na(A, "open") || A.contains(a.target) || G.contains(a.target) || ja()
    }, Ca = function() {
      setTimeout(N, 150)
    };
    G.addEventListener("click", function(a) {
      a && a.preventDefault && a.preventDefault();
      a && a.stopPropagation && a.stopPropagation();
      try {
        var b = document.activeElement;
        b && b !== G && typeof b.blur === "function" && b.blur()
      } catch (c) {}
      na(A, "open") ? ja() : (Z(A, "open"), C("assistant_opened"));
      setTimeout(function() {
        try {
          D && document.activeElement === D && D.blur();
          var c = document.activeElement;
          c && c !== document.body && c !== G && typeof c.blur === "function" && c.blur()
        } catch (d) {}
      }, 50)
    });
    L.addEventListener("click", function(a) {
      a.stopPropagation();
      ja()
    });
    K.addEventListener("click", function(a) {
      a.stopPropagation();
      z = [];
      k = {
        lastIntent : null, previousIntent : null, lastEntities : {}, recentQuestions : [], recentTopics : [], state : "BROWSING", pendingClarification : null, pendingIntent : null, pendingOptions : [], turnsSinceIntent : 0
      };
      M.clear();
      try {
        sessionStorage.removeItem(ca)
      } catch (b) {}
      w.innerHTML = "";
      A.style.height = "";
      Aa();
      w.scrollTop = 0;
      C("conversation_reset")
    });
    A.addEventListener("click", function(a) {
      a.stopPropagation()
    });
    document.addEventListener("click", Ba);
    Y.addEventListener("submit", function(a) {
      a.preventDefault();
      if (a = R(D.value))
      D.value = "", U(a)
    });
    D.addEventListener("keydown", function(a) {
      if (a.key === "Enter" || a.keyCode === 13)
      a.preventDefault(), Y.dispatchEvent && document.createEvent ? (a = document.createEvent("Event"), a.initEvent("submit", !0, !0), Y.dispatchEvent(a)) : U(R(D.value))
    });
    addEventListener("resize", N);
    addEventListener("orientationchange", Ca);
    var ma = !1, Q = [], W = {
      observe : function() {}, disconnect : function() {}
    };
    window.MutationObserver && (W = new MutationObserver(function() {
      ma || (ma = !0, qa(function() {
        N();
        ma = !1
      }))
    }));
    window[la] = {
      destroy : Wa
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ka) : ka()
  }
})();
(function() {
  function E() {
    if (!document.getElementById(n)) {
      var a = document.createElement("style");
      a.id = n;
      a.textContent = "#waqt-instagram-button {\n  position: fixed !important; left: 18px !important; bottom: 20px !important;\n  display: flex !important; align-items: center !important; justify-content: center !important;\n  width: 48px !important; height: 48px !important; padding: 0 !important; margin: 0 !important;\n  box-sizing: border-box !important; border: 1px solid rgba(255,255,255,.9) !important;\n  border-radius: 50% !important; background: #111 !important; color: #fff;\n  box-shadow: 0 8px 24px rgba(0,0,0,.16) !important; z-index: 2147483647 !important;\n  cursor: pointer !important; text-decoration: none !important; opacity: 1 !important; visibility: visible !important;\n  animation: waqtInstagramBreath 4s ease-in-out infinite;\n  transition: transform .35s cubic-bezier(.22,1,.36,1), box-shadow .35s ease, background .35s ease, bottom .25s ease;\n}\n#waqt-instagram-button:hover {\n  background: #181818 !important; transform: translateY(-3px) scale(1.07) !important;\n  box-shadow: 0 12px 30px rgba(0,0,0,.22), 0 0 0 5px rgba(255,255,255,.08) !important;\n}\n#waqt-instagram-button svg {\n  display: block !important; flex-shrink: 0 !important;\n  width: 23px !important; height: 23px !important; min-width: 23px !important; max-width: 23px !important;\n  min-height: 23px !important; max-height: 23px !important; fill: none !important; stroke: #fff !important;\n  stroke-width: 1.8 !important; stroke-linecap: round !important; stroke-linejoin: round !important;\n  transition: transform .35s cubic-bezier(.22,1,.36,1);\n}\n#waqt-instagram-button:hover svg { transform: rotate(-6deg) scale(1.06); }\n#waqt-instagram-button::after {\n  position: absolute; inset: -1px; content: ''; pointer-events: none; opacity: 0;\n  border: 1px solid transparent; border-radius: 50%;\n  transition: border-color .4s ease, transform .4s ease, opacity .4s ease;\n}\n#waqt-instagram-button:hover::after { border-color: rgba(255,255,255,.35); transform: scale(1.12); opacity: 1; }\n#waqt-instagram-tooltip {\n  position: absolute; top: 50%; left: 60px; margin: 0 !important; padding: 8px 12px;\n  transform: translateY(-50%) translateX(-8px); border-radius: 7px; background: #111; color: #fff;\n  font-family: Arial, sans-serif; font-size: 13px; font-weight: 500; line-height: normal; white-space: nowrap;\n  opacity: 0; visibility: hidden; pointer-events: none;\n  transition: opacity .3s ease, transform .35s cubic-bezier(.22,1,.36,1);\n}\n#waqt-instagram-tooltip::before {\n  position: absolute; top: 50%; left: -4px; width: 8px; height: 8px; content: '';\n  transform: translateY(-50%) rotate(45deg); background: #111;\n}\n#waqt-instagram-button:hover #waqt-instagram-tooltip { opacity: 1; visibility: visible; transform: translateY(-50%) translateX(0); }\n@keyframes waqtInstagramBreath {\n  0%, 100% { box-shadow: 0 8px 24px rgba(0,0,0,.16); }\n  50% { box-shadow: 0 10px 28px rgba(0,0,0,.20); }\n}\n@media (max-width: 768px) {\n  #waqt-instagram-button { left: 14px !important; bottom: 105px !important; width: 46px !important; height: 46px !important; }\n  #waqt-instagram-button svg { width: 22px !important; height: 22px !important; min-width: 22px !important; max-width: 22px !important; min-height: 22px !important; max-height: 22px !important; }\n  #waqt-instagram-tooltip { display: none !important; }\n}";
      (document.head || document.body).appendChild(a)
    }
  }

  function p() {
    var a = document.activeElement;
    a && a !== document.body && a !== document.documentElement && typeof a.blur === "function" && a.blur()
  }

  function w() {
    if (document.body && !document.getElementById(f)) {
      var a = document.createElement("a");
      a.id = f;
      a.href = x;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", "Instagram - WAQT");
      a.innerHTML = '\x3csvg viewBox\x3d"0 0 24 24" aria-hidden\x3d"true" focusable\x3d"false"\x3e\x3crect x\x3d"3" y\x3d"3" width\x3d"18" height\x3d"18" rx\x3d"5"\x3e\x3c/rect\x3e\x3ccircle cx\x3d"12" cy\x3d"12" r\x3d"4.2"\x3e\x3c/circle\x3e\x3ccircle cx\x3d"17.4" cy\x3d"6.7" r\x3d"1"\x3e\x3c/circle\x3e\x3c/svg\x3e\x3cspan id\x3d"waqt-instagram-tooltip"\x3eInstagram\x3c/span\x3e';
      a.addEventListener("pointerdown", p, {
        passive : !0
      });
      a.addEventListener("touchstart", p, {
        passive : !0
      });
      a.addEventListener("click", function(b) {
        b.preventDefault();
        b.stopPropagation();
        p();
        window.open(x, "_blank", "noopener,noreferrer")
      });
      document.body.appendChild(a)
    }
  }

  function k() {
    var a = document.getElementById(f);
    if (a)
    if (window.innerWidth > F)
    a.style.setProperty("bottom", "20px", "important");
    else {
      var b = a;
      var c = document.querySelectorAll("*"), y = null, z = -Infinity, A = window.innerWidth, G = window.innerHeight, l;
      for (l = 0; l < c.length; l++) {
        var d = c[l], g = window.getComputedStyle(d), e = d.getBoundingClientRect(), B = G - e.bottom;
        d === b || d.contains(b) || g.display === "none" || g.visibility === "hidden" || parseFloat(g.opacity || "1") === 0 || g.position !== "fixed" && g.position !== "sticky" || B < -5 || B > 80 || e.width < A * .55 || e.height < 45 || e.height > 180 || (d = e.height + e.width / A * 100, d > z && (y = e, z = d))
      }(b = y) ? (b = b.height + (window.innerHeight - b.bottom) + 14, a.style.setProperty("bottom", "calc(" + b + "px + env(safe-area-inset-bottom))", "important")) : a.style.setProperty("bottom", "105px", "important")
    }
  }

  function q() {
    h || (h = H(function() {
      h = 0;
      k()
    }))
  }

  function C() {
    window.setTimeout(k, 150)
  }

  function r() {
    var a;
    E();
    w();
    k();
    for (a = 0; a < D.length; a++)
    t.push(window.setTimeout(k, D[a]));
    window.MutationObserver && document.body && (m = new MutationObserver(function() {
      document.getElementById(f) || w();
      q()
    }), m.observe(document.body, {
      childList : !0, subtree : !0
    }))
  }

  function I() {
    var a = document.getElementById(f), b = document.getElementById(n), c;
    window.removeEventListener("resize", q);
    window.removeEventListener("orientationchange", C);
    document.removeEventListener("DOMContentLoaded", r);
    m && m.disconnect();
    h && J(h);
    for (c = 0; c < t.length; c++)
    window.clearTimeout(t[c]);
    a && a.parentNode && a.parentNode.removeChild(a);
    b && b.parentNode && b.parentNode.removeChild(b);
    window[u] = null
  }

  var f = "waqt-instagram-button", n = "waqt-instagram-button-style", u = "__waqtInstagramButton", x = "https://www.instagram.com/waqt.2u/", F = 768, D = [300, 800, 1500, 2500], h = 0, t = [], m = null, H = window.requestAnimationFrame || function(a) {
    return window.setTimeout(a, 16)
  }, J = window.cancelAnimationFrame || window.clearTimeout, v = window[u];
  v && typeof v.destroy === "function" && v.destroy();
  window[u] = {
    destroy : I
  };
  window.addEventListener("resize", q);
  window.addEventListener("orientationchange", C);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", r) : r()
})();
