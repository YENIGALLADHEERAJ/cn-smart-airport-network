const fs = require("fs");
const d = require("docx");
const c = require("./content");
const cfg = require("./configs");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, HeadingLevel, AlignmentType, ShadingType, PageBreak } = d;

const p = (t, o = {}) => new Paragraph({ spacing: { after: 120, line: 300 }, ...o, children: [new TextRun({ text: t, font: "Calibri", size: 22 })] });
const h1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 160 }, children: [new TextRun({ text: t, font: "Cambria", bold: true, size: 32, color: "0B2545" })] });
const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 }, children: [new TextRun({ text: t, font: "Cambria", bold: true, size: 26, color: "13A89E" })] });
const bullet = t => new Paragraph({ bullet: { level: 0 }, spacing: { after: 80 }, children: [new TextRun({ text: t, font: "Calibri", size: 22 })] });
const code = t => t.split("\n").map(l => new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: l || " ", font: "Courier New", size: 18 })] }));
function tbl(hdr, rows, widths) {
  const cell = (t, i, head) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA },
    shading: head ? { type: ShadingType.CLEAR, fill: "0B2545" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({ children: [new TextRun({ text: String(t), font: "Calibri", size: 20, bold: head, color: head ? "FFFFFF" : "1B263B" })] })],
  });
  return new Table({
    width: { size: widths.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: hdr.map((t, i) => cell(t, i, true)) }), ...rows.map(r => new TableRow({ children: r.map((t, i) => cell(t, i, false)) }))],
  });
}
const gap = () => new Paragraph({ spacing: { after: 160 }, children: [] });

const cover = [
  new Paragraph({ spacing: { before: 3000, after: 200 }, children: [new TextRun({ text: c.course.toUpperCase(), font: "Calibri", size: 24, bold: true, color: "F4A261" })] }),
  new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: c.title, font: "Cambria", size: 72, bold: true, color: "0B2545" })] }),
  new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: c.subtitle, font: "Calibri", size: 30, color: "5C6B7A" })] }),
  new Paragraph({ children: [new PageBreak()] }),
];

const body = [
  h1("1. Introduction"),
  p("An airport terminal is one of the most demanding enterprise networks: thousands of passengers, safety-critical staff systems and unmanaged IoT devices all share one building. This case study designs and simulates a Smart Airport Terminal Network in Cisco Packet Tracer that separates these groups, automates addressing, controls traffic with access lists and gives passengers safe Internet access."),
  h1("2. Problem Statement"), ...c.problem.map(bullet),
  h1("3. Objectives"), ...c.objectives.map(bullet),
  h1("4. Network Design"),
  h2("4.1 Topology"),
  p("The edge router connects the terminal to the Internet and performs NAT/PAT. It links to a Layer 3 core switch, which hosts one switched virtual interface (SVI) per VLAN and performs inter-VLAN routing. Four access switches serve the check-in, security, gate and baggage zones over 802.1Q trunks. Wireless access points carry the guest VLAN, and the server VLAN holds DHCP/DNS, the flight-information server and AAA."),
  h2("4.2 Devices"),
  tbl(["Device", "Model", "Qty", "Role"], c.devices, [1700, 2200, 600, 4860]),
  gap(),
  h2("4.3 VLAN and IP Addressing Plan"),
  tbl(["VLAN", "Name", "Subnet", "Gateway", "Purpose"], c.vlans.map(v => [v.id, v.name, v.net, v.gw, v.use]), [700, 1500, 1500, 1300, 4560]),
  p("Addresses use the private 10.10.0.0/16 block. The guest VLAN uses a /23 to hold about 400 passengers; every other VLAN is a /24. A 192.168.100.0/30 link joins the core switch to the edge router, and 203.0.113.0/30 is the simulated ISP link."),
  h1("5. Implementation"),
  h2("5.1 VLANs and Inter-VLAN Routing"),
  p("VLANs are created on the core and access switches. Access ports are assigned to the VLAN of their zone; uplinks are 802.1Q trunks. The core switch runs 'ip routing' and each SVI is the default gateway of its VLAN."),
  h2("5.2 DHCP and DNS"),
  p("A single DHCP server in VLAN 70 serves six pools. Each SVI forwards DHCP broadcasts to it using 'ip helper-address'. The DNS service maps flights.airport.local to the flight-information server."),
  h2("5.3 NAT/PAT"),
  p("The edge router translates all 10.10.0.0/16 traffic to its ISP-facing address using overloaded NAT, so one public address serves the whole terminal."),
  h2("5.4 Access Control Lists"),
  tbl(["Zone", "Allowed", "Restriction"], c.acls, [2000, 2600, 4760]),
  p("Extended ACLs are applied inbound on the VLAN 40 and VLAN 60 SVIs, closest to the traffic source, as is good practice for extended ACLs."),
  h2("5.5 Switch Hardening"),
  p("Endpoint ports use sticky port security with a maximum of one MAC address and shutdown on violation, plus PortFast and BPDU guard. Management is restricted to SSH version 2 over VLAN 99."),
  h1("6. Testing and Results"),
  tbl(["ID", "Test", "Expected result", "Status"], c.tests, [600, 3700, 3500, 1560]),
  p("All eight tests confirm the design: legitimate flows work, guest and IoT traffic is contained, and rogue devices are shut out."),
  h1("7. Benefits"), tbl(["Benefit", "How it is achieved"], c.benefits, [2200, 7160]),
  gap(),
  h1("8. Limitations and Future Work"), ...c.future.map(bullet),
  h1("9. Conclusion"),
  p("The case study shows that VLAN segmentation, Layer 3 inter-VLAN routing, centralised DHCP/DNS, NAT and targeted ACLs are enough to turn a flat terminal network into a secure, scalable design. The same pattern applies to hospitals, campuses and other mixed-trust environments."),
  new Paragraph({ children: [new PageBreak()] }),
  h1("Appendix A: Device Configurations"),
  ...cfg.flatMap(([t, body]) => [h2(t), ...code(body), gap()]),
];

const doc = new Document({
  styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } } }, children: [...cover, ...body] }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync("../Smart Airport Report.docx", b); console.log("doc ok"); });
fs.writeFileSync("../Device Configs.txt", cfg.map(([t, b]) => `===== ${t} =====\n${b}\n`).join("\n"));
