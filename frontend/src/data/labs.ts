import { Lab } from '../types';

const toolList = (labId: string, names: string[]) =>
  names.map((name, index) => ({
    id: `${labId}-tool-${index + 1}`,
    name,
    sort_order: index,
  }));

const stepList = (labId: string, descriptions: string[]) =>
  descriptions.map((description, index) => ({
    id: `${labId}-step-${index + 1}`,
    step_number: index + 1,
    description,
  }));

export const labs: Lab[] = [
  {
    id: 'lab-001',
    title: 'Network Reconnaissance with Nmap & SpiderFoot',
    objective: 'Map an entire network segment, identify running services, detect OS versions, and correlate findings with SpiderFoot OSINT to understand the full attack surface of a target.',
    tools: toolList('lab-001', ['Kali Linux', 'Nmap', 'SpiderFoot', 'Wireshark', 'VirtualBox']),
    steps: stepList('lab-001', [
      'Deploy a host-only VirtualBox network with Kali Linux as attacker and Metasploitable2 as target',
      'Run a ping sweep to discover live hosts: nmap -sn 192.168.56.0/24',
      'Perform a full TCP SYN scan with service/version detection on the target',
      'Run Nmap scripting engine vulnerability checks against open ports',
      'Launch SpiderFoot against the target domain for OSINT correlation',
      'Capture and analyze network traffic with Wireshark during the scans',
      'Document all findings in a structured reconnaissance report',
    ]),
    commands: `# Host discovery
nmap -sn 192.168.56.0/24

# Full SYN scan with version detection and OS fingerprinting
nmap -sS -sV -sC -O -p- 192.168.56.101 -oN recon_full.txt

# Vulnerability scan with NSE scripts
nmap --script vuln 192.168.56.101 -oN vuln_scan.txt

# Aggressive scan (use only in lab environments)
nmap -A -T4 192.168.56.101

# SpiderFoot CLI scan (basic)
spiderfoot -s 192.168.56.101 -t IP_ADDRESS -o spiderfoot_report.html

# Capture traffic during scan (run in background)
tcpdump -i eth0 host 192.168.56.101 -w recon_capture.pcap`,
    outcome: 'Successfully identified 23 open ports on the Metasploitable2 target including several critically outdated services (vsftpd 2.3.4, Samba 3.x, UnrealIRCd). SpiderFoot correlated the IP to several simulated domain registrations. This lab reinforced the importance of attack surface reduction and demonstrated how much information is publicly available about any networked system.',
  },
  {
    id: 'lab-002',
    title: 'Active Directory Domain Setup & Group Policy Hardening',
    objective: 'Deploy a fully functional Active Directory domain from scratch on Windows Server 2022, configure organizational units, create user accounts, and apply baseline security Group Policy Objects.',
    tools: toolList('lab-002', ['Windows Server 2022', 'Active Directory DS', 'PowerShell', 'Group Policy Management Console', 'VirtualBox']),
    steps: stepList('lab-002', [
      'Install Windows Server 2022 in VirtualBox with static IP 192.168.1.10',
      'Install Active Directory Domain Services and DNS roles via Server Manager',
      'Promote the server to a Domain Controller for corp.lab.local',
      'Create the OU structure: Corp > Users (IT, Finance, HR), Computers (Workstations, Servers), Groups',
      'Create test user accounts and assign them to appropriate OUs',
      'Configure Default Domain Policy: password complexity, length (12+), lockout after 5 attempts',
      'Create and link a Workstation Hardening GPO: disable USB, enable firewall, restrict control panel',
      'Join a Windows 10 client VM to the domain and verify GPO application',
      'Test user login from the client machine and verify permissions',
    ]),
    commands: `# Install AD DS role
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools

# Promote to Domain Controller
Install-ADDSForest \`
  -DomainName "corp.lab.local" \`
  -DomainNetBiosName "CORP" \`
  -InstallDns \`
  -SafeModeAdministratorPassword (ConvertTo-SecureString "P@ssw0rd123!" -AsPlainText -Force) \`
  -Force

# Create Organizational Units
New-ADOrganizationalUnit -Name "Users" -Path "DC=corp,DC=lab,DC=local"
New-ADOrganizationalUnit -Name "IT" -Path "OU=Users,DC=corp,DC=lab,DC=local"
New-ADOrganizationalUnit -Name "Finance" -Path "OU=Users,DC=corp,DC=lab,DC=local"
New-ADOrganizationalUnit -Name "Computers" -Path "DC=corp,DC=lab,DC=local"

# Create test user
New-ADUser \`
  -Name "John Smith" \`
  -GivenName "John" \`
  -Surname "Smith" \`
  -SamAccountName "jsmith" \`
  -UserPrincipalName "jsmith@corp.lab.local" \`
  -Path "OU=IT,OU=Users,DC=corp,DC=lab,DC=local" \`
  -AccountPassword (ConvertTo-SecureString "P@ssw0rd123!" -AsPlainText -Force) \`
  -Enabled $true

# Force GPO update on client
gpupdate /force

# Verify GPO application
gpresult /r`,
    outcome: 'Successfully deployed a functional Active Directory domain with structured OUs, test users, and enforced security policies via GPO. The Windows 10 client joined the domain correctly and received all configured policies. This lab solidified understanding of AD architecture, GPO inheritance, and the relationship between DNS and AD authentication.',
  },
  {
    id: 'lab-003',
    title: 'Web Application Vulnerability Assessment with OWASP ZAP',
    objective: 'Perform a systematic vulnerability assessment of a deliberately vulnerable web application (DVWA) using OWASP ZAP, identifying and documenting OWASP Top 10 vulnerabilities.',
    tools: toolList('lab-003', ['Kali Linux', 'OWASP ZAP', 'DVWA', 'Burp Suite Community', 'Docker', 'Firefox']),
    steps: stepList('lab-003', [
      'Deploy DVWA using Docker: docker run -d -p 80:80 vulnerables/web-dvwa',
      'Configure Firefox to proxy through OWASP ZAP (localhost:8080)',
      'Run an automated spider scan to map all application endpoints',
      'Run an active scan against discovered endpoints',
      'Manually test for SQL injection in DVWA\'s vulnerable login form',
      'Test XSS vulnerabilities in the guestbook and comment fields',
      'Identify CSRF vulnerabilities using ZAP\'s CSRF tester',
      'Document all findings with CVSS scores and remediation recommendations',
    ]),
    commands: `# Deploy DVWA
docker pull vulnerables/web-dvwa
docker run -d -p 80:80 --name dvwa vulnerables/web-dvwa

# Start OWASP ZAP in daemon mode
zap.sh -daemon -host 127.0.0.1 -port 8080 -config api.key=myapikey

# ZAP CLI spider scan
zap-cli --api-key myapikey spider http://localhost/

# ZAP CLI active scan
zap-cli --api-key myapikey active-scan http://localhost/

# Generate HTML report
zap-cli --api-key myapikey report -o zap_report.html -f html

# SQL injection test (manual, educational)
# In DVWA login: username = admin'-- , password = anything
# This comments out the password check in vulnerable SQL

# Test XSS (reflected)
# In search field: <script>alert('XSS')</script>`,
    outcome: 'Identified 14 distinct vulnerabilities including 3 high-severity findings (SQL injection, stored XSS, file inclusion). The automated ZAP scan caught 8 vulnerabilities while manual testing uncovered an additional 6. This lab demonstrated why automated scanning alone is insufficient and reinforced the OWASP Top 10 framework as a practical testing checklist.',
  },
  {
    id: 'lab-004',
    title: 'Linux Server Hardening: From Default to Baseline Secure',
    objective: 'Apply a comprehensive security hardening baseline to a fresh Ubuntu 22.04 server installation following CIS Benchmark guidelines — covering user management, SSH hardening, firewall configuration, and audit logging.',
    tools: toolList('lab-004', ['Ubuntu 22.04 LTS', 'UFW Firewall', 'OpenSSH', 'Fail2ban', 'Auditd', 'Lynis']),
    steps: stepList('lab-004', [
      'Fresh install Ubuntu 22.04 LTS in VirtualBox, update all packages',
      'Create a non-root administrative user and disable direct root SSH login',
      'Generate SSH key pairs and configure SSH to use key-based auth only',
      'Configure UFW firewall: deny all inbound, allow SSH (22), HTTP (80), HTTPS (443)',
      'Install and configure Fail2ban to block repeated SSH login failures',
      'Disable unnecessary services: avahi-daemon, cups, bluetooth',
      'Configure automatic security updates',
      'Enable and configure auditd for system call logging',
      'Run Lynis security audit and review the hardening index score',
      'Document baseline configuration and create a hardening checklist',
    ]),
    commands: `# Update system
apt update && apt upgrade -y

# Create admin user
adduser bischof
usermod -aG sudo bischof

# SSH hardening - edit /etc/ssh/sshd_config
# PermitRootLogin no
# PasswordAuthentication no
# PubkeyAuthentication yes
# MaxAuthTries 3
# ClientAliveInterval 300

# Restart SSH
systemctl restart sshd

# Configure UFW
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow http
ufw allow https
ufw enable

# Install and configure Fail2ban
apt install fail2ban -y
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
# Edit jail.local: bantime = 3600, findtime = 600, maxretry = 3
systemctl enable fail2ban && systemctl start fail2ban

# Disable unnecessary services
systemctl disable avahi-daemon
systemctl disable cups
systemctl stop avahi-daemon

# Enable automatic security updates
apt install unattended-upgrades -y
dpkg-reconfigure --priority=low unattended-upgrades

# Install and run Lynis audit
apt install lynis -y
lynis audit system`,
    outcome: 'Achieved a Lynis hardening index of 78/100 (up from 58/100 on the default installation). Successfully locked down SSH to key-based authentication only, configured a restrictive firewall policy, and set up Fail2ban which blocked 3 simulated brute-force attempts during testing. This lab provided a reusable hardening checklist applicable to any new Linux server deployment.',
  },
];
