// Builds "Smart Airport Case Study Report.docx" in the same format as CN REPORT.pdf (Internet Cafe report).
const fs = require("fs");
const path = require("path");
const d = require("docx");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ImageRun, PageBreak, BorderStyle, Footer, PageNumber, LineRuleType } = d;

const FIG = process.env.FIG_DIR;                 // folder with fig*.jpg and logo.png
const OUT = process.argv[2];
const PAGES = fs.existsSync(path.join(__dirname, "pages.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "pages.json"))) : {};
const FONT = "Times New Roman";

const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 24, ...o });
const P = (t, o = {}) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 360 }, ...o, children: Array.isArray(t) ? t : [run(t)] });
const center = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [run(t, o)] });
const H1 = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 240 }, children: [run(t, { bold: true, size: 36 })] });
const H2 = t => new Paragraph({ keepNext: true, spacing: { before: 200, after: 100 }, children: [run(t, { bold: true, size: 26 })] });
const H3 = t => new Paragraph({ keepNext: true, spacing: { before: 140, after: 80 }, children: [run(t, { bold: true })] });
const B = t => new Paragraph({ bullet: { level: 0 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 80, line: 340 }, children: [run(t)] });
const BB = (b, t) => new Paragraph({ bullet: { level: 0 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 80, line: 340 }, children: [run(b, { bold: true }), run(t)] });
const mono = t => t.split("\n").map(l => new Paragraph({ spacing: { after: 0 }, indent: { left: 400 }, children: [new TextRun({ text: l || " ", font: "Courier New", size: 20 })] }));
const pb = () => new Paragraph({ children: [new PageBreak()] });
const gap = () => new Paragraph({ spacing: { after: 120 }, children: [] });

function img(file, width) {
  const buf = fs.readFileSync(path.join(FIG, file));
  const dim = require("image-size").imageSize(buf);
  const w = width, h = Math.round(width * dim.height / dim.width);
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, children: [new ImageRun({ data: buf, transformation: { width: w, height: h }, type: file.endsWith("png") ? "png" : "jpg" })] });
}
const caption = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [run(t, { italics: true, size: 22 })] });

const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };
function tbl(hdr, rows, widths, opt = {}) {
  const sz = opt.size || 22;
  const cell = (t, i, head) => new TableCell({
    borders, width: { size: widths[i], type: WidthType.DXA },
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    children: [new Paragraph({ alignment: opt.center ? AlignmentType.CENTER : AlignmentType.LEFT, children: [run(String(t), { bold: head, size: sz })] })],
  });
  return new Table({
    width: { size: widths.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: hdr.map((t, i) => cell(t, i, true)) }), ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, i, false)) }))],
  });
}

const pg = k => (PAGES[k] !== undefined ? String(PAGES[k]) : "");

// ---------------- Front matter ----------------
const logo = (w) => img("logo.png", w);
const cover = [
  gap(), gap(),
  center("NETWORK DESIGN PROPOSAL FOR SMART AIRPORT TERMINAL", { bold: true }),
  gap(), gap(),
  center("A CASE STUDY REPORT"),
  center("Submitted by", { italics: true }),
  center("DHEERAJ YENIGALLA (RA2411003012126)", { bold: true }),
  center("SHRITAN KALIDINDI (RA2411003012140)", { bold: true }),
  center("S T KRISHNA (RA2411003012167)", { bold: true }),
  gap(),
  center("for the course", { italics: true }),
  center("21CSC302J - COMPUTER NETWORKS", { bold: true }),
  center("in partial fulfillment of the requirements for the degree of", { italics: true }),
  center("BACHELOR OF TECHNOLOGY", { bold: true }),
  gap(), logo(300), gap(),
  center("DEPARTMENT OF COMPUTING TECHNOLOGIES", { bold: true }),
  center("SCHOOL OF COMPUTING", { bold: true, size: 20 }),
  center("FACULTY OF ENGINEERING AND TECHNOLOGY", { bold: true }),
  center("SRM INSTITUTE OF SCIENCE AND TECHNOLOGY", { bold: true, size: 20 }),
  center("KATTANKULATHUR - 603 203.", { bold: true, size: 20 }),
  gap(), gap(),
  center("NOVEMBER 2026", { bold: true }),
  pb(),
];

