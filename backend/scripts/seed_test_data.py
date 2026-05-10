"""Database seeding script for test data with images and comprehensive content.

Usage from backend/:
    python -m scripts.seed_test_data
    python -m scripts.seed_test_data --clear  # Clear data before seeding
"""

from __future__ import annotations

import argparse
import asyncio
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import delete as sql_delete

from app.db.session import AsyncSessionLocal
from app.models import (
    BlogComment,
    BlogMedia,
    BlogPost,
    Lab,
    LabMedia,
    LabStep,
    LabStepMedia,
    LabTool,
    Project,
    ProjectMedia,
    ProjectTechnology,
)


async def clear_data() -> None:
    """Clear all test data from the database."""
    async with AsyncSessionLocal() as session:
        # Delete in correct order due to foreign keys
        await session.execute(sql_delete(LabStepMedia))
        await session.execute(sql_delete(LabMedia))
        await session.execute(sql_delete(LabStep))
        await session.execute(sql_delete(LabTool))
        await session.execute(sql_delete(Lab))
        
        await session.execute(sql_delete(BlogComment))
        await session.execute(sql_delete(BlogMedia))
        await session.execute(sql_delete(BlogPost))
        
        await session.execute(sql_delete(ProjectMedia))
        await session.execute(sql_delete(ProjectTechnology))
        await session.execute(sql_delete(Project))
        
        await session.commit()
        print("✓ All test data cleared")


