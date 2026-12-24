(function () {
  var C = window.CENTRES, $ = function (i) { return document.getElementById(i); };
  var norm = function (s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var map = L.map("carte", { minZoom: 4, maxZoom: 17, zoomSnap: .25 });
  map.attributionControl.setPrefix(false);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> | Limites et centres : Ministère de la Santé Publique, 2020' }).addTo(map);
  var districts = L.geoJSON(window.DISTRICTS, {
    style: { color: "#5E7A90", weight: 1, fillColor: "#00A896", fillOpacity: .05 },
    onEachFeature: function (f, l) {
      l.bindTooltip("District sanitaire : " + esc(f.properties.nom), { sticky: true });
      l.on({ mouseover: function () { l.setStyle({ fillOpacity: .2 }); }, mouseout: function () { l.setStyle({ fillOpacity: .05 }); } });
    }
  }).addTo(map);
  var provinces = L.geoJSON(window.PROVINCES, { interactive: false, style: { color: "#0B2545", weight: 2, fill: false } }).addTo(map);
  var groupe = L.markerClusterGroup({
    maxClusterRadius: 38, animate: false, showCoverageOnHover: false,
    iconCreateFunction: function (c) { return L.divIcon({ className: "grp", html: c.getChildCount(), iconSize: [40, 40] }); }
  }).addTo(map);
  function fiche(c) {
    var h = "<h2>" + esc(c.nom) + "</h2><p>District sanitaire : " + esc(c.district) + "</p><p>Province : " + esc(c.province) + "</p>";
    if (c.tel) h += '<p>Tél. : <a href="tel:' + esc(c.tel.replace(/[^+\d]/g, "")) + '">' + esc(c.tel) + "</a></p>";
    if (c.email) h += '<p>E-mail : <a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a></p>";
    h += c.approx ? '<p class="avert">Position approximative</p>'
      : '<p><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + c.lat + "," + c.lon + '">Itinéraire</a></p>';
    return h;
  }
  C.forEach(function (c) {
    var hop = c.type === "hopital";
    c.cle = norm(c.nom + " " + c.district + " " + c.province);
    c.m = L.marker([c.lat, c.lon], { title: c.nom, alt: c.nom, icon: L.divIcon({ className: hop ? "hop" : "pt" + (c.approx ? " approx" : ""), html: hop ? "+" : "", iconSize: hop ? [24, 24] : [18, 18] }) }).bindPopup(fiche(c));
  });
  Array.from(new Set(C.map(function (c) { return c.province; }))).sort(function (a, b) { return a.localeCompare(b, "fr"); }).forEach(function (p) {
    var n = C.filter(function (c) { return c.province === p; }).length; $("p").add(new Option(p + " (" + n + ")", p));
  });
  function maj(cadrer) {
    var q = norm($("q").value), p = $("p").value;
    var v = C.filter(function (c) { return (!p || c.province === p) && q.split(" ").every(function (w) { return c.cle.indexOf(w) >= 0; }); });
    groupe.clearLayers(); groupe.addLayers(v.map(function (c) { return c.m; }));
    $("nb").textContent = v.length ? v.length + (v.length > 1 ? " centres affichés" : " centre affiché") : "Aucun centre trouvé. Essayez un autre nom ou une autre province.";
    var ul = $("liste"); ul.textContent = "";
    v.forEach(function (c) {
      var li = document.createElement("li"), b = document.createElement("button"); b.type = "button";
      b.innerHTML = "<b>" + esc(c.nom) + "</b><small>" + esc(c.district) + ", " + esc(c.province) + "</small>";
      b.onclick = function () { map.setView([c.lat, c.lon], 13, { animate: false }); L.popup({ offset: [0, -4] }).setLatLng([c.lat, c.lon]).setContent(fiche(c)).openOn(map); };
      li.appendChild(b); ul.appendChild(li);
    });
    if (cadrer) {
      var b = provinces.getBounds();
      if (p) provinces.eachLayer(function (l) { if (l.feature.properties.nom === p) b = l.getBounds(); });
      map.fitBounds(b, { padding: [15, 15] });
    }
  }
  $("q").addEventListener("input", function () { maj(false); });
  $("p").addEventListener("change", function () { maj(true); });
  L.control.scale({ imperial: false }).addTo(map);
  var leg = L.control({ position: "bottomright" });
  leg.onAdd = function () {
    var d = L.DomUtil.create("div", "leg");
    d.innerHTML = '<div><i class="pt" style="width:16px;height:16px"></i>Centre de santé</div><div><i class="hop" style="width:22px;height:22px;font-size:17px;line-height:18px;font-style:normal">+</i>Hôpital de district</div><div><i class="pt approx" style="width:16px;height:16px"></i>Position approximative</div><div><i class="grp" style="width:24px;height:24px;line-height:19px;font-size:11px;font-style:normal">5</i>Groupe de centres (cliquer pour zoomer)</div>';
    return d;
  };
  leg.addTo(map);
  maj(true); window.CARTE = map;
})();