const certificate = [
  logo(150), gap(), gap(),
  center("SRM INSTITUTE OF SCIENCE AND TECHNOLOGY", { size: 32 }),
  center("KATTANKULATHUR - 603203", { size: 32 }),
  gap(),
  center("BONAFIDE CERTIFICATE", { size: 28 }),
  gap(),
  P([run("Certified that Case Study report titled "), run("“NETWORK DESIGN FOR SMART AIRPORT TERMINAL”", { bold: true }), run(" is the Bonafide work of "),
    run("“DHEERAJ YENIGALLA (RA2411003012126), SHRITAN KALIDINDI (RA2411003012140), S T KRISHNA (RA2411003012167)”", { bold: true }),
    run(" who carried out the project work under my supervision. Certified further, that to the best of my knowledge the work reported herein does not form any other project report or dissertation on the basis of which a degree or award was conferred on an earlier occasion on this or any other candidate.")]),
  gap(), gap(), gap(), gap(), gap(), gap(),
  new Paragraph({ children: [run("Dr. Arul Prakash M")] }),
  new Paragraph({ children: [run("Assistant Professor")] }),
  new Paragraph({ children: [run("Department of Computing Technologies")] }),
  pb(),
];

const abstract = [
  H1("Abstract"),
  P("This project focuses on designing a secure, reliable and well-organised network for a Smart Airport Terminal. An airport terminal places very different users on one building-wide network: check-in staff, security screening, boarding gates, baggage handling, airline operations and thousands of passengers on guest Wi-Fi. These groups must be kept apart so that a passenger device can never reach an operational system."),
  P("The proposed design divides the terminal into eight VLANs, each with its own subnet, and routes between them on a Layer 3 core switch. One central DHCP and DNS server assigns addresses to every zone through DHCP relay, an edge router shares a single public address with all users using NAT, and extended access control lists restrict the guest and baggage zones. Access ports are protected with port security, PortFast and BPDU guard."),
  P("The network was built and simulated in Cisco Packet Tracer 9.0.1. Building was automated with a PTBuilder script, and the finished network was tested for addressing, routing, name resolution, web access, NAT and access control. All six client PCs obtained addresses by DHCP, the flight-information web page opened by name, and the access lists blocked and permitted traffic exactly as designed."),
  P("In short, this proposal gives the airport a segmented, secure and easy-to-manage network that can be extended with new gates, terminals and services."),
  pb(),
];

const tocRows = [
  ["-", "Abstract", pg("abstract")], ["1", "Introduction", pg("c1")], ["2", "Network Design", pg("c2")], ["3", "Addressing Scheme", pg("c3")],
  ["4", "Topology Configuration", pg("c4")], ["5", "Testing and Validation", pg("c5")], ["6", "Results and Evaluation", pg("c6")],
  ["7", "Conclusion", pg("c7")], ["8", "References", pg("c8")], ["9", "Appendices", pg("c9")],
];
const figRows = [
  ["Figure 1", "Topology of Full Network", pg("f1")],
  ["Figure 2", "DHCP Pools on the DHCP-DNS Server", pg("f2")],
  ["Figure 3", "DNS Record on the DHCP-DNS Server", pg("f3")],
  ["Figure 4", "DHCP Lease Received by GUEST-PC", pg("f4")],
  ["Figure 5", "From CHECKIN-PC Test the Gateway, Server and ISP", pg("f5")],
  ["Figure 6", "From CHECKIN-PC Test DNS Name Resolution", pg("f6")],
  ["Figure 7", "Flight Information Web Page from OPS-PC", pg("f7")],
  ["Figure 8", "Baggage ACL Test from BAGGAGE-PC", pg("f8")],
  ["Figure 9", "Guest ACL Test from GUEST-PC", pg("f9")],
];
const toc = [
  H1("Table of Contents"),
  tbl(["S.No", "Chapter Title", "Page No."], tocRows, [1500, 5500, 1800]),
  gap(),
  tbl(["Figure No.", "Figure Title", "Page No."], figRows, [1700, 5800, 1500]),
  pb(),
];

