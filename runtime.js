// ตัวรันเทมเพลตขนาดเล็กสำหรับพรีวิว (เขียนใหม่ ไม่พึ่งไลบรารีภายนอก)
// รองรับ: {{ ค่า }}, <sc-if value>, <sc-for list as>, onClick
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) { this.state = Object.assign({}, this.state, patch); if (this._render) this._render(); }
}

(function () {
  const HOLE = /\{\{\s*([\w.$]+)\s*\}\}/g;
  const lookup = (scopes, path) => {
    const parts = path.split('.');
    for (let i = scopes.length - 1; i >= 0; i--) {
      const sc = scopes[i];
      if (sc && Object.prototype.hasOwnProperty.call(sc, parts[0])) {
        let v = sc[parts[0]];
        for (let j = 1; j < parts.length && v != null; j++) v = v[parts[j]];
        return v;
      }
    }
    if (parts[0] === 'true') return true;
    if (parts[0] === 'false') return false;
    return undefined;
  };
  const single = (str) => { const m = /^\s*\{\{\s*([\w.$]+)\s*\}\}\s*$/.exec(str); return m && m[1]; };
  const fill = (str, scopes) => str.replace(HOLE, (_, p) => { const v = lookup(scopes, p); return v == null ? '' : String(v); });

  function renderNodes(nodes, scopes, out) {
    nodes.forEach((n) => {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(fill(n.nodeValue, scopes))); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName.toLowerCase();
      if (tag === 'sc-if') {
        const p = single(n.getAttribute('value') || '');
        if (p && lookup(scopes, p)) renderNodes([...n.childNodes], scopes, out);
        return;
      }
      if (tag === 'sc-for') {
        const p = single(n.getAttribute('list') || '');
        const as = n.getAttribute('as') || 'item';
        const list = (p && lookup(scopes, p)) || [];
        list.forEach((item, index) => renderNodes([...n.childNodes], scopes.concat([{ [as]: item, $index: index }]), out));
        return;
      }
      const el = document.createElement(n.tagName);
      if (n.namespaceURI === 'http://www.w3.org/2000/svg') {
        // คัดลอก SVG ทั้งก้อน (ไม่มีค่าที่ต้องแทนในไอคอน)
        out.appendChild(n.cloneNode(true)); return;
      }
      [...n.attributes].forEach((a) => {
        const name = a.name;
        if (name.startsWith('hint-')) return;
        if (name.startsWith('on')) {
          const p = single(a.value);
          const fn = p && lookup(scopes, p);
          if (typeof fn === 'function') el.addEventListener(name.slice(2), (e) => { e.preventDefault(); fn(e); });
          return;
        }
        el.setAttribute(name, fill(a.value, scopes));
      });
      renderNodes([...n.childNodes], scopes, el);
      out.appendChild(el);
    });
  }

  window.mountPreview = function (templateEl, root, Component) {
    const comp = new Component({});
    const tplNodes = [...templateEl.content.childNodes];
    comp._render = () => {
      const scrolls = [...root.querySelectorAll('.hide-scroll')].map((e) => e.scrollTop);
      const frag = document.createDocumentFragment();
      renderNodes(tplNodes, [comp.renderVals()], frag);
      root.replaceChildren(frag);
      [...root.querySelectorAll('.hide-scroll')].forEach((e, i) => { if (scrolls[i]) e.scrollTop = scrolls[i]; });
    };
    comp._render();
  };
})();
