# Domani installed — disabled by default

Review `plugin.json`, `mcp.json`, and `skills/domani/references/safety.md`, then:

```bash
hermes plugins enable domani
npx -y domani-cli@0.4.49 login
```

Restart Hermes. Ask it to create your free @domani.run inbox and report the
address. Configure any secret-bearing webhook yourself with the CLI's
`--authorization-env` or `--api-key-env` option, then run the webhook test.
Never paste the secret into Hermes chat.
