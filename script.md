# Network Design Proposal for Smart Airport Terminal: Presentation Script

**Course:** 21CSC302J - Computer Networks
**Speakers:** Dheeraj Yenigalla, Shritan Kalidindi, S T Krishna
**Total time:** about 9–10 minutes
**Demo file:** `Smart Airport.pkt` (Cisco Packet Tracer 9.0.1)
**Written report:** `Smart Airport Case Study Report.pdf` (chapter and figure numbers below match it)

| Part | Speaker | Report chapters | Time |
|---|---|---|---|
| 1 | Dheeraj | Abstract, 1 Introduction, 2 Network Design, 3 Addressing Scheme | ~3.5 min |
| 2 | Shritan | 4 Topology Configuration | ~3 min |
| 3 | Krishna | 5 Testing and Validation, 6 Results and Evaluation, 7 Conclusion | ~3.5 min |

---

## Part 1: Dheeraj: Problem, design and addressing

### Abstract and Introduction (report chapter 1)

**Dheeraj:** Good morning everyone. Our case study is the **Network Design Proposal for a Smart Airport Terminal**, built and tested in Cisco Packet Tracer.

**The problem (1.4):** An airport terminal puts very different users on one network: check-in staff, security screening, boarding gates, baggage handling, airline operations, and thousands of passengers on guest Wi-Fi. On a flat network, a passenger's phone could reach flight systems, a rogue laptop could plug into a wall port, and administrators would have to configure every device by hand.

**Our objective (1.1):** one network split into protected zones, with automatic addressing, shared Internet access, and controlled traffic between zones.

**Scope (1.3):** VLANs, addressing plan, DHCP and DNS, NAT, extended ACLs and port security, all tested in the simulator. Wireless access points, redundant links and a RADIUS server are future work, and we did not simulate them.

### Network Design (chapter 2)

**Dheeraj:** *(show Figure 2.1, the topology)* We used a **hierarchical core-and-access topology**, not the star topology of a small café, because the airport has many zones.

- **EDGE-R**, a 2911 router, connects the terminal to the Internet and does NAT.
- **CORE-SW**, a 3560 Layer 3 switch, holds every VLAN and routes between them. It also applies the security rules.
- **ACCESS-1 to 4**, 2960 switches, serve check-in, security, gates and baggage over trunk links.
- **DHCP-DNS** and **FLIGHT-DB** are the two servers. **ISP-SERVER** stands in for the Internet.
- Six PCs, one per zone, represent the users.

**Why this design is useful:** a new gate or terminal area only needs one more access switch and one more VLAN.

### Addressing Scheme (chapter 3)

**Dheeraj:** *(show Table 3.1)* We use the private block **10.10.0.0/16**, one subnet per VLAN:

| VLAN | Zone | Subnet |
|---|---|---|
| 10 | Check-in | 10.10.10.0/24 |
| 20 | Security | 10.10.20.0/24 |
| 30 | Gates | 10.10.30.0/24 |
| 40 | Baggage | 10.10.40.0/24 |
| 50 | Airline ops | 10.10.50.0/24 |
| 60 | Guest Wi-Fi | 10.10.60.0/23 (about 400 passengers) |
| 70 | Servers | 10.10.70.0/24 |
| 99 | Management | 10.10.99.0/24 (reserved) |

Servers and links have static addresses. All client PCs use DHCP. The core switch's interface in each VLAN is that zone's default gateway. Over to Shritan for how we built it.

---

## Part 2: Shritan: Topology configuration (report chapter 4)

**Shritan:** Thanks Dheeraj. We built the network in these steps.

**1. Automated build (4.2, step 1).** Instead of placing 15 devices and 14 cables by hand, we used **PTBuilder**, a Packet Tracer extension that runs JavaScript. Our script `PTBuilder_SmartAirport.js` creates the devices, cables and configs. It is **repeatable**, and anyone can read it to see exactly what the network is.

**2. Edge router (step 2).** Inside interface 192.168.100.1/30, outside interface 203.0.113.2/30. **NAT with overload** lets every internal address share one public address. A default route points to the ISP.

**3. Core switch (step 3).**
- VLANs 10 to 99 and one gateway interface per VLAN, with `ip routing` turned on.
- **DHCP relay:** `ip helper-address 10.10.70.10` on each client VLAN forwards address requests to the one central server.
- Trunks to the access switches, and access ports for the servers, guest PC and operations PC.

**4. Access switches (step 4).** Each creates its VLAN, trunks to the core, and protects its PC ports with **port security** (one MAC address, sticky, shut down on violation), plus PortFast and BPDU guard. This stops someone plugging in an unknown device.

**5. Servers (step 5).** *(show Figures 4.1 and 4.2)* DHCP-DNS is 10.10.70.10 with six DHCP pools, one per zone. It also holds the DNS record **flights.airport.local → 10.10.70.20**. FLIGHT-DB is 10.10.70.20 and serves the flight web page.

