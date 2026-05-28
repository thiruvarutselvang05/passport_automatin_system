# AppointMed — Real-Time Email OTP Setup

## Quick Setup (5 minutes)

### Step 1 — Enable 2-Step Verification
Go to: https://myaccount.google.com/signinoptions/two-step-verification  
Enable it if not already on. This is required before App Passwords work.

### Step 2 — Create an App Password
Go to: https://myaccount.google.com/apppasswords

1. Click **"Select app"** → choose **"Mail"**
2. Click **"Select device"** → choose **"Other (Custom name)"** → type `AppointMed`
3. Click **Generate**
4. Copy the **16-character password** shown (e.g. `abcd efgh ijkl mnop`)

> ⚠️ Use this App Password — NOT your regular Gmail password.  
> Regular passwords will fail with "Authentication failed".

### Step 3 — Update application.properties

Open `server/src/main/resources/application.properties` and replace:

```properties
spring.mail.username=YOUR_GMAIL@gmail.com
spring.mail.password=YOUR_16_CHAR_APP_PASSWORD
```

With your real values (remove spaces from the app password):

```properties
spring.mail.username=myemail@gmail.com
spring.mail.password=abcdefghijklmnop
```

### Step 4 — Restart the server

```bash
cd server
mvn spring-boot:run
```

---

## Verification

When the server starts successfully with email configured, you'll see:

```
[Email] ✅ Sent → user@example.com | Your AppointMed Verification Code — 482917
```

When a user registers or logs in, the OTP arrives in their inbox within seconds.

---

## Troubleshooting

| Error in console | Cause | Fix |
|---|---|---|
| `Authentication failed` | Wrong password | Use App Password, not Gmail password |
| `⚠️ EMAIL NOT CONFIGURED` | Placeholder values still in config | Fill in `spring.mail.username` and `spring.mail.password` |
| `Connection timed out` | Network/firewall blocking port 587 | Check your firewall or try port 465 with SSL |
| OTP prints to console | Email not configured | Complete steps above |

---

## Using a Different Email Provider

Change the SMTP settings in `application.properties`:

**Outlook / Hotmail:**
```properties
spring.mail.host=smtp.office365.com
spring.mail.port=587
spring.mail.username=you@outlook.com
spring.mail.password=YOUR_PASSWORD
```

**Yahoo Mail:**
```properties
spring.mail.host=smtp.mail.yahoo.com
spring.mail.port=587
spring.mail.username=you@yahoo.com
spring.mail.password=YOUR_APP_PASSWORD
```
