// Smart Airport Terminal Network - Packet Tracer Builder script
// Paste into: Extensions > Builder Code Editor, click "Run".
// Layout: ISP-SERVER - EDGE-R - CORE-SW - 4 ACCESS switches + servers/guest/ops

// ---------- Devices ----------
addDevice("ISP-SERVER", "Server-PT", 600, 40);
addDevice("EDGE-R", "2911", 600, 130);
addDevice("CORE-SW", "3560-24PS", 600, 240);
addDevice("ACCESS-1", "2960-24TT", 150, 380);
addDevice("ACCESS-2", "2960-24TT", 350, 380);
addDevice("ACCESS-3", "2960-24TT", 550, 380);
addDevice("ACCESS-4", "2960-24TT", 750, 380);
addDevice("CHECKIN-PC", "PC-PT", 150, 500);
addDevice("SECURITY-PC", "PC-PT", 350, 500);
addDevice("GATE-PC", "PC-PT", 550, 500);
addDevice("BAGGAGE-PC", "PC-PT", 750, 500);
addDevice("DHCP-DNS", "Server-PT", 950, 200);
addDevice("FLIGHT-DB", "Server-PT", 950, 300);
addDevice("OPS-PC", "PC-PT", 950, 400);
addDevice("GUEST-PC", "PC-PT", 950, 500);

// ---------- Links ----------
addLink("ISP-SERVER", "FastEthernet0", "EDGE-R", "GigabitEthernet0/1", "straight");
addLink("EDGE-R", "GigabitEthernet0/0", "CORE-SW", "GigabitEthernet0/1", "straight");
addLink("CORE-SW", "FastEthernet0/1", "ACCESS-1", "FastEthernet0/24", "cross");
addLink("CORE-SW", "FastEthernet0/2", "ACCESS-2", "FastEthernet0/24", "cross");
addLink("CORE-SW", "FastEthernet0/3", "ACCESS-3", "FastEthernet0/24", "cross");
addLink("CORE-SW", "FastEthernet0/4", "ACCESS-4", "FastEthernet0/24", "cross");
addLink("ACCESS-1", "FastEthernet0/2", "CHECKIN-PC", "FastEthernet0", "straight");
addLink("ACCESS-2", "FastEthernet0/2", "SECURITY-PC", "FastEthernet0", "straight");
addLink("ACCESS-3", "FastEthernet0/2", "GATE-PC", "FastEthernet0", "straight");
addLink("ACCESS-4", "FastEthernet0/2", "BAGGAGE-PC", "FastEthernet0", "straight");
addLink("CORE-SW", "FastEthernet0/10", "DHCP-DNS", "FastEthernet0", "straight");
addLink("CORE-SW", "FastEthernet0/11", "FLIGHT-DB", "FastEthernet0", "straight");
addLink("CORE-SW", "FastEthernet0/14", "OPS-PC", "FastEthernet0", "straight");
addLink("CORE-SW", "FastEthernet0/13", "GUEST-PC", "FastEthernet0", "straight");

// ---------- Static IPs (servers) ----------
configurePcIp("ISP-SERVER", false, "203.0.113.1", "255.255.255.252", "203.0.113.2", "8.8.8.8");
configurePcIp("DHCP-DNS", false, "10.10.70.10", "255.255.255.0", "10.10.70.1", "10.10.70.10");
configurePcIp("FLIGHT-DB", false, "10.10.70.20", "255.255.255.0", "10.10.70.1", "10.10.70.10");
// ---------- DHCP clients ----------
["CHECKIN-PC", "SECURITY-PC", "GATE-PC", "BAGGAGE-PC", "OPS-PC", "GUEST-PC"].forEach(function (n) { configurePcIp(n, true); });

