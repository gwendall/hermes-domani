# Domani installed — disabled by default

Review `plugin.json`, `mcp.json`, and `skills/domani/references/safety.md`, then:

```bash
hermes plugins enable domani
npx -y domani-cli@0.4.49 login
```

Restart Hermes. Ask it to create your free @domani.run inbox, configure your
authenticated webhook, and run the webhook test.