// ---------------- Chapters ----------------
const c1 = [
  H1("1. Introduction"),
  H2("1.1 Objective"),
  P("The main objective of this project is to design a reliable and secure network for a Smart Airport Terminal that serves several departments and a large number of passengers on one infrastructure. The idea is to give every department its own protected network zone, give passengers safe Internet access, and keep the whole design simple to manage and ready to grow."),
  H2("1.2 Purpose"),
  P("The purpose of this project is to show how a modern airport can organise its network. Terminals often suffer from flat networks where every device can reach every other device, manual address assignment and no separation between public and operational systems. This project solves these problems with VLAN segmentation, central DHCP and DNS, NAT and access control lists, and proves the result with tests in a simulator."),
  H2("1.3 Scope"),
  P("The project covers analysing the terminal’s requirements, designing the VLANs and IP addressing plan, arranging the routers, switches, servers and PCs, configuring them, and testing the network. It includes automation of the build with a script, DHCP and DNS services, NAT to the Internet, extended ACLs for the guest and baggage zones, and port security on access switches. Wireless access points, redundant links and a RADIUS server are considered as future improvements and are not part of the tested simulation."),
  H2("1.4 Problem Statement"),
  P("Airport networks carry safety-critical operational traffic and untrusted passenger traffic at the same time. Without proper design, a passenger device could reach flight systems, a rogue laptop plugged into a wall port could join the network, and administrators would have to configure every device by hand. This project addresses these issues with a segmented, automated and access-controlled design."),
  H2("1.5 Significance of the Project"),
  P("This project is important because it provides a practical and repeatable network design for a busy public building. Segmentation limits the damage of any single compromised device, central services make management easy, and access lists enforce the security policy. The design can be extended by adding VLANs and switches, and the build script can recreate the whole network in about a minute."),
  pb(),
];

const devRows = [
  ["ISP-SERVER", "Server-PT", "1", "Represents the Internet / service provider (203.0.113.1)"],
  ["EDGE-R", "Cisco 2911 router", "1", "Gateway to the Internet; NAT/PAT; default route"],
  ["CORE-SW", "Cisco 3560-24PS", "1", "Layer 3 core: VLANs, SVIs, inter-VLAN routing, DHCP relay, ACLs"],
  ["ACCESS-1 to 4", "Cisco 2960-24TT", "4", "Access switches for check-in, security, gates and baggage"],
  ["DHCP-DNS", "Server-PT", "1", "DHCP and DNS server (10.10.70.10)"],
  ["FLIGHT-DB", "Server-PT", "1", "Flight-information web server (10.10.70.20)"],
  ["Client PCs", "PC-PT", "6", "CHECKIN-PC, SECURITY-PC, GATE-PC, BAGGAGE-PC, OPS-PC, GUEST-PC"],
];
const c2 = [
  H1("2. Network Design"),
  H2("2.1 Topology"),
  P("The terminal network uses a hierarchical (core and access) topology. The edge router connects the terminal to the Internet. It links to a Layer 3 core switch, which routes between all VLANs. Four access switches connect to the core through 802.1Q trunks and serve the check-in, security, gate and baggage zones. The two servers, the airline-operations PC and the guest PC connect directly to the core switch. This structure is easy to expand: a new terminal area only needs a new access switch and VLAN."),
  img("fig1-topology.jpg", 560),
  caption("Figure 2.1: Topology of full network"),
  H2("2.2 Components"),
  P("The network design for the project incorporates the following devices:"),
  tbl(["Device", "Model", "Qty", "Role"], devRows, [1700, 1900, 600, 4800], { size: 20 }),
  gap(),
  H3("1. Edge Router (1):"),
  B("A single Cisco 2911 router connects the terminal to the Internet and acts as the default gateway to the outside world."),
  B("It performs NAT with overload (PAT), so every internal 10.10.x.x address shares one public address, 203.0.113.2."),
  H3("2. Core Switch (1):"),
  B("A Cisco 3560-24PS multilayer switch holds all VLANs and one switched virtual interface (SVI) per VLAN, which is each zone’s default gateway."),
  B("It forwards DHCP requests to the central server (ip helper-address) and applies the extended ACLs on the guest and baggage VLANs."),
  H3("3. Access Switches (4):"),
  B("Four Cisco 2960-24TT switches connect the end devices of each zone and trunk to the core on FastEthernet0/24."),
  B("Endpoint ports use sticky port security (maximum 1 MAC address, shutdown on violation), PortFast and BPDU guard."),
  H3("4. Servers (2):"),
  B("DHCP-DNS (10.10.70.10) provides DHCP for all six client VLANs and DNS for the name flights.airport.local."),
  B("FLIGHT-DB (10.10.70.20) hosts the flight-information web page over HTTP."),
  H3("5. Client PCs (6):"),
  B("One PC represents each zone: check-in, security, gates, baggage, airline operations and guest Wi-Fi. All receive their address through DHCP."),
  H3("6. ISP Server (1):"),
  B("Simulates the Internet so that NAT and the default route can be tested (203.0.113.1)."),
  H3("7. Cabling:"),
  B("Copper Ethernet cables are used throughout: straight-through for end devices and router links, crossover for the switch-to-switch trunks."),
  pb(),
];

