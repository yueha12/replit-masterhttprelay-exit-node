# MasterHttpRelay Replit Exit Node

## Files

- `package.json`
- `server.js`
- `.replit`

## Replit setup

1. Create a new Repl.
2. Choose Node.js.
3. Upload/replace these files.
4. In Shell run:

```bash
npm install
npm start
```

5. Open the web URL. The endpoint is:

```text
https://YOUR-REPLIT-URL/relay
```

## Browser GET test

Open:

```text
https://YOUR-REPLIT-URL/relay
```

Expected:

```json
{
  "ok": true,
  "service": "MasterHttpRelay Replit Exit Node",
  "method": "GET",
  "hint": "Use POST with JSON body for relay requests."
}
```

## PowerShell POST test

```powershell
$body = @{
  k = "MRAMIRVAHEDI"
  u = "https://httpbin.org/get"
  m = "GET"
  h = @{}
} | ConvertTo-Json -Depth 10

Invoke-RestMethod `
  -Uri "https://YOUR-REPLIT-URL/relay" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -TimeoutSec 90
```

Expected output has:

```text
s
h
b
```

## ChatGPT route test

```powershell
$body = @{
  k = "MRAMIRVAHEDI"
  u = "https://chatgpt.com/"
  m = "GET"
  h = @{
    "user-agent" = "Mozilla/5.0"
    "accept" = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
  }
} | ConvertTo-Json -Depth 10

Invoke-RestMethod `
  -Uri "https://YOUR-REPLIT-URL/relay" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -TimeoutSec 90
```

If `s` is `200`, it is promising.
If `s` is `403`, Replit is blocked for ChatGPT.
