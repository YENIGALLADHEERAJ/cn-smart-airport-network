const sections = [
["Core switch (3560): VLANs, SVIs, DHCP relay, ACLs", `hostname CORE-SW
ip routing
vlan 10
 name CHECKIN
vlan 20
 name SECURITY
vlan 30
 name GATES
vlan 40
 name BAGGAGE
vlan 50
 name AIRLINE-OPS
vlan 60
 name GUEST-WIFI
vlan 70
 name SERVERS
vlan 99
 name MGMT
!
interface vlan 10
 ip address 10.10.10.1 255.255.255.0
 ip helper-address 10.10.70.10
interface vlan 20
 ip address 10.10.20.1 255.255.255.0
 ip helper-address 10.10.70.10
interface vlan 30
 ip address 10.10.30.1 255.255.255.0
 ip helper-address 10.10.70.10
interface vlan 40
 ip address 10.10.40.1 255.255.255.0
 ip helper-address 10.10.70.10
 ip access-group BAGGAGE-IN in
interface vlan 50
 ip address 10.10.50.1 255.255.255.0
 ip helper-address 10.10.70.10
interface vlan 60
 ip address 10.10.60.1 255.255.254.0
 ip helper-address 10.10.70.10
 ip access-group GUEST-IN in
interface vlan 70
 ip address 10.10.70.1 255.255.255.0
interface vlan 99
 ip address 10.10.99.1 255.255.255.0
!
interface fa0/1
 description Trunk to ACCESS-1
 switchport trunk encapsulation dot1q
 switchport mode trunk
interface g0/1
 description Link to EDGE-R
 no switchport
 ip address 192.168.100.2 255.255.255.252
ip route 0.0.0.0 0.0.0.0 192.168.100.1`],
["Extended ACLs (core switch)", `ip access-list extended GUEST-IN
 permit udp 10.10.60.0 0.0.1.255 host 10.10.70.10 eq 53
 deny   ip 10.10.60.0 0.0.1.255 10.10.0.0 0.0.255.255
 permit ip any any
ip access-list extended BAGGAGE-IN
 permit ip 10.10.40.0 0.0.0.255 host 10.10.70.20
 permit udp 10.10.40.0 0.0.0.255 host 10.10.70.10 eq 53
 deny   ip 10.10.40.0 0.0.0.255 any`],
["Edge router (2911): NAT/PAT", `hostname EDGE-R
interface g0/0
 description To CORE-SW
 ip address 192.168.100.1 255.255.255.252
 ip nat inside
 no shutdown
interface g0/1
 description To ISP
 ip address 203.0.113.2 255.255.255.252
 ip nat outside
 no shutdown
access-list 1 permit 10.10.0.0 0.0.255.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 10.10.0.0 255.255.0.0 192.168.100.2`],
["Access switch (2960): VLANs and port security", `hostname ACCESS-1
vlan 10
 name CHECKIN
interface range fa0/2 - 10
 switchport mode access
 switchport access vlan 10
 switchport port-security
 switchport port-security maximum 1
 switchport port-security mac-address sticky
 switchport port-security violation shutdown
 spanning-tree portfast
 spanning-tree bpduguard enable
interface fa0/24
 switchport mode trunk
interface vlan 99
 ip address 10.10.99.11 255.255.255.0
ip default-gateway 10.10.99.1`],
["DHCP server (Server-PT, services tab)", `Pool CHECKIN : GW 10.10.10.1  DNS 10.10.70.10  Start 10.10.10.10  Max 60
Pool SECURITY: GW 10.10.20.1  DNS 10.10.70.10  Start 10.10.20.10  Max 40
Pool GATES   : GW 10.10.30.1  DNS 10.10.70.10  Start 10.10.30.10  Max 50
Pool BAGGAGE : GW 10.10.40.1  DNS 10.10.70.10  Start 10.10.40.10  Max 80
Pool OPS     : GW 10.10.50.1  DNS 10.10.70.10  Start 10.10.50.10  Max 30
Pool GUEST   : GW 10.10.60.1  DNS 10.10.70.10  Start 10.10.60.10  Max 400
DNS: flights.airport.local -> 10.10.70.20`],
["SSH management hardening", `ip domain-name airport.local
crypto key generate rsa modulus 1024
username admin secret Airport@123
line vty 0 4
 transport input ssh
 login local
ip ssh version 2`],
];
module.exports = sections;