// ---------- Edge router ----------
configureIosDevice("EDGE-R", [
  "enable", "configure terminal", "hostname EDGE-R",
  "interface g0/0", "ip address 192.168.100.1 255.255.255.252", "ip nat inside", "no shutdown", "exit",
  "interface g0/1", "ip address 203.0.113.2 255.255.255.252", "ip nat outside", "no shutdown", "exit",
  "access-list 1 permit 10.10.0.0 0.0.255.255",
  "ip nat inside source list 1 interface g0/1 overload",
  "ip route 0.0.0.0 0.0.0.0 203.0.113.1",
  "ip route 10.10.0.0 255.255.0.0 192.168.100.2",
  "end", "write memory"
].join("\n"));

// ---------- Core switch ----------
var core = ["enable", "configure terminal", "hostname CORE-SW", "ip routing"];
[[10, "CHECKIN"], [20, "SECURITY"], [30, "GATES"], [40, "BAGGAGE"], [50, "AIRLINE-OPS"], [60, "GUEST-WIFI"], [70, "SERVERS"], [99, "MGMT"]]
  .forEach(function (v) { core.push("vlan " + v[0], "name " + v[1], "exit"); });
core.push(
  "ip access-list extended GUEST-IN",
  "permit udp 10.10.60.0 0.0.1.255 host 10.10.70.10 eq 53",
  "deny ip 10.10.60.0 0.0.1.255 10.10.0.0 0.0.255.255",
  "permit ip any any", "exit",
  "ip access-list extended BAGGAGE-IN",
  "permit udp any eq 68 any eq 67",   // allow DHCP discover (src 0.0.0.0) or the baggage PC never gets an address
  "permit ip 10.10.40.0 0.0.0.255 host 10.10.70.20",
  "permit udp 10.10.40.0 0.0.0.255 host 10.10.70.10 eq 53",
  "deny ip 10.10.40.0 0.0.0.255 any", "exit"
);
[[10, "10.10.10.1 255.255.255.0"], [20, "10.10.20.1 255.255.255.0"], [30, "10.10.30.1 255.255.255.0"], [40, "10.10.40.1 255.255.255.0"],
 [50, "10.10.50.1 255.255.255.0"], [60, "10.10.60.1 255.255.254.0"], [70, "10.10.70.1 255.255.255.0"], [99, "10.10.99.1 255.255.255.0"]]
  .forEach(function (v) {
    core.push("interface vlan " + v[0], "ip address " + v[1]);
    if (v[0] !== 70 && v[0] !== 99) core.push("ip helper-address 10.10.70.10");
    if (v[0] === 40) core.push("ip access-group BAGGAGE-IN in");
    if (v[0] === 60) core.push("ip access-group GUEST-IN in");
    core.push("no shutdown", "exit");
  });
core.push("interface range fa0/1 - 4", "switchport trunk encapsulation dot1q", "switchport mode trunk", "exit",
  "interface fa0/10", "switchport mode access", "switchport access vlan 70", "exit",
  "interface fa0/11", "switchport mode access", "switchport access vlan 70", "exit",
  "interface fa0/13", "switchport mode access", "switchport access vlan 60", "exit",
  "interface fa0/14", "switchport mode access", "switchport access vlan 50", "exit",
  "interface g0/1", "no switchport", "ip address 192.168.100.2 255.255.255.252", "no shutdown", "exit",
  "ip route 0.0.0.0 0.0.0.0 192.168.100.1", "end", "write memory");
configureIosDevice("CORE-SW", core.join("\n"));

// ---------- Access switches ----------
[["ACCESS-1", 10, "CHECKIN"], ["ACCESS-2", 20, "SECURITY"], ["ACCESS-3", 30, "GATES"], ["ACCESS-4", 40, "BAGGAGE"]].forEach(function (a) {
  configureIosDevice(a[0], [
    "enable", "configure terminal", "hostname " + a[0],
    "vlan " + a[1], "name " + a[2], "exit",
    "interface fa0/24", "switchport mode trunk", "exit",
    "interface range fa0/2 - 10", "switchport mode access", "switchport access vlan " + a[1],
    "switchport port-security", "switchport port-security maximum 1",
    "switchport port-security mac-address sticky", "switchport port-security violation shutdown",
    "spanning-tree portfast", "spanning-tree bpduguard enable", "exit",
    "end", "write memory"
  ].join("\n"));
});
