const pptxgen = require("pptxgenjs");
const c = require("./content");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = c.title;
const NAVY = "0B2545", TEAL = "13A89E", SKY = "EAF4F4", INK = "1B263B", GREY = "5C6B7A", AMBER = "F4A261", WHITE = "FFFFFF";
const F = "Calibri", H = "Cambria";

function titleOnly(t) {
  const s = pres.addSlide();
  s.background = { color: WHITE };
  s.addText(t, { x: 0.6, y: 0.4, w: 12.1, h: 0.9, fontFace: H, fontSize: 36, bold: true, color: NAVY, isTextBox: true, margin: 0 });
  return s;
}
function card(s, x, y, w, h, head, body, accent) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: SKY }, line: { color: SKY }, rectRadius: 0.1 });
  s.addShape(pres.ShapeType.ellipse, { x: x + 0.25, y: y + 0.25, w: 0.5, h: 0.5, fill: { color: accent || TEAL }, line: { color: accent || TEAL } });
  s.addText(head, { x: x + 0.9, y: y + 0.2, w: w - 1.1, h: 0.6, fontFace: F, fontSize: 18, bold: true, color: NAVY, valign: "middle", isTextBox: true, margin: 0 });
  s.addText(body, { x: x + 0.25, y: y + 0.9, w: w - 0.5, h: h - 1.05, fontFace: F, fontSize: 14, color: INK, valign: "top", isTextBox: true, margin: 0 });
}
function table(s, rows, x, y, w, colW, hdr) {
  const data = [hdr.map(t => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY }, fontFace: F, fontSize: 13 } }))]
    .concat(rows.map((r, i) => r.map(t => ({ text: String(t), options: { color: INK, fontFace: F, fontSize: 15, fill: { color: i % 2 ? WHITE : SKY } } }))));
  s.addTable(data, { x, y, w, colW, border: { type: "solid", color: "D5DEE5", pt: 0.5 }, valign: "middle", margin: 0.06 });
}

// 1 Title
let s = pres.addSlide(); s.background = { color: NAVY };
s.addShape(pres.ShapeType.ellipse, { x: 9.2, y: 1.2, w: 4.2, h: 4.2, fill: { color: TEAL, transparency: 70 }, line: { color: TEAL, transparency: 70 } });
s.addShape(pres.ShapeType.ellipse, { x: 10.3, y: 2.3, w: 2.0, h: 2.0, fill: { color: AMBER, transparency: 40 }, line: { color: AMBER, transparency: 40 } });
s.addText(c.course.toUpperCase(), { x: 0.8, y: 1.5, w: 8, h: 0.4, fontFace: F, fontSize: 16, color: AMBER, bold: true, charSpacing: 4, isTextBox: true, margin: 0 });
s.addText(c.title, { x: 0.8, y: 2.1, w: 8.4, h: 1.8, fontFace: H, fontSize: 48, bold: true, color: WHITE, isTextBox: true, margin: 0, valign: "top" });
s.addText(c.subtitle, { x: 0.8, y: 4.1, w: 8, h: 0.9, fontFace: F, fontSize: 20, color: "CADCFC", isTextBox: true, margin: 0 });

// 2 Problem
s = titleOnly("The problem: one terminal, many trust levels");
c.problem.forEach((p, i) => {
  const x = 0.6 + (i % 2) * 6.15, y = 1.6 + Math.floor(i / 2) * 2.7;
  card(s, x, y, 5.95, 2.4, ["Shared risk", "IoT exposure", "Guest access", "Availability"][i], p, [TEAL, AMBER, TEAL, AMBER][i]);
});

// 3 Objectives
s = titleOnly("Objectives");
c.objectives.forEach((o, i) => {
  const x = 0.6 + (i % 3) * 4.1, y = 1.6 + Math.floor(i / 3) * 2.6;
  s.addShape(pres.ShapeType.roundRect, { x, y, w: 3.9, h: 2.3, fill: { color: SKY }, line: { color: SKY }, rectRadius: 0.1 });
  s.addText(String(i + 1), { x: x + 0.25, y: y + 0.2, w: 0.7, h: 0.7, fontFace: H, fontSize: 32, bold: true, color: TEAL, isTextBox: true, margin: 0 });
  s.addText(o, { x: x + 0.25, y: y + 0.95, w: 3.4, h: 1.2, fontFace: F, fontSize: 15, color: INK, valign: "top", isTextBox: true, margin: 0 });
});