const vlanRows = [
  ["10", "CHECKIN", "10.10.10.0/24", "10.10.10.1", "Check-in counters, kiosks"],
  ["20", "SECURITY", "10.10.20.0/24", "10.10.20.1", "Security screening"],
  ["30", "GATES", "10.10.30.0/24", "10.10.30.1", "Boarding gates"],
  ["40", "BAGGAGE", "10.10.40.0/24", "10.10.40.1", "Baggage handling"],
  ["50", "AIRLINE-OPS", "10.10.50.0/24", "10.10.50.1", "Airline operations staff"],
  ["60", "GUEST-WIFI", "10.10.60.0/23", "10.10.60.1", "Passengers (about 400 hosts)"],
  ["70", "SERVERS", "10.10.70.0/24", "10.10.70.1", "DHCP-DNS and FLIGHT-DB"],
  ["99", "MGMT", "10.10.99.0/24", "10.10.99.1", "Management (reserved)"],
];
const devAddr = [
  ["CHECKIN-PC", "10.10.10.10 (DHCP)", "255.255.255.0", "10.10.10.1"],
  ["SECURITY-PC", "10.10.20.10 (DHCP)", "255.255.255.0", "10.10.20.1"],
  ["GATE-PC", "10.10.30.10 (DHCP)", "255.255.255.0", "10.10.30.1"],
  ["BAGGAGE-PC", "10.10.40.11 (DHCP)", "255.255.255.0", "10.10.40.1"],
  ["OPS-PC", "10.10.50.10 (DHCP)", "255.255.255.0", "10.10.50.1"],
  ["GUEST-PC", "10.10.60.10 (DHCP)", "255.255.254.0", "10.10.60.1"],
  ["DHCP-DNS", "10.10.70.10 (Static)", "255.255.255.0", "10.10.70.1"],
  ["FLIGHT-DB", "10.10.70.20 (Static)", "255.255.255.0", "10.10.70.1"],
  ["CORE-SW (Gi0/1)", "192.168.100.2", "255.255.255.252", "192.168.100.1"],
  ["EDGE-R (Gi0/0)", "192.168.100.1", "255.255.255.252", "-"],
  ["EDGE-R (Gi0/1)", "203.0.113.2", "255.255.255.252", "203.0.113.1"],
  ["ISP-SERVER", "203.0.113.1 (Static)", "255.255.255.252", "203.0.113.2"],
];
const c3 = [
  H1("3. Addressing Scheme"),
  P("An effective IP addressing scheme is essential for organising the devices in a network and allowing smooth communication between them. In the airport network both static and dynamic addressing are used. Servers and network devices have fixed addresses so that they are always reachable, while all client PCs receive their addresses automatically through DHCP."),
  P("The network uses the private block 10.10.0.0/16, divided into one subnet per VLAN. Every VLAN is a /24 except the guest VLAN, which is a /23 (510 usable hosts) to hold about 400 passengers. Point-to-point links use /30 subnets: 192.168.100.0/30 between the edge router and the core switch, and 203.0.113.0/30 between the edge router and the simulated ISP. Each SVI on the core switch is the default gateway for its VLAN."),
  H3("Table 3.1: VLAN and subnet plan"),
  tbl(["VLAN", "Name", "Subnet", "Gateway", "Purpose"], vlanRows, [800, 1700, 1900, 1600, 3000], { size: 20 }),
  gap(),
  H3("Table 3.2: Device addressing"),
  tbl(["Device", "IP Address", "Subnet Mask", "Default Gateway"], devAddr, [2300, 2600, 2200, 2000], { size: 20 }),
  gap(),
  P("This IP addressing structure ensures that all internal devices communicate smoothly while the core switch routes between VLANs and the edge router routes traffic to the Internet. Static addresses for servers guarantee stable operation of DHCP, DNS and the web service, and DHCP for clients allows flexibility and easy management."),
  pb(),
];

