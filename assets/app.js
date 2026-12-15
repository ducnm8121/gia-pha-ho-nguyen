(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);

  // Quan hệ ngược: con -> cha/mẹ, vợ/chồng có hồ sơ riêng -> người chính.
  const parentOf = {};
  const partnerOf = {};
  Object.entries(PEOPLE).forEach(([id, p]) => {
    (p.children || []).forEach((c) => (parentOf[c] = id));
    (p.spouses || []).forEach((s) => s.id && (partnerOf[s.id] = id));
  });

  function years(p) {
    if (p.born && p.died) return `${p.born} – ${p.died}`;
    if (p.born) return `Sinh ${p.born}`;
    if (p.died) return `Mất ${p.died}`;
    return "";
  }

  function el(tag, attrs = {}, ...kids) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    });
    kids.flat().forEach((k) => k !== null && k !== undefined && node.append(k));
    return node;
  }

  /* ---------- Sơ đồ cây ---------- */

  function personCard(p, opts) {
    const y = years(p);
    return el(
      "button",
      {
        type: "button",
        class: [
          "person",
          p.gender ? `g-${p.gender}` : "g-x",
          p.unknownName ? "unknown" : "",
          p.featured ? "featured" : "",
          opts.spouse ? "spouse" : "",
        ].join(" "),
        "aria-haspopup": "dialog",
        onclick: opts.onclick,
      },
      p.label ? el("span", { class: "p-label" }, p.label) : null,
      el("span", { class: "p-name" }, p.unknownName ? "Chưa rõ tên" : p.name),
      y ? el("span", { class: "p-years" }, y) : null,
      opts.spouse ? el("span", { class: "p-rel" }, opts.relLabel) : null
    );
  }

  function spouseLabel(main) {
    return main.gender === "nu" ? "Chồng" : "Vợ";
  }

  function renderNode(id) {
    const p = PEOPLE[id];
    const couple = el("div", { class: "couple" + (p.featured ? " featured-couple" : ""), id: `node-${id}` });
    couple.append(personCard(p, { onclick: () => openPerson(id) }));

    (p.spouses || []).forEach((s) => {
      const sp = s.id ? PEOPLE[s.id] : { ...s, gender: p.gender === "nu" ? "nam" : "nu" };
      couple.append(
        el("span", { class: "tie", "aria-hidden": "true" }, "♥"),
        personCard(sp, {
          spouse: true,
          relLabel: spouseLabel(p),
          onclick: () => (s.id ? openPerson(s.id) : openSpouse(s, id)),
        })
      );
    });

    const li = el("li", {}, couple);
    if (p.childrenNote) li.append(el("p", { class: "children-note" }, p.childrenNote));
    if (p.children && p.children.length) {
      li.append(el("ul", {}, p.children.map(renderNode)));
    }
    return li;
  }

  function renderTree() {
    const tree = $("#tree");
    tree.innerHTML = "";
    tree.append(el("ul", { class: "root" }, renderNode(SITE.rootId)));
  }

  /* ---------- Hộp chi tiết ---------- */

  const dialog = $("#person-dialog");
  const body = $("#dialog-body");

  function linkTo(id, text) {
    return el("button", { type: "button", class: "link", onclick: () => openPerson(id) }, text || PEOPLE[id].name);
  }

  function section(title, ...content) {
    return el("section", { class: "d-section" }, el("h4", {}, title), ...content);
  }

  function openPerson(id) {
    const p = PEOPLE[id];
    const parts = [];
    const y = years(p);

    parts.push(
      el("p", { class: "d-eyebrow" }, p.label || (p.gender === "nam" ? "Nam" : p.gender === "nu" ? "Nữ" : "Thành viên")),
      el("h3", { id: "dialog-title" }, p.name),
      y ? el("p", { class: "d-years" }, y) : null,
      p.summary ? el("p", { class: "d-summary" }, p.summary) : null
    );

    if (p.details && p.details.length) {
      parts.push(el("ul", { class: "d-details" }, p.details.map((d) => el("li", {}, d))));
    }

    const rel = [];
    const mainId = partnerOf[id];
    const parentId = parentOf[id];
    if (parentId) {
      const par = PEOPLE[parentId];
      const names = [linkTo(parentId)];
      (par.spouses || []).forEach((s) => names.push(" & ", s.id ? linkTo(s.id) : s.name));
      rel.push(el("p", {}, el("strong", {}, "Cha mẹ: "), names));
    }
    if (mainId) {
      rel.push(el("p", {}, el("strong", {}, `${p.gender === "nu" ? "Chồng" : "Vợ"}: `), linkTo(mainId)));
    }
    (p.spouses || []).forEach((s) => {
      const label = p.gender === "nu" ? "Chồng" : "Vợ";
      const extra = [s.born ? `sinh ${s.born}` : "", s.died ? `mất ${s.died}` : "", s.note].filter(Boolean).join(" · ");
      rel.push(
        el("p", {}, el("strong", {}, `${label}: `), s.id ? linkTo(s.id) : s.name, extra ? el("span", { class: "muted" }, ` — ${extra}`) : null)
      );
    });

    const kids = (p.children && p.children.length ? p.children : mainId ? PEOPLE[mainId].children : []) || [];
    if (kids.length) {
      rel.push(
        el("div", {}, el("strong", {}, `Các con (${kids.length}):`),
          el("ol", { class: "d-children" }, kids.map((k) => el("li", {}, linkTo(k), years(PEOPLE[k]) ? el("span", { class: "muted" }, ` · ${years(PEOPLE[k])}`) : null))))
      );
    }
    if (p.childrenNote) rel.push(el("p", {}, el("strong", {}, "Các con: "), p.childrenNote));
    if (rel.length) parts.push(section("Gia đình", rel));

    if (p.sources) parts.push(el("p", { class: "d-source" }, "Nguồn: ", p.sources));

    show(parts);
  }

  function openSpouse(s, mainId) {
    const main = PEOPLE[mainId];
    const label = main.gender === "nu" ? "Chồng" : "Vợ";
    const facts = [s.born ? `Sinh ${s.born}` : "", s.died ? `Mất ${s.died}` : ""].filter(Boolean).join(" · ");
    show([
      el("p", { class: "d-eyebrow" }, `${label} của ${main.name}`),
      el("h3", { id: "dialog-title" }, s.name),
      facts ? el("p", { class: "d-years" }, facts) : null,
      s.note ? el("p", { class: "d-summary" }, s.note) : null,
      section("Gia đình", el("p", {}, el("strong", {}, `${label}: `), linkTo(mainId))),
      main.sources ? el("p", { class: "d-source" }, "Nguồn: ", main.sources) : null,
    ]);
  }

  function show(parts) {
    body.innerHTML = "";
    parts.filter(Boolean).forEach((x) => body.append(x));
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
  }

  $("#dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  /* ---------- Phóng to / thu nhỏ ---------- */

  const viewport = $("#tree-viewport");
  const treeEl = $("#tree");
  let zoom = 1;
  function setZoom(z) {
    zoom = Math.min(1.6, Math.max(0.4, z));
    treeEl.style.zoom = zoom;
    $("#zoom-level").textContent = Math.round(zoom * 100) + "%";
  }
  function fit() {
    treeEl.style.zoom = 1;
    const ratio = (viewport.clientWidth - 16) / treeEl.scrollWidth;
    setZoom(Math.min(1, ratio));
    centerOn("node-nam");
  }
  function centerOn(nodeId) {
    const n = document.getElementById(nodeId);
    if (!n) return;
    const vr = viewport.getBoundingClientRect();
    const nr = n.getBoundingClientRect();
    viewport.scrollLeft += nr.left + nr.width / 2 - (vr.left + vr.width / 2);
  }
  $("#zoom-in").addEventListener("click", () => setZoom(zoom + 0.1));
  $("#zoom-out").addEventListener("click", () => setZoom(zoom - 0.1));
  $("#zoom-fit").addEventListener("click", fit);

  /* ---------- Ngày giỗ ---------- */

  function renderDeathDays() {
    const tb = $("#death-days tbody");
    DEATH_DAYS.forEach((d, i) => tb.append(el("tr", {}, el("td", {}, String(i + 1)), el("td", {}, d.role), el("td", {}, d.date))));
  }

  /* ---------- Khởi động ---------- */

  renderTree();
  renderDeathDays();
  $("#updated").textContent = SITE.updated;
  requestAnimationFrame(() => {
    if (viewport.clientWidth < treeEl.scrollWidth) {
      // Màn hình hẹp: thu vừa khung nhưng không nhỏ hơn 60%, rồi canh giữa ông Năm.
      treeEl.style.zoom = 1;
      const ratio = (viewport.clientWidth - 16) / treeEl.scrollWidth;
      setZoom(Math.max(0.6, Math.min(1, ratio)));
    } else {
      setZoom(1);
    }
    centerOn("node-nam");
  });
})();