// 4 Topology
s = titleOnly("Network topology");
const box = (x, y, w, h, t, fill, col) => {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08 });
  s.addText(t, { x, y, w, h, fontFace: F, fontSize: 13, bold: true, color: col || WHITE, align: "center", valign: "middle", isTextBox: true, margin: 0.03 });
};
const line = (x1, y1, x2, y2) => s.addShape(pres.ShapeType.line, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), line: { color: GREY, width: 1.75 }, flipV: (y2 < y1) !== (x2 < x1) });
box(5.6, 1.5, 2.1, 0.6, "Internet / ISP", GREY);
box(5.6, 2.55, 2.1, 0.6, "EDGE-R (NAT)", NAVY);
box(5.6, 3.6, 2.1, 0.6, "CORE-SW (L3)", TEAL);
box(10.4, 2.8, 2.3, 0.6, "Servers VLAN 70", AMBER, INK);
line(6.65, 2.1, 6.65, 2.55); line(6.65, 3.15, 6.65, 3.6);
s.addShape(pres.ShapeType.line, { x: 7.7, y: 3.9, w: 3.85, h: 0, line: { color: GREY, width: 1.75 } });
s.addShape(pres.ShapeType.line, { x: 11.55, y: 3.4, w: 0, h: 0.5, line: { color: GREY, width: 1.75 } });
const zones = [["Check-in\nVLAN 10", 0.6], ["Security\nVLAN 20", 3.55], ["Gates\nVLAN 30", 6.5], ["Baggage\nVLAN 40", 9.45]];
zones.forEach(([t, x]) => { box(x + 0.15, 5.0, 2.5, 0.7, "ACCESS SW", NAVY); line(x + 1.4, 4.2, x + 1.4, 5.0); box(x + 0.15, 6.0, 2.5, 0.8, t, SKY, NAVY); line(x + 1.4, 5.7, x + 1.4, 6.0); });
s.addShape(pres.ShapeType.line, { x: 1.9, y: 4.2, w: 4.75, h: 0, line: { color: GREY, width: 1.75 } });
s.addShape(pres.ShapeType.line, { x: 6.65, y: 4.2, w: 4.2, h: 0, line: { color: GREY, width: 1.75 } });
box(0.6, 1.5, 3.4, 0.9, "Guest Wi-Fi APs (VLAN 60) and Ops (VLAN 50) hang off the same trunks", SKY, NAVY);

// 5 Devices
s = titleOnly("Devices and roles");
table(s, c.devices, 0.6, 1.5, 12.1, [2.0, 2.8, 0.9, 6.4], ["Device", "Model", "Qty", "Role"]);

// 6 VLAN plan
s = titleOnly("VLAN and IP addressing plan");
table(s, c.vlans.map(v => [v.id, v.name, v.net, v.gw, v.use]), 0.6, 1.5, 12.1, [0.8, 1.9, 1.9, 1.5, 6.0], ["VLAN", "Name", "Subnet", "Gateway", "Purpose"]);

// 7 Security
s = titleOnly("Security design: ACLs and port security");
table(s, c.acls, 0.6, 1.5, 12.1, [2.4, 3.2, 6.5], ["Zone", "Allowed", "Restriction"]);
card(s, 0.6, 3.9, 5.95, 2.2, "Port security", "Sticky MAC, maximum 1 per access port, violation shutdown, BPDU guard and PortFast on every endpoint port.");
card(s, 6.75, 3.9, 5.95, 2.2, "Management plane", "SSH only on VTY lines, dedicated VLAN 99, reachable from Airline Ops only.", AMBER);

// 8 Services
s = titleOnly("Services: DHCP, DNS, NAT");
const svc = [["DHCP", "One server, six pools, relayed from every SVI with ip helper-address."], ["DNS", "flights.airport.local resolves to the flight-information server."], ["NAT / PAT", "Edge router overloads the ISP address so all internal VLANs share one public IP."]];
svc.forEach((t, i) => card(s, 0.6 + i * 4.1, 1.7, 3.9, 4.2, t[0], t[1], [TEAL, AMBER, TEAL][i]));

// 9 Tests
s = titleOnly("Verification: test results");
table(s, c.tests, 0.6, 1.5, 12.1, [0.8, 5.0, 4.6, 1.7], ["ID", "Test", "Expected result", "Status"]);

// 10 Benefits
s = titleOnly("What the design achieves");
c.benefits.forEach((b, i) => card(s, 0.6 + (i % 2) * 6.15, 1.6 + Math.floor(i / 2) * 2.7, 5.95, 2.4, b[0], b[1], [TEAL, AMBER, AMBER, TEAL][i]));

// 11 Future
s = pres.addSlide(); s.background = { color: NAVY };
s.addText("Future improvements", { x: 0.6, y: 0.5, w: 12, h: 0.9, fontFace: H, fontSize: 36, bold: true, color: WHITE, isTextBox: true, margin: 0 });
s.addText(c.future.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < c.future.length - 1 } })), { x: 0.6, y: 1.8, w: 12, h: 3.6, fontFace: F, fontSize: 20, color: "E8F1F5", paraSpaceAfter: 14, valign: "top", isTextBox: true, margin: 0 });
s.addText("Thank you", { x: 0.6, y: 6.0, w: 12, h: 0.7, fontFace: H, fontSize: 28, color: AMBER, italic: true, isTextBox: true, margin: 0 });

pres.writeFile({ fileName: "../Smart Airport Network.pptx" }).then(f => console.log("wrote", f));