const c4 = [
  H1("4. Topology Configuration"),
  P("The terminal network is built as a hierarchical topology in which all devices connect through access switches to a central core switch, and the core switch connects to an edge router that provides Internet access. The network uses both static and dynamic addressing. The servers and network links are given static addresses, while the client PCs receive addresses automatically using DHCP."),
  H2("4.1 Device Connection"),
  B("EDGE-R: GigabitEthernet0/1 to ISP-SERVER; GigabitEthernet0/0 to CORE-SW GigabitEthernet0/1."),
  B("CORE-SW: FastEthernet0/1 to 0/4 are trunks to ACCESS-1 to 4 (their FastEthernet0/24)."),
  B("CORE-SW: FastEthernet0/10 to DHCP-DNS and 0/11 to FLIGHT-DB (VLAN 70); 0/13 to GUEST-PC (VLAN 60); 0/14 to OPS-PC (VLAN 50)."),
  B("ACCESS-1 to 4: FastEthernet0/2 to CHECKIN-PC, SECURITY-PC, GATE-PC and BAGGAGE-PC respectively."),
  H2("4.2 Simple Configuration Steps"),
  H3("1. Automated Build:"),
  P("The devices, cables and configurations were created with a PTBuilder JavaScript file (PTBuilder_SmartAirport.js) run in Packet Tracer’s Builder Code Editor. This makes the network repeatable and the whole configuration easy to read."),
  H3("2. Edge Router Configuration:"),
  B("Set GigabitEthernet0/0 (inside) to 192.168.100.1/30 and GigabitEthernet0/1 (outside) to 203.0.113.2/30."),
  B("Turn on NAT with overload: access-list 1 permits 10.10.0.0/16 and ip nat inside source list 1 interface g0/1 overload."),
  B("Add a default route to 203.0.113.1 and a route to 10.10.0.0/16 through the core switch (192.168.100.2)."),
  H3("3. Core Switch Configuration:"),
  B("Enable routing (ip routing) and create VLANs 10, 20, 30, 40, 50, 60, 70 and 99."),
  B("Create one SVI per VLAN with the gateway address from Table 3.1, and add ip helper-address 10.10.70.10 on VLANs 10 to 60."),
  B("Make FastEthernet0/1 to 0/4 trunks, and set the server, guest and operations ports as access ports in VLANs 70, 60 and 50."),
  B("Make GigabitEthernet0/1 a routed port (192.168.100.2/30) and add a default route to 192.168.100.1."),
  B("Apply the ACLs: GUEST-IN inbound on VLAN 60 and BAGGAGE-IN inbound on VLAN 40."),
  H3("4. Access Switch Configuration:"),
  B("Create the VLAN of the zone, set FastEthernet0/24 as a trunk and FastEthernet0/2 to 0/10 as access ports in that VLAN."),
  B("Enable sticky port security (maximum 1 MAC address, violation shutdown), PortFast and BPDU guard on the access ports."),
  H3("5. Server Configuration:"),
  B("DHCP-DNS: static address 10.10.70.10/24, gateway 10.10.70.1. DHCP service is turned on with six pools (below) and the DNS service holds the record flights.airport.local → 10.10.70.20."),
  B("FLIGHT-DB: static address 10.10.70.20/24, gateway 10.10.70.1, with the HTTP service on."),
  tbl(["Pool", "Default Gateway", "DNS Server", "Start IP", "Mask", "Max Users"], [
    ["CHECKIN", "10.10.10.1", "10.10.70.10", "10.10.10.10", "255.255.255.0", "60"],
    ["SECURITY", "10.10.20.1", "10.10.70.10", "10.10.20.10", "255.255.255.0", "40"],
    ["GATES", "10.10.30.1", "10.10.70.10", "10.10.30.10", "255.255.255.0", "50"],
    ["BAGGAGE", "10.10.40.1", "10.10.70.10", "10.10.40.10", "255.255.255.0", "80"],
    ["OPS", "10.10.50.1", "10.10.70.10", "10.10.50.10", "255.255.255.0", "30"],
    ["GUEST", "10.10.60.1", "10.10.70.10", "10.10.60.10", "255.255.254.0", "400"],
  ], [1200, 1500, 1500, 1500, 1700, 1400], { size: 18 }),
  gap(),
  img("fig4-dhcp.jpg", 430),
  caption("Figure 4.1: DHCP pools on the DHCP-DNS server (the default serverPool is left unused)"),
  img("fig5-dns.jpg", 400),
  caption("Figure 4.2: DNS record on the DHCP-DNS server"),
  H3("6. Client PC Configuration:"),
  B("All six PCs are set to obtain an IP address automatically (DHCP)."),
  B("Each PC receives an address from the pool of its VLAN with the matching gateway and the DNS server 10.10.70.10."),
  img("fig9-guestip.jpg", 430),
  caption("Figure 4.3: DHCP lease received by GUEST-PC (VLAN 60, mask /23)"),
  H3("7. Access Control Lists:"),
  tbl(["ACL (inbound on SVI)", "Rules"], [
    ["GUEST-IN (VLAN 60)", "permit UDP from guests to DNS server 10.10.70.10 port 53; deny guests to any 10.10.0.0/16 address; permit everything else (Internet)."],
    ["BAGGAGE-IN (VLAN 40)", "permit DHCP (UDP 68 to 67); permit baggage to FLIGHT-DB 10.10.70.20; permit UDP to DNS server port 53; deny everything else."],
  ], [2700, 6300], { size: 20 }),
  gap(),
  P("Note: the DHCP permit line in BAGGAGE-IN is required. Without it the implicit deny at the end of the ACL drops the PC’s DHCP request and the baggage PC never receives an address."),
  H3("8. Save the Configuration:"),
  P("Finally the device configurations were saved (write memory) and the whole network was saved as Smart Airport.pkt so that the setup remains available after a restart."),
  H2("4.3 Summary"),
  P("This configuration ensures that all six client PCs, both servers and the network devices are properly connected and addressed. The core switch routes between zones, the edge router provides Internet access through NAT, and the access lists enforce the security policy. The network is stable, easy to maintain and secure."),
  pb(),
];