**6. Clients (step 6).** *(show Figure 4.3)* All six PCs use DHCP and get the right address, gateway and DNS for their zone.

**7. ACLs (step 7), the security rules:**
- **GUEST-IN:** guests may only ask the DNS server, are blocked from all internal 10.10.x.x networks, and can still reach the Internet.
- **BAGGAGE-IN:** baggage devices may only reach the flight database and DNS, and nothing else.

**Problems we hit and fixed (report 6.2):**
- Part of the **core switch config did not apply** during the automated build: the server, guest and operations ports stayed in VLAN 1, and the uplink was not routed. We found it with `show vlan brief` and re-entered the commands.
- **The baggage PC could not get an address.** The BAGGAGE-IN ACL ends in an implicit deny, which also dropped the DHCP request. We added `permit udp any eq 68 any eq 67` at the top, and updated the script and notes.
- The server's default `serverPool` cannot be removed in Packet Tracer, so it stays next to our six pools. It is unused.

Now Krishna will show that it works.

---

## Part 3: Krishna: Testing, results and conclusion (report chapters 5 to 7)

### Testing and Validation (chapter 5)

**Krishna:** Thanks Shritan. A network is only finished when the tests pass. We tested from the PCs' Command Prompt and Web Browser.

- **5.1 Addressing:** all six PCs got an address from the correct pool: 10.10.10.10, 10.10.20.10, 10.10.30.10, 10.10.40.11, 10.10.50.10 and 10.10.60.10. This proves DHCP relay works across VLANs.
- **5.2 Connectivity** *(show Figure 5.1)*: from CHECKIN-PC we pinged its gateway, the flight server, and the ISP server through NAT.
- **5.3 Name resolution** *(show Figure 5.2)*: `ping flights.airport.local` resolved to 10.10.70.20.
- **5.4 Web access** *(show Figure 5.3)*: from OPS-PC, `http://flights.airport.local` opened the flight page.
- **5.5 Baggage ACL** *(show Figure 5.4)*: BAGGAGE-PC could reach the flight server, but another zone and the Internet were blocked ("Destination host unreachable").
- **5.6 Guest ACL** *(show Figure 5.5)*: GUEST-PC was blocked from the flight server and internal PCs, but could still reach the Internet.

### Results and Evaluation (chapter 6)

**Krishna:** *(show the table in 6.1)* All 10 tests passed. Some pings lost their first packet or two. That is normal in the simulator while ARP resolves the next hop, and the later packets succeed. A PC can also show "DHCP request failed" if tested before the switch ports finish starting. Selecting Static and then DHCP again fixes it.

**What this proves:** segmentation, DHCP relay, DNS, NAT and access control all work end to end, and the ACLs contain guests and baggage devices without blocking staff.

**Limitations, stated honestly (6.4):**
- There is a single core switch and a single edge router, so no redundancy. A second core with HSRP and EtherChannel would fix that.
- Management VLAN 99 has only a gateway address. Access-switch management addresses and SSH-only access were planned but not tested.
- Port security is configured, but we did not demonstrate a violation.
- Wireless is represented by one PC. A real terminal needs access points and a wireless controller.

### Conclusion (chapter 7)

**Krishna:** In short, we designed, automated, configured and tested a segmented airport network. Check-in, security, gates, baggage, operations, guests and servers are separated into VLANs. A central DHCP server serves them all, DNS resolves the flight server by name, NAT shares one public address, and ACLs enforce the security policy. The design is scalable: more VLANs, switches and devices can be added with minimal changes. Thank you. We are happy to take questions.

---

## Quick Q&A cheat sheet (anyone can answer)

- **Why VLANs?** They separate departments, limit broadcasts, and let us apply different security per zone.
- **Why one DHCP server for all VLANs?** Central management. The `ip helper-address` relay forwards requests across VLANs.
- **Why block guests with an ACL and not just a separate VLAN?** VLANs separate at layer 2, but the core switch routes between them. Only an ACL stops that routing.
- **What does NAT do?** It lets many private addresses share one public address (203.0.113.2).
- **Why did the baggage PC fail to get an address?** The ACL's implicit deny dropped the DHCP broadcast. We permitted UDP 68 to 67.
- **What is port security?** It limits each switch port to one known MAC address and shuts the port if another appears.
- **What is PTBuilder?** A Packet Tracer extension that builds networks from a JavaScript script.
- **Why a hierarchical design and not a star, like the café?** The airport has many zones and many more devices, so a core-and-access design scales better.

## Files in the project (`D:\CN Case-Study 2`)

- `Smart Airport.pkt`: the finished, tested Packet Tracer network
- `Smart Airport Case Study Report.pdf` / `.docx`: the written report
- `PTBuilder_SmartAirport.js`: script that rebuilds the network
- `Device Configs.txt`: the configs in readable form
- `HOW TO BUILD THE PKT.txt`: step-by-step build and verification notes
- `Smart Airport Report.pdf` and `Smart Airport Network.pptx`: the earlier report and slides
