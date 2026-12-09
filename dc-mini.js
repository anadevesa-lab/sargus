/* dc-mini: tiny runtime for the .dc.html template format ({{holes}}, sc-for, sc-if, on* handlers). */
(function () {
  'use strict';
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var prev = Object.assign({}, this.state);
    var next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, next);
    var self = this;
    if (!self.__pending) {
      self.__pending = prev;
      Promise.resolve().then(function () { var p = self.__pending; self.__pending = null; self.__render(); if (self.componentDidUpdate) self.componentDidUpdate(self.props, p); });
    }
  };
  DCLogic.prototype.forceUpdate = function () { this.setState({}); };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var EVT = { onclick: 'click', onchange: 'input', oninput: 'input', onkeydown: 'keydown', onkeyup: 'keyup', onmousemove: 'mousemove', onmouseleave: 'mouseleave', onmouseenter: 'mouseenter', onfocus: 'focus', onblur: 'blur', onsubmit: 'submit' };

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); });
  }
  function whole(str) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }

  // Build a light virtual tree: {t:'text', v} | {t:'el', ns, tag, attrs:{}, on:{}, kids:[]}
  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push({ t: 'text', v: interp(node.data, scope) }); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'helmet') return;
    if (tag === 'sc-for') {
      var list = lookup(whole(node.getAttribute('list')) || '', scope) || [];
      var as = node.getAttribute('as') || 'item';
      for (var i = 0; i < list.length; i++) {
        var s = Object.create(scope); s[as] = list[i]; s.$index = i;
        for (var c = node.firstChild; c; c = c.nextSibling) build(c, s, out);
      }
      return;
    }
    if (tag === 'sc-if') {
      if (lookup(whole(node.getAttribute('value')) || '', scope)) for (var c2 = node.firstChild; c2; c2 = c2.nextSibling) build(c2, scope, out);
      return;
    }
    var el = { t: 'el', ns: node.namespaceURI, tag: tag, attrs: {}, on: {}, kids: [] };
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], name = at.name, low = name.toLowerCase();
      if (EVT[low] || /^on[a-z]+$/.test(low)) {
        var fn = lookup(whole(at.value) || '', scope);
        if (typeof fn === 'function') el.on[EVT[low] || low.slice(2)] = fn;
        continue;
      }
      if (/^hint-/.test(low)) continue;
      var w = whole(at.value);
      var val = w ? lookup(w, scope) : interp(at.value, scope);
      if (val === false || val == null) continue;
      el.attrs[name === 'className' ? 'class' : name] = val === true ? '' : String(val);
    }
    var src = tag === 'template' ? node.content : node;
    for (var k = src.firstChild; k; k = k.nextSibling) build(k, scope, el.kids);
    out.push(el);
  }

  function create(v) {
    if (v.t === 'text') return document.createTextNode(v.v);
    var el = v.ns && v.ns !== 'http://www.w3.org/1999/xhtml' ? document.createElementNS(v.ns, v.tag) : document.createElement(v.tag);
    for (var n in v.attrs) el.setAttribute(n, v.attrs[n]);
    if (v.tag === 'input' && 'value' in v.attrs) el.value = v.attrs.value;
    bind(el, v.on);
    for (var i = 0; i < v.kids.length; i++) el.appendChild(create(v.kids[i]));
    return el;
  }
  function bind(el, on) {
    el.__dc = on;
    el.__dcBound = el.__dcBound || {};
    for (var type in on) {
      if (!el.__dcBound[type]) {
        el.__dcBound[type] = true;
        (function (t) { el.addEventListener(t, function (e) { var h = el.__dc && el.__dc[t]; if (h) h(e); }); })(type);
      }
    }
  }
  function same(dom, v) {
    if (v.t === 'text') return dom.nodeType === 3;
    return dom.nodeType === 1 && dom.localName === v.tag && (dom.namespaceURI || '') === (v.ns || dom.namespaceURI || '');
  }
  function patch(parent, vkids) {
    var i = 0;
    for (; i < vkids.length; i++) {
      var v = vkids[i], dom = parent.childNodes[i];
      if (!dom) { parent.appendChild(create(v)); continue; }
      if (!same(dom, v)) { parent.replaceChild(create(v), dom); continue; }
      if (v.t === 'text') { if (dom.data !== v.v) dom.data = v.v; continue; }
      if (dom.hasAttribute && dom.hasAttribute('data-dc-keep')) continue;
      var cur = dom.attributes;
      for (var a = cur.length - 1; a >= 0; a--) { var nm = cur[a].name; if (!(nm in v.attrs)) dom.removeAttribute(nm); }
      for (var n in v.attrs) if (dom.getAttribute(n) !== v.attrs[n]) dom.setAttribute(n, v.attrs[n]);
      if (v.tag === 'input' && 'value' in v.attrs && dom.value !== v.attrs.value) dom.value = v.attrs.value;
      bind(dom, v.on);
      patch(dom, v.kids);
    }
    while (parent.childNodes.length > vkids.length) parent.removeChild(parent.lastChild);
  }

  window.DCMini = {
    mount: function (Component, root, tpl) {
      var host = tpl.content.querySelector('x-dc') || tpl.content;
      var helmet = host.querySelector('helmet');
      if (helmet) Array.prototype.forEach.call(helmet.children, function (n) { document.head.appendChild(n.cloneNode(true)); });
      var comp = new Component({});
      comp.__render = function () {
        var vals = comp.renderVals ? comp.renderVals() : {};
        var out = [];
        for (var c = host.firstChild; c; c = c.nextSibling) build(c, vals, out);
        patch(root, out);
      };
      comp.__render();
      if (comp.componentDidMount) comp.componentDidMount();
      window.addEventListener('beforeunload', function () { if (comp.componentWillUnmount) comp.componentWillUnmount(); });
      return comp;
    }
  };
})();