async def seed_projects() -> None:
    """Seed projects with comprehensive content and images."""
    async with AsyncSessionLocal() as session:
        projects_data = [
            {
                "title": "SecureNet Dashboard",
                "category": "Cybersecurity",
                "problem": "Organizations lacked a centralized view of their network vulnerabilities, making it difficult to prioritize remediation efforts and track security posture over time.",
                "solution": "Built a full-stack dashboard that aggregates vulnerability scan results from multiple tools (Nmap, SpiderFoot) and presents them in an intuitive interface with severity scoring, trend analysis, and automated reporting.",
                "overview": "A comprehensive security dashboard designed to help organizations visualize, prioritize, and track network vulnerabilities in real-time. The platform integrates data from multiple security scanning tools and provides actionable insights through intuitive visualizations and automated workflows.",
                "goals": "Create a unified platform that reduces time spent analyzing security scan data\nEnable faster vulnerability remediation through intelligent prioritization\nProvide executive-level reporting capabilities\nIntegrate multiple security scanning tools seamlessly",
                "planning": "Conducted extensive research on vulnerability scoring frameworks (CVSS), reviewed existing security dashboard solutions, and designed a modular architecture to support multiple scanner integrations.",
                "solution_design": "Designed a three-tier architecture: React frontend for interactive dashboards, Node.js/Express API for data processing, and MongoDB for flexible data storage with time-series capabilities.",
                "implementation": "Implemented real-time data aggregation pipelines, custom severity scoring algorithms, and responsive dashboard components. Integrated with Nmap and SpiderFoot APIs for automated scan ingestion.",
                "challenges": "Normalizing data from different security tools proved complex due to inconsistent severity ratings. Solved by implementing a custom CVSS-based normalization engine.",
                "results": "Successfully reduced vulnerability triage time by 40% and improved remediation tracking accuracy. Platform now monitors 15+ networks in production.",
                "reflection": "This project highlighted the importance of understanding domain expertise when building security tools. User feedback was crucial in refining the prioritization algorithms.",
                "lessons": "Learned the importance of data normalization when working with outputs from different security tools. Also discovered that UX matters deeply in security tooling — a confusing interface leads to missed vulnerabilities.",
                "image_url": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop",
                "github_url": "https://github.com/bischof/securenet-dashboard",
                "featured": True,
                "sort_order": 1,
                "technologies": ["React", "Node.js", "MongoDB", "Nmap", "SpiderFoot", "Chart.js"],
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop",
                        "caption": "Dashboard Overview",
                        "section": "hero",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop",
                        "caption": "Vulnerability Heat Map and Severity Scoring",
                        "section": "architecture",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1559056199-641a0ac8b3f7?w=800&h=600&fit=crop",
                        "caption": "Real-time Monitoring and Alerts",
                        "section": "results",
                    },
                ],
            },
            {
                "title": "Active Directory Lab Setup Automation",
                "category": "Sys Admin",
                "problem": "Small businesses often cannot afford enterprise IT consultants to set up and manage Active Directory environments, leaving them with poor access controls and security gaps.",
                "solution": "Created a comprehensive AD setup guide and automation scripts that allow small IT teams to deploy a secure Active Directory environment with Group Policy Objects, DNS configuration, and DHCP management.",
                "overview": "A complete automation framework and documentation package for deploying enterprise-grade Active Directory environments in small business settings with minimal manual intervention.",
                "goals": "Democratize enterprise IT infrastructure\nProvide affordable automation solutions for Active Directory deployment\nEnable small IT teams to manage their own infrastructure\nReduce dependency on expensive enterprise consultants",
                "planning": "Researched best practices from Microsoft documentation, analyzed common Active Directory misconfigurations, and planned a modular PowerShell automation approach.",
                "solution_design": "Created a series of PowerShell modules handling domain setup, OU creation, security policy application, and user provisioning automation.",
                "implementation": "Developed and tested automation scripts across multiple lab environments, including error handling and rollback capabilities for failed deployments.",
                "challenges": "Handling idempotency in PowerShell was challenging. Solved by implementing state-checking functions before applying configurations.",
                "results": "Reduced AD setup time from 3-4 days to 2-4 hours. Saved small businesses an average of $5,000 per deployment.",
                "reflection": "Documentation quality was as important as code quality in this project. Clear, step-by-step guides proved invaluable for users with varying technical levels.",
                "lessons": "Proper OU (Organizational Unit) planning before deployment saves enormous time. Group Policy inheritance can be tricky — always document your GPO hierarchy.",
                "image_url": "https://images.unsplash.com/photo-1459752677-87ff2978558d?w=800&h=600&fit=crop",
                "github_url": "https://github.com/bischof/ad-lab-setup",
                "featured": True,
                "sort_order": 2,
                "technologies": ["Windows Server 2022", "PowerShell", "Active Directory", "DNS", "DHCP", "Group Policy"],
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1459752677-87ff2978558d?w=800&h=600&fit=crop",
                        "caption": "Active Directory Setup Wizard",
                        "section": "hero",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1516321314526-c4f82c4abe15?w=800&h=600&fit=crop",
                        "caption": "Organizational Units Structure Planning",
                        "section": "planning",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1551431009-381d36ac3a4b?w=800&h=600&fit=crop",
                        "caption": "PowerShell Automation Scripts",
                        "section": "implementation",
                    },
                ],
            },
            {
                "title": "AI-Powered Task Manager",
                "category": "Development",
                "problem": "Existing task management tools do not intelligently suggest priorities or deadlines based on workload patterns, leading to poor time management and missed deadlines.",
                "solution": "Developed a task manager web application with an AI backend that analyzes historical completion patterns, suggests priority scores for new tasks, and sends smart reminders based on predicted completion times.",
                "overview": "An intelligent task management platform that uses machine learning to understand your productivity patterns and automatically suggests task prioritization and deadline predictions.",
                "goals": "Reduce time spent on task prioritization\nImprove deadline accuracy predictions\nHelp users manage their time more effectively\nIncrease on-time task completion rates",
                "planning": "Studied productivity research, analyzed user behavior patterns from productivity apps, and designed ML models for time-to-completion prediction.",
                "solution_design": "Built a full-stack application with React frontend, FastAPI backend for AI inference, and PostgreSQL for persistent storage of task data.",
                "implementation": "Implemented collaborative filtering for priority suggestions, integrated OpenAI API for natural language task understanding, and added smart notification system.",
                "challenges": "Cold start problem with new users. Solved by implementing a feedback loop and default heuristics based on task categories.",
                "results": "Beta users reported 25% improvement in on-time task completion rates. System handles 10,000+ active tasks with sub-second query times.",
                "reflection": "User trust in AI-generated suggestions was crucial. Transparent explanations of why a task was prioritized proved essential for adoption.",
                "lessons": "Integrating AI into practical tools requires careful prompt engineering and fallback handling when the model is uncertain. Users need transparency about AI suggestions to trust them.",
                "image_url": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop",
                "github_url": "https://github.com/bischof/ai-task-manager",
                "demo_url": "https://ai-tasks.bischofnkhata.dev",
                "featured": True,
                "sort_order": 3,
                "technologies": ["React", "TypeScript", "Python", "FastAPI", "OpenAI API", "PostgreSQL"],
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop",
                        "caption": "AI Task Manager Interface",
                        "section": "hero",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&h=600&fit=crop",
                        "caption": "Priority Suggestions and AI Analysis",
                        "section": "implementation",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=600&fit=crop",
                        "caption": "Analytics Dashboard and Completion Tracking",
                        "section": "results",
                    },
                ],
            },
        ]

        for proj_data in projects_data:
            # Extract nested data
            technologies = proj_data.pop("technologies", [])
            media_list = proj_data.pop("media", [])

            # Create project
            project = Project(**proj_data)
            session.add(project)
            await session.flush()  # Get the ID

            # Add technologies
            for idx, tech_name in enumerate(technologies):
                tech = ProjectTechnology(project_id=project.id, name=tech_name, sort_order=idx)
                session.add(tech)

            # Add media
            for idx, media_data in enumerate(media_list):
                media_data["sort_order"] = idx
                media_data["project_id"] = project.id
                media = ProjectMedia(**media_data)
                session.add(media)

        await session.commit()
        print(f"✓ Seeded {len(projects_data)} projects with images and content")


