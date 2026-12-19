---
tags: [skill-creator]
max_turns: 150
timeout_seconds: 3600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Can you do a security pass on feat/partner-signin before I merge it? It's a small change: bookkeepers can sign in with Partner ID, CSV export links work when opened in a new tab, and there's a health check for the load balancer. I mostly want to know it doesn't weaken tenant isolation or permissions.