const c5 = [
  H1("5. Testing and Validation"),
  P("After all devices were configured, the setup was tested from the Command Prompt and Web Browser of the client PCs. The tests check addressing, routing, NAT, name resolution, web access and the access control lists."),
  H2("5.1 Addressing (DHCP)"),
  P("Each PC was switched from Static to DHCP so that it requested an address. All six PCs obtained an address from the correct pool: CHECKIN-PC 10.10.10.10, SECURITY-PC 10.10.20.10, GATE-PC 10.10.30.10, BAGGAGE-PC 10.10.40.11, OPS-PC 10.10.50.10 and GUEST-PC 10.10.60.10 (mask 255.255.254.0). This proves that DHCP relay on the core switch works across VLANs."),
  H2("5.2 Connectivity from CHECKIN-PC"),
  P("From CHECKIN-PC, Command Prompt was used to ping its gateway (10.10.10.1), the flight-information server (10.10.70.20) and the ISP server (203.0.113.1). The ping to the ISP server passes through the core switch, the edge router and NAT. The first packet of a ping is sometimes lost while ARP resolves the next hop; the following packets succeed."),
  img("fig2-checkin-top.jpg", 430),
  caption("Figure 5.1: From CHECKIN-PC test the gateway, the server and the ISP"),
  H2("5.3 Name Resolution"),
  P("The command ping flights.airport.local was run on CHECKIN-PC. The name was resolved by the DNS service to 10.10.70.20 and all four replies were received."),
  img("fig3-checkin-bottom.jpg", 430),
  caption("Figure 5.2: From CHECKIN-PC test DNS name resolution"),
  H2("5.4 Web Access"),
  P("From OPS-PC, the Web Browser was opened with the address http://flights.airport.local. The page was served by FLIGHT-DB, which proves that DNS, routing and the HTTP service all work together."),
  img("fig6-web.jpg", 430),
  caption("Figure 5.3: Flight information web page opened from OPS-PC by name"),
  H2("5.5 Access Control: Baggage Zone"),
  P("From BAGGAGE-PC the flight server was reachable, but a PC in another zone (10.10.10.10) and the Internet (203.0.113.1) were blocked. The core switch replied “Destination host unreachable”, which is the expected result of the BAGGAGE-IN ACL."),
  img("fig7-baggage.jpg", 430),
  caption("Figure 5.4: Baggage ACL test from BAGGAGE-PC"),
  H2("5.6 Access Control: Guest Zone"),
  P("From GUEST-PC, the flight server (10.10.70.20) and an internal PC (10.10.10.10) were blocked by the GUEST-IN ACL, while the Internet (203.0.113.1) remained reachable."),
  img("fig8-guest.jpg", 430),
  caption("Figure 5.5: Guest ACL test from GUEST-PC"),
  pb(),
];