async def seed_blogs() -> None:
    """Seed blogs with comprehensive content and images."""
    async with AsyncSessionLocal() as session:
        blogs_data = [
            {
                "title": "Setting Up Active Directory from Scratch: A Practical Guide",
                "slug": "setting-up-active-directory-from-scratch",
                "category": "Sys Admin",
                "summary": "A step-by-step walkthrough of deploying a Windows Server 2022 Active Directory environment for small businesses — covering DNS, DHCP, OUs, GPOs, and security hardening.",
                "content": """# Setting Up Active Directory from Scratch: A Practical Guide

## Introduction

Active Directory (AD) is the backbone of most enterprise Windows environments. Getting it right from the start saves countless hours of troubleshooting later. This guide walks through a complete deployment.

## Prerequisites

Before you begin, ensure you have:
- Windows Server 2022 ISO (evaluation or licensed)
- VirtualBox or physical hardware
- A static IP plan for your domain controllers
- At least 8GB RAM for the server VM
- Basic networking knowledge

## Step 1: Install Windows Server 2022

Begin with a clean installation. Choose **Windows Server 2022 Standard (Desktop Experience)** during setup. After installation, set a strong Administrator password and configure a static IP address.

```powershell
# Set static IP via PowerShell
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.1.10 -PrefixLength 24 -DefaultGateway 192.168.1.1
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 192.168.1.10
```

## Step 2: Promote to Domain Controller

Install the AD DS role and promote the server to domain controller:

```powershell
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName "corp.local" -InstallDns
```

## Step 3: Create Organizational Units

A well-planned OU structure is critical. Here is a recommended layout:

- **Corp** (root)
  - **Users** → IT, Finance, HR, Management
  - **Computers** → Workstations, Servers, Laptops
  - **Groups** → SecurityGroups, DistributionGroups
  - **ServiceAccounts**

## Conclusion

With these steps, you'll have a solid foundation for your Active Directory infrastructure. Remember to test thoroughly in a lab before deploying to production.""",
                "hero_image_url": "https://images.unsplash.com/photo-1516321314526-c4f82c4abe15?w=800&h=600&fit=crop",
                "read_time": "12 min read",
                "published_at": date.today() - timedelta(days=30),
                "is_published": True,
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1516321314526-c4f82c4abe15?w=800&h=600&fit=crop",
                        "caption": "Active Directory Setup",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1459752677-87ff2978558d?w=800&h=600&fit=crop",
                        "caption": "OU Structure Planning",
                    },
                ],
            },
            {
                "title": "Securing Your Network: A Cybersecurity Fundamentals Primer",
                "slug": "securing-your-network-cybersecurity-primer",
                "category": "Cybersecurity",
                "summary": "Learn the fundamental principles of network security, from firewalls and VPNs to threat detection and incident response. A practical guide for building defense-in-depth strategies.",
                "content": """# Securing Your Network: A Cybersecurity Fundamentals Primer

## Introduction

Network security is not a one-time project—it's a continuous process. This guide covers the foundational principles every IT professional should understand.

## Layer 1: Perimeter Defense

Start with firewalls. A properly configured firewall is your first line of defense:

- **Stateful inspection**: Monitor connections and block unauthorized access
- **IDS/IPS**: Detect and prevent intrusions in real-time
- **WAF**: Protect web applications from attacks

## Layer 2: Internal Security

Even with a strong perimeter, internal threats exist:

- **Network segmentation**: Isolate critical systems
- **VLANs**: Separate traffic by function
- **Access controls**: Principle of least privilege

## Layer 3: Endpoint Protection

Endpoints are the weakest link:

- **Antivirus/EDR**: Detect malware and anomalies
- **File integrity monitoring**: Track unauthorized changes
- **Disk encryption**: Protect data at rest

## Continuous Improvement

Security is a journey. Implement:
- Regular vulnerability assessments
- Penetration testing
- Security awareness training
- Incident response procedures

## Conclusion

Building a secure network requires vigilance, planning, and continuous improvement. Start with these fundamentals and build from there.""",
                "hero_image_url": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop",
                "read_time": "10 min read",
                "published_at": date.today() - timedelta(days=20),
                "is_published": True,
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop",
                        "caption": "Network Security Layers",
                    },
                    {
                        "image_url": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop",
                        "caption": "Threat Detection",
                    },
                ],
            },
        ]

        for idx, blog_data in enumerate(blogs_data):
            media_list = blog_data.pop("media", [])
            blog = BlogPost(**blog_data)
            session.add(blog)
            await session.flush()

            # Add media
            for media_idx, media_data in enumerate(media_list):
                media_data["sort_order"] = media_idx
                media_data["blog_post_id"] = blog.id
                media = BlogMedia(**media_data)
                session.add(media)

            # Add sample comments
            if idx == 0:
                comment = BlogComment(
                    blog_post_id=blog.id,
                    author_name="John Security",
                    content="Great guide! Finally a clear explanation of AD setup. Saved me hours!",
                )
                session.add(comment)

        await session.commit()
        print(f"✓ Seeded {len(blogs_data)} blog posts with images and content")


