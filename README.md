# BitForger's Skills (bits)

Agent skills for Claude Code and other agents that read `SKILL.md`.

| Skill | What it does |
|---|---|
| [auth-crypto-audit](skills/auth-crypto-audit/SKILL.md) | Audits crypto, sign-in, sessions, tokens and access control against OWASP, NIST and IETF rules. Checks the change, how it affects the rest of the app, and the repo's own security promises. Writes a report; never edits code. |
| [openset-yaml](skills/openset-yaml/SKILL.md) | Turns a drafted workout plan into a `.workoutplan` file you can share, following the [openset-yaml guide](https://github.com/BitForger/openset-yaml). Asks about anything unclear, leaves out personal details, and checks the result. |

## Install

**Claude Code plugin** (updates with `/plugin marketplace update`):

```
/plugin marketplace add BitForger/skills
/plugin install bits@bitforger-skills
```

**Any agent, via the skills CLI:**

```
npx skills add BitForger/skills
```

**By hand:** clone the repo and link the skills you want into your skills folder, then `git pull` to update.

```
git clone https://github.com/BitForger/skills.git ~/src/skills
ln -s ~/src/skills/skills/auth-crypto-audit ~/.claude/skills/auth-crypto-audit
ln -s ~/src/skills/skills/openset-yaml ~/.claude/skills/openset-yaml
```

## Using auth-crypto-audit

Ask for an auth or crypto review ("is this change safe?", "audit the login code against OWASP"). The report lands in `.git/auth-crypto-audit/reports/`.

Ask it to **refresh** the rules and it fetches the latest OWASP, NIST and RFC guidance. It only adds or tightens rules; it never drops one without asking you. A refresh writes into your installed copy, so plugin updates replace it. If you want to keep your own refreshes, use the by-hand install.

`skills/auth-crypto-audit/evals/` holds test fixtures with graders (`claude plugin eval` can run them).

## Using openset-yaml

Ask to export or share a workout plan ("turn this plan into a `.workoutplan` file"). The plan can come from the chat, your notes or a file. Checking the file needs Node 18 or newer; the skill asks before it downloads the checker.

## License

MIT