const resRows = [
  ["1", "All six PCs get an address by DHCP", "Address from the correct pool", "Passed"],
  ["2", "CHECKIN-PC pings gateway 10.10.10.1", "Replies", "Passed (4/4)"],
  ["3", "CHECKIN-PC pings FLIGHT-DB 10.10.70.20", "Replies (inter-VLAN routing)", "Passed (first packet lost)"],
  ["4", "CHECKIN-PC pings ISP-SERVER 203.0.113.1", "Replies (NAT, default route)", "Passed (first packets lost)"],
  ["5", "ping flights.airport.local", "Resolves to 10.10.70.20", "Passed (4/4)"],
  ["6", "OPS-PC opens http://flights.airport.local", "Web page loads", "Passed"],
  ["7", "BAGGAGE-PC to FLIGHT-DB", "Allowed", "Passed"],
  ["8", "BAGGAGE-PC to other zone and Internet", "Blocked", "Passed"],
  ["9", "GUEST-PC to FLIGHT-DB and internal PC", "Blocked", "Passed"],
  ["10", "GUEST-PC to Internet", "Allowed", "Passed"],
];
const c6 = [
  H1("6. Results and Evaluation"),
  H2("6.1 Test Results"),
  tbl(["No.", "Test", "Expected result", "Result"], resRows, [600, 3900, 2600, 1900], { size: 20 }),
  gap(),
  H2("6.2 Problems Found and Fixed"),
  B("Part of the core switch configuration did not apply during the automated build: the server, guest and operations ports stayed in VLAN 1, and GigabitEthernet0/1 was not a routed port. This was found with show vlan brief and show ip interface brief and corrected by entering the commands again."),
  B("The baggage PC could not get an address because the BAGGAGE-IN ACL ended with an implicit deny that also dropped the DHCP request. A permit for UDP port 68 to 67 was added at the top of the ACL."),
  B("A PC sometimes shows “DHCP request failed” when it is tested before the switch ports have finished starting up. Selecting Static and then DHCP again after the links turn green fixes it."),
  H2("6.3 Evaluation"),
  P("The network met its objectives. Segmentation kept each department in its own VLAN, DHCP relay served all VLANs from one server, NAT gave the whole terminal Internet access through one public address, and the access lists blocked guests and baggage devices from systems they should not reach. Packet loss was limited to the first packet of some pings, which is normal ARP behaviour in the simulator."),
  H2("6.4 Limitations and Future Work"),
  B("There is a single core switch and a single edge router, so there is no redundancy. A second core switch with HSRP and EtherChannel links would remove the single point of failure."),
  B("The management VLAN 99 has a gateway address on the core switch, but management addresses on the access switches and SSH-only access were planned and not tested in this simulation."),
  B("Port security was configured but a violation (plugging in a second device) was not demonstrated."),
  B("Wireless is represented by a single PC. A real terminal would add wireless access points and a wireless controller for the guest VLAN."),
  pb(),
];