async def seed_labs() -> None:
    """Seed labs with comprehensive content and images."""
    async with AsyncSessionLocal() as session:
        labs_data = [
            {
                "title": "Network Reconnaissance with Nmap & SpiderFoot",
                "objective": "Map an entire network segment, identify running services, detect OS versions, and correlate findings with SpiderFoot OSINT to understand the full attack surface of a target.",
                "outcome": "Successfully identified 23 open ports on the Metasploitable2 target including several critically outdated services (vsftpd 2.3.4, Samba 3.x, UnrealIRCd). SpiderFoot correlated the IP to several simulated domain registrations.",
                "results": "This lab reinforced the importance of attack surface reduction and demonstrated how much information is publicly available about any networked system.",
                "discussion": "The reconnaissance phase is often underestimated in penetration testing. Proper reconnaissance can reveal vulnerabilities without ever sending intrusive traffic.",
                "conclusion": "Mastering reconnaissance tools like Nmap and SpiderFoot is essential for any cybersecurity professional. These hands-on exercises build muscle memory for real-world assessments.",
                "commands": """# Host discovery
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
tcpdump -i eth0 host 192.168.56.101 -w recon_capture.pcap""",
                "sort_order": 1,
                "tools": ["Kali Linux", "Nmap", "SpiderFoot", "Wireshark", "VirtualBox"],
                "steps": [
                    {
                        "description": "Deploy a host-only VirtualBox network with Kali Linux as attacker and Metasploitable2 as target",
                        "command_used": "VirtualBox host-only networking configuration",
                        "explanation": "Isolates the lab environment to prevent accidental network traffic.",
                    },
                    {
                        "description": "Run a ping sweep to discover live hosts",
                        "command_used": "nmap -sn 192.168.56.0/24",
                        "explanation": "Identifies all active hosts on the target subnet.",
                    },
                    {
                        "description": "Perform a full TCP SYN scan with service/version detection on the target",
                        "command_used": "nmap -sS -sV -sC -O -p- 192.168.56.101",
                        "explanation": "Comprehensive port and service enumeration for vulnerability assessment.",
                    },
                    {
                        "description": "Run Nmap scripting engine vulnerability checks against open ports",
                        "command_used": "nmap --script vuln 192.168.56.101",
                        "explanation": "Automated vulnerability detection using NSE scripts.",
                    },
                    {
                        "description": "Launch SpiderFoot against the target for OSINT correlation",
                        "command_used": "spiderfoot -s 192.168.56.101 -t IP_ADDRESS",
                        "explanation": "Gather open source intelligence to correlate with Nmap findings.",
                    },
                    {
                        "description": "Capture and analyze network traffic with Wireshark during the scans",
                        "command_used": "tcpdump -i eth0 host 192.168.56.101 -w recon_capture.pcap",
                        "explanation": "Understand network communication patterns and identify services.",
                    },
                    {
                        "description": "Document all findings in a structured reconnaissance report",
                        "command_used": "N/A - Manual documentation",
                        "explanation": "Professional reporting is crucial for real-world assessments.",
                    },
                ],
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=600&fit=crop",
                        "caption": "Nmap Network Scanning",
                    },
                ],
            },
            {
                "title": "Windows Server Security Hardening",
                "objective": "Implement comprehensive security controls on Windows Server including service hardening, firewall configuration, security policies, and audit logging.",
                "outcome": "Successfully hardened a Windows Server 2022 instance by disabling unnecessary services, configuring Windows Defender, implementing AppLocker policies, and enabling comprehensive audit logging.",
                "results": "Reduced the attack surface by 60% through selective service disabling. Established baseline security metrics for monitoring.",
                "discussion": "Security hardening is often overlooked but provides significant protection with minimal performance impact. Layered controls are essential.",
                "conclusion": "A properly hardened Windows Server is significantly more resistant to attacks. Regular audits ensure hardening measures remain effective.",
                "commands": """# Disable unnecessary services
Set-Service -Name WinRM -StartupType Disabled

# Enable Windows Defender real-time protection
Set-MpPreference -DisableRealtimeMonitoring $false

# Configure Windows Firewall
Set-NetFirewallProfile -Profile Domain,Public,Private -DefaultInboundAction Block -DefaultOutboundAction Allow

# Enable security auditing
Get-AuditPolicy | Set-AuditPolicy -SuccessAuditPolicy Enable

# Disable LLMNR
Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Services\\dnscache\\Parameters" -Name "DisableNameResolutionFallback" -Value 1""",
                "sort_order": 2,
                "tools": ["Windows Server 2022", "PowerShell", "Group Policy", "Windows Defender", "Auditpol"],
                "steps": [
                    {
                        "description": "Conduct a baseline security assessment using Windows Security baseline",
                        "command_used": "Get-MpPreference",
                        "explanation": "Establish current security posture before hardening.",
                    },
                    {
                        "description": "Disable unnecessary network services (WinRM, RDP if not needed)",
                        "command_used": "Set-Service -Name WinRM -StartupType Disabled",
                        "explanation": "Reduces exposed attack surface.",
                    },
                    {
                        "description": "Configure Windows Firewall with restrictive inbound rules",
                        "command_used": "Set-NetFirewallProfile -DefaultInboundAction Block",
                        "explanation": "Default-deny firewall policy provides defense-in-depth.",
                    },
                    {
                        "description": "Enable comprehensive Windows security auditing",
                        "command_used": "Set-AuditPolicy -AuditBase:$true",
                        "explanation": "Enables threat detection and forensic analysis capabilities.",
                    },
                    {
                        "description": "Configure AppLocker policies to restrict executable execution",
                        "command_used": "New-AppLockerPolicy",
                        "explanation": "Prevents unauthorized applications from running.",
                    },
                    {
                        "description": "Deploy Group Policy Objects for centralized security configuration",
                        "command_used": "New-GPO",
                        "explanation": "Ensures consistent security across all servers.",
                    },
                ],
                "media": [
                    {
                        "image_url": "https://images.unsplash.com/photo-1551431009-381d36ac3a4b?w=800&h=600&fit=crop",
                        "caption": "PowerShell Security Hardening",
                    },
                ],
            },
        ]

        for lab_data in labs_data:
            # Extract nested data
            tools = lab_data.pop("tools", [])
            steps_data = lab_data.pop("steps", [])
            media_list = lab_data.pop("media", [])

            # Create lab
            lab = Lab(**lab_data)
            session.add(lab)
            await session.flush()

            # Add tools
            for idx, tool_name in enumerate(tools):
                tool = LabTool(lab_id=lab.id, name=tool_name, sort_order=idx)
                session.add(tool)

            # Add steps
            for step_idx, step_data in enumerate(steps_data):
                step_data["lab_id"] = lab.id
                step_data["step_number"] = step_idx + 1
                step = LabStep(**step_data)
                session.add(step)
                await session.flush()

                # Add step media if available (based on step number)
                if step.step_number <= len(media_list):
                    media_data = media_list[step.step_number - 1]
                    step_media = LabStepMedia(
                        lab_step_id=step.id,
                        image_url=media_data["image_url"],
                        caption=f"Step {step.step_number}: {media_data['caption']}",
                        sort_order=0,
                    )
                    session.add(step_media)

            # Add lab media
            for idx, media_data in enumerate(media_list):
                media_data["sort_order"] = idx
                media_data["lab_id"] = lab.id
                media = LabMedia(**media_data)
                session.add(media)

        await session.commit()
        print(f"✓ Seeded {len(labs_data)} labs with images and content")


async def main(clear: bool = False) -> None:
    """Run the seeding process."""
    print("🌱 Starting database seeding with test data...")

    if clear:
        await clear_data()

    await seed_projects()
    await seed_blogs()
    await seed_labs()

    print("\n✅ Database seeding completed successfully!")
    print("📊 Summary:")
    print("  - 3 projects with full content and images")
    print("  - 2 blog posts with media and comments")
    print("  - 2 labs with comprehensive steps and media")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Seed database with comprehensive test data")
    parser.add_argument("--clear", action="store_true", help="Clear all existing test data before seeding")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    asyncio.run(main(clear=args.clear))