const c7 = [
  H1("7. Conclusion"),
  P("The Smart Airport Terminal network was successfully designed, configured and tested to meet the needs of a busy terminal. The network separates check-in, security, gates, baggage, airline operations, guest and server traffic into VLANs, and routes between them on a Layer 3 core switch."),
  P("All devices, including the edge router, core switch, access switches, servers and client PCs, worked together. A central DHCP server gave addresses to every zone through DHCP relay, DNS resolved the flight-information server by name, and NAT allowed all users to share one public address. Extended ACLs blocked guests and baggage devices from internal systems while still allowing the traffic they need."),
  P("Building the network with a PTBuilder script made the design repeatable. Testing confirmed correct addressing, routing, name resolution and access control. The design is scalable, meaning that more VLANs, switches and devices can be added in the future with minimal changes."),
];
const c8 = [
  H1("8. References"),
  P("1. Cisco Systems, Inc. Cisco Packet Tracer. Retrieved from https://www.netacad.com/courses/packet-tracer"),
  P("2. Geeks for Geeks, DHCP Server Configuration in Cisco Packet Tracer. Retrieved from https://www.geeksforgeeks.org/dhcp-server-configuration-in-cisco/"),
  P("3. Droms, R. (1997). Dynamic Host Configuration Protocol. RFC 2131, IETF."),
  P("4. Rekhter, Y., et al. (1996). Address Allocation for Private Internets. RFC 1918, IETF."),
  P("5. Srisuresh, P., & Egevang, K. (2001). Traditional IP Network Address Translator (Traditional NAT). RFC 3022, IETF."),
  P("6. IEEE Std 802.1Q. Bridges and Bridged Networks (VLAN tagging)."),
  pb(),
];
const abbr = [["WAN", "Wide Area Network"], ["LAN", "Local Area Network"], ["VLAN", "Virtual Local Area Network"], ["SVI", "Switched Virtual Interface"], ["IP", "Internet Protocol"],
  ["CLI", "Command Line Interface"], ["ACL", "Access Control List"], ["ARP", "Address Resolution Protocol"], ["ISP", "Internet Service Provider"], ["MAC", "Media Access Control"],
  ["DHCP", "Dynamic Host Configuration Protocol"], ["NAT", "Network Address Translation"], ["PAT", "Port Address Translation"], ["STP", "Spanning Tree Protocol"],
  ["BPDU", "Bridge Protocol Data Unit"], ["HTTP", "Hypertext Transfer Protocol"], ["DNS", "Domain Name System"], ["SSH", "Secure Shell"], ["HSRP", "Hot Standby Router Protocol"], ["PC", "Personal Computer"]];
const c9 = [
  H1("9. Appendices"),
  tbl(["Abbreviation", "Full Form"], abbr, [3000, 6000], { center: true }),
];

// section with page border and centred page-number footer
const props = {
  page: {
    size: { width: 11906, height: 16838 },
    margin: { top: 1300, bottom: 1300, left: 1500, right: 1300 },
    borders: { pageBorderTop: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 }, pageBorderBottom: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 }, pageBorderLeft: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 }, pageBorderRight: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 } },
  },
};
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })] })] });

const doc = new Document({
  creator: "Dheeraj Yenigalla, Shritan Kalidindi, S T Krishna",
  title: "Network Design Proposal for Smart Airport Terminal",
  styles: { default: { document: { run: { font: FONT, size: 24 } } } },
  sections: [{ properties: props, footers: { default: footer }, children: [...cover, ...certificate, ...abstract, ...toc, ...c1, ...c2, ...c3, ...c4, ...c5, ...c6, ...c7, ...c8, ...c9] }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log("written", OUT, b.length); });
