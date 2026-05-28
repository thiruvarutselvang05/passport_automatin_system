/**
 * emailTemplates.js  —  Features #201–210
 *
 * Full HTML email bodies for every automated email in the platform.
 * Each export is a function that accepts a data object and returns
 * { subject, html } ready to hand to the backend mailer (Nodemailer, SendGrid, etc.).
 *
 * Templates
 * ─────────
 * #201  welcomeEmail            – sent immediately on USER registration
 * #202  loginAlertEmail         – sent on every new login (device + browser + location)
 * #203  suspiciousLoginEmail    – sent when login from unrecognised device
 * #204  accountLockedEmail      – sent after 5 consecutive failed login attempts
 * #205  reminder7DayEmail       – 7-day before appointment reminder
 * #206  reminder24HrEmail       – 24-hour before appointment reminder with provider info
 * #207  reminder1HrEmail        – 1-hour before appointment reminder with directions link
 * #208  missedAppointmentEmail  – follow-up after a missed appointment with rebook link
 * #209  weeklyScheduleEmail     – sent every Sunday night with the coming week's schedule
 * #210  monthlyDigestEmail      – monthly appointment history digest
 */

// ─── Shared layout wrapper ────────────────────────────────────────────────────
const wrap = (accentColor = '#6366f1', bodyContent) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AppointMed</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f4f6fb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a1a2e; }
    .wrapper { max-width: 580px; margin: 32px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: ${accentColor}; padding: 32px 36px; text-align: center; }
    .header h1 { color: #fff; font-size: 22px; font-weight: 800; letter-spacing: -0.3px; margin-top: 8px; }
    .header p  { color: rgba(255,255,255,0.82); font-size: 14px; margin-top: 4px; }
    .body { padding: 32px 36px; }
    .greeting { font-size: 20px; font-weight: 700; margin-bottom: 10px; }
    .text { font-size: 15px; line-height: 1.65; color: #3d3d5c; margin-bottom: 16px; }
    .card { background: #f8f9ff; border: 1px solid #e8eaf6; border-radius: 12px; padding: 20px 22px; margin: 20px 0; }
    .card-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eceef8; font-size: 14px; }
    .card-row:last-child { border-bottom: none; }
    .card-label { color: #888; font-weight: 500; }
    .card-value { color: #1a1a2e; font-weight: 700; text-align: right; max-width: 60%; }
    .btn { display: inline-block; padding: 13px 28px; background: ${accentColor}; color: #fff !important; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; margin: 8px 4px; }
    .btn-outline { background: #fff; color: ${accentColor} !important; border: 2px solid ${accentColor}; }
    .btn-danger  { background: #ef4444; }
    .btn-center  { text-align: center; margin: 24px 0; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; background: ${accentColor}18; color: ${accentColor}; border: 1px solid ${accentColor}30; }
    .alert { padding: 14px 18px; border-radius: 10px; font-size: 14px; margin: 18px 0; line-height: 1.5; }
    .alert-warn  { background: #fffbeb; border: 1px solid #fcd34d; color: #92400e; }
    .alert-danger{ background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; }
    .alert-info  { background: #eff6ff; border: 1px solid #93c5fd; color: #1e40af; }
    .divider { height: 1px; background: #eceef8; margin: 24px 0; }
    .stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 20px 0; }
    .stat-box { text-align: center; background: #f8f9ff; border: 1px solid #e8eaf6; border-radius: 10px; padding: 14px 10px; }
    .stat-num  { font-size: 24px; font-weight: 900; color: ${accentColor}; }
    .stat-lbl  { font-size: 11px; color: #888; margin-top: 3px; }
    .footer { background: #f8f9ff; border-top: 1px solid #eceef8; padding: 24px 36px; text-align: center; }
    .footer p { font-size: 12px; color: #aaa; line-height: 1.7; }
    .footer a { color: ${accentColor}; text-decoration: none; }
    @media (max-width: 600px) {
      .body, .header, .footer { padding: 24px 20px; }
      .stat-row { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div style="font-size:42px">🏥</div>
      <h1>AppointMed</h1>
      <p>Smart Healthcare Scheduling Platform</p>
    </div>
    <div class="body">${bodyContent}</div>
    <div class="footer">
      <p>
        You received this email because you have an AppointMed account.<br/>
        <a href="{{unsubscribeUrl}}">Manage email preferences</a> &nbsp;·&nbsp;
        <a href="{{privacyUrl}}">Privacy Policy</a> &nbsp;·&nbsp;
        <a href="{{termsUrl}}">Terms of Service</a>
      </p>
      <p style="margin-top:10px">© ${new Date().getFullYear()} AppointMed · All rights reserved</p>
    </div>
  </div>
</body>
</html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// #201  Welcome Email
// ─────────────────────────────────────────────────────────────────────────────
export const welcomeEmail = ({ name, loginUrl = '{{loginUrl}}', dashboardUrl = '{{dashboardUrl}}' }) => ({
  subject: `Welcome to AppointMed, ${name}! 🎉 Your health journey starts now`,
  html: wrap('#6366f1', `
    <p class="greeting">Welcome, ${name}! 👋</p>
    <p class="text">
      Your AppointMed account is ready. You can now book appointments with top healthcare providers,
      manage your health records, and never miss a check-up again.
    </p>

    <div class="stat-row">
      <div class="stat-box"><div class="stat-num">2K+</div><div class="stat-lbl">Verified Providers</div></div>
      <div class="stat-box"><div class="stat-num">50K+</div><div class="stat-lbl">Happy Patients</div></div>
      <div class="stat-box"><div class="stat-num">99.9%</div><div class="stat-lbl">Uptime</div></div>
    </div>

    <p class="text">Here's what you can do right away:</p>
    <div class="card">
      <div class="card-row"><span class="card-label">📅 Book Appointments</span><span class="card-value">Search &amp; book instantly</span></div>
      <div class="card-row"><span class="card-label">🔔 Smart Reminders</span><span class="card-value">Email + SMS + Push</span></div>
      <div class="card-row"><span class="card-label">💊 Health Records</span><span class="card-value">Secure document vault</span></div>
      <div class="card-row"><span class="card-label">💳 Payments</span><span class="card-value">Card, UPI, wallet</span></div>
      <div class="card-row"><span class="card-label">🤝 Referrals</span><span class="card-value">Earn rewards for referrals</span></div>
    </div>

    <div class="btn-center">
      <a href="${dashboardUrl}" class="btn">Go to My Dashboard →</a>
    </div>

    <div class="alert alert-info">
      🔐 <strong>Security tip:</strong> Enable Two-Factor Authentication in Settings to protect your account.
    </div>

    <p class="text" style="font-size:13px;color:#888">
      If you didn't create this account, please <a href="{{supportUrl}}" style="color:#6366f1">contact support</a> immediately.
    </p>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #202  Login Alert Email
// ─────────────────────────────────────────────────────────────────────────────
export const loginAlertEmail = ({
  name,
  device   = 'Unknown device',
  browser  = 'Unknown browser',
  os       = 'Unknown OS',
  location = 'Unknown location',
  ip       = '0.0.0.0',
  time     = new Date().toLocaleString(),
  secureUrl = '{{secureUrl}}',
}) => ({
  subject: `New login to your AppointMed account — ${time}`,
  html: wrap('#6366f1', `
    <p class="greeting">New login detected 🔑</p>
    <p class="text">Hi ${name}, a successful login to your AppointMed account was recorded.</p>

    <div class="card">
      <div class="card-row"><span class="card-label">📱 Device</span><span class="card-value">${device}</span></div>
      <div class="card-row"><span class="card-label">🌐 Browser</span><span class="card-value">${browser}</span></div>
      <div class="card-row"><span class="card-label">💻 OS</span><span class="card-value">${os}</span></div>
      <div class="card-row"><span class="card-label">📍 Location</span><span class="card-value">${location}</span></div>
      <div class="card-row"><span class="card-label">🕐 Time</span><span class="card-value">${time}</span></div>
      <div class="card-row"><span class="card-label">🔌 IP Address</span><span class="card-value">${ip}</span></div>
    </div>

    <div class="alert alert-info">
      ✅ If this was you, no action is needed.
    </div>

    <p class="text">If you don't recognise this login, your account may be compromised.</p>

    <div class="btn-center">
      <a href="${secureUrl}" class="btn btn-danger">Secure My Account →</a>
    </div>

    <p class="text" style="font-size:13px;color:#888">
      You can manage your active sessions and log out all devices from
      <strong>Settings → Login History &amp; Sessions</strong>.
    </p>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #203  Suspicious Login Warning Email
// ─────────────────────────────────────────────────────────────────────────────
export const suspiciousLoginEmail = ({
  name,
  device   = 'Unknown device',
  location = 'Unknown location',
  time     = new Date().toLocaleString(),
  lockUrl  = '{{lockUrl}}',
  secureUrl = '{{secureUrl}}',
}) => ({
  subject: `⚠️ Suspicious login attempt on your AppointMed account`,
  html: wrap('#ef4444', `
    <p class="greeting">Suspicious login detected ⚠️</p>
    <p class="text">
      Hi ${name}, we detected a login to your AppointMed account from a device or location
      we don't recognise. For your safety, please review this activity immediately.
    </p>

    <div class="alert alert-danger">
      🚨 <strong>Unrecognised login attempt</strong><br/>
      Device: <strong>${device}</strong> &nbsp;·&nbsp; Location: <strong>${location}</strong> &nbsp;·&nbsp; Time: <strong>${time}</strong>
    </div>

    <p class="text">What you should do right now:</p>
    <div class="card">
      <div class="card-row"><span class="card-label">1️⃣</span><span class="card-value">Change your password immediately</span></div>
      <div class="card-row"><span class="card-label">2️⃣</span><span class="card-value">Enable Two-Factor Authentication</span></div>
      <div class="card-row"><span class="card-label">3️⃣</span><span class="card-value">Log out all other sessions</span></div>
      <div class="card-row"><span class="card-label">4️⃣</span><span class="card-value">Review your account activity</span></div>
    </div>

    <div class="btn-center">
      <a href="${lockUrl}"   class="btn btn-danger">Lock My Account →</a>
      <a href="${secureUrl}" class="btn btn-outline" style="margin-left:8px">Review Activity →</a>
    </div>

    <p class="text" style="font-size:13px;color:#888">
      If you were the one who logged in, you can safely ignore this email.
      Contact <a href="{{supportUrl}}" style="color:#ef4444">support</a> if you need help.
    </p>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #204  Account Locked Email
// ─────────────────────────────────────────────────────────────────────────────
export const accountLockedEmail = ({
  name,
  attempts   = 5,
  lockedUntil = '30 minutes',
  unlockUrl  = '{{unlockUrl}}',
  resetUrl   = '{{resetUrl}}',
}) => ({
  subject: `🔒 Your AppointMed account has been locked`,
  html: wrap('#f59e0b', `
    <p class="greeting">Account temporarily locked 🔒</p>
    <p class="text">
      Hi ${name}, your AppointMed account has been locked after
      <strong>${attempts} consecutive failed login attempts</strong>.
      This is an automatic security measure to protect your account.
    </p>

    <div class="alert alert-warn">
      ⏱ Your account will automatically unlock in <strong>${lockedUntil}</strong>.
    </div>

    <div class="card">
      <div class="card-row"><span class="card-label">🔒 Status</span><span class="card-value">Locked</span></div>
      <div class="card-row"><span class="card-label">❌ Failed Attempts</span><span class="card-value">${attempts}</span></div>
      <div class="card-row"><span class="card-label">⏱ Auto-unlock in</span><span class="card-value">${lockedUntil}</span></div>
    </div>

    <p class="text">You have two options:</p>

    <div class="btn-center">
      <a href="${unlockUrl}" class="btn">Wait &amp; Unlock Automatically →</a><br/>
      <a href="${resetUrl}"  class="btn btn-outline" style="margin-top:10px;display:inline-block">Reset Password Now →</a>
    </div>

    <div class="alert alert-danger">
      🚨 If you did <strong>not</strong> attempt these logins, someone may be trying to access your account.
      <a href="{{supportUrl}}" style="color:#991b1b;font-weight:700">Contact support immediately →</a>
    </div>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #205  7-Day Appointment Reminder
// ─────────────────────────────────────────────────────────────────────────────
export const reminder7DayEmail = ({
  name,
  providerName,
  providerSpecialization,
  date,
  time,
  location,
  price,
  appointmentId,
  rescheduleUrl = '{{rescheduleUrl}}',
  cancelUrl     = '{{cancelUrl}}',
  calendarUrl   = '{{calendarUrl}}',
}) => ({
  subject: `📅 Reminder: Appointment with ${providerName} in 7 days — ${date}`,
  html: wrap('#6366f1', `
    <p class="greeting">Your appointment is in 7 days 📅</p>
    <p class="text">
      Hi ${name}, this is a friendly reminder that you have an appointment coming up next week.
      Make sure your calendar is clear!
    </p>

    <div class="card">
      <div class="card-row"><span class="card-label">👨‍⚕️ Provider</span><span class="card-value">${providerName}</span></div>
      <div class="card-row"><span class="card-label">🏥 Specialization</span><span class="card-value">${providerSpecialization}</span></div>
      <div class="card-row"><span class="card-label">📅 Date</span><span class="card-value">${date}</span></div>
      <div class="card-row"><span class="card-label">⏰ Time</span><span class="card-value">${time}</span></div>
      <div class="card-row"><span class="card-label">📍 Location</span><span class="card-value">${location}</span></div>
      <div class="card-row"><span class="card-label">💰 Fee</span><span class="card-value">${price}</span></div>
      <div class="card-row"><span class="card-label">🔖 Booking ID</span><span class="card-value">${appointmentId}</span></div>
    </div>

    <p class="text">Need to make changes? You can reschedule or cancel up to 24 hours before your appointment for free.</p>

    <div class="btn-center">
      <a href="${calendarUrl}"   class="btn">Add to Calendar 📅</a>
      <a href="${rescheduleUrl}" class="btn btn-outline" style="margin-left:8px">Reschedule</a>
    </div>

    <div class="alert alert-warn">
      ⚠️ Cancellations within 24 hours of the appointment may incur a late cancellation fee.
    </div>

    <div class="btn-center">
      <a href="${cancelUrl}" style="font-size:13px;color:#ef4444;text-decoration:none;">Cancel appointment →</a>
    </div>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #206  24-Hour Appointment Reminder
// ─────────────────────────────────────────────────────────────────────────────
export const reminder24HrEmail = ({
  name,
  providerName,
  providerSpecialization,
  providerPhone,
  providerPhoto,
  date,
  time,
  location,
  appointmentId,
  notes,
  rescheduleUrl = '{{rescheduleUrl}}',
}) => ({
  subject: `⏰ Tomorrow: Appointment with ${providerName} at ${time}`,
  html: wrap('#10b981', `
    <p class="greeting">Your appointment is tomorrow ⏰</p>
    <p class="text">
      Hi ${name}, just a reminder — you have an appointment with
      <strong>${providerName}</strong> tomorrow at <strong>${time}</strong>.
    </p>

    ${providerPhoto ? `<div style="text-align:center;margin:16px 0"><img src="${providerPhoto}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid #10b981" alt="${providerName}"/></div>` : ''}

    <div class="card">
      <div class="card-row"><span class="card-label">👨‍⚕️ Provider</span><span class="card-value">${providerName}</span></div>
      <div class="card-row"><span class="card-label">🏥 Specialization</span><span class="card-value">${providerSpecialization}</span></div>
      <div class="card-row"><span class="card-label">📞 Provider Contact</span><span class="card-value">${providerPhone || 'Via app chat'}</span></div>
      <div class="card-row"><span class="card-label">📅 Date</span><span class="card-value">${date}</span></div>
      <div class="card-row"><span class="card-label">⏰ Time</span><span class="card-value">${time}</span></div>
      <div class="card-row"><span class="card-label">📍 Location</span><span class="card-value">${location}</span></div>
      <div class="card-row"><span class="card-label">🔖 Booking ID</span><span class="card-value">${appointmentId}</span></div>
      ${notes ? `<div class="card-row"><span class="card-label">📝 Your Notes</span><span class="card-value">${notes}</span></div>` : ''}
    </div>

    <div class="alert alert-info">
      📋 <strong>Checklist for tomorrow:</strong><br/>
      ✅ Bring a valid photo ID &nbsp;·&nbsp; ✅ Bring your insurance card<br/>
      ✅ Bring previous test reports if any &nbsp;·&nbsp; ✅ Arrive 5–10 min early
    </div>

    <div class="btn-center">
      <a href="${rescheduleUrl}" class="btn btn-outline">Need to Reschedule?</a>
    </div>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #207  1-Hour Appointment Reminder
// ─────────────────────────────────────────────────────────────────────────────
export const reminder1HrEmail = ({
  name,
  providerName,
  time,
  location,
  directionsUrl = '{{directionsUrl}}',
  appointmentId,
  videoLink,
}) => ({
  subject: `🚨 Starting in 1 hour: Appointment with ${providerName} at ${time}`,
  html: wrap('#f59e0b', `
    <p class="greeting">Your appointment starts in 1 hour 🚨</p>
    <p class="text">
      Hi ${name}, your appointment with <strong>${providerName}</strong> is starting
      very soon at <strong>${time}</strong>. Time to get ready!
    </p>

    <div class="card">
      <div class="card-row"><span class="card-label">⏰ Time</span><span class="card-value">${time}</span></div>
      <div class="card-row"><span class="card-label">📍 Location</span><span class="card-value">${location}</span></div>
      <div class="card-row"><span class="card-label">🔖 Booking ID</span><span class="card-value">${appointmentId}</span></div>
    </div>

    ${videoLink ? `
    <div class="alert alert-info">
      📹 <strong>Video Consultation:</strong> This is an online appointment.<br/>
      <a href="${videoLink}" style="color:#1e40af;font-weight:700">Join video call now →</a>
    </div>` : `
    <div class="btn-center">
      <a href="${directionsUrl}" class="btn">📍 Get Directions →</a>
    </div>`}

    <div class="alert alert-warn">
      ⚡ <strong>Leave now</strong> if travelling to the clinic. Allow extra time for parking and check-in.
    </div>

    <p class="text" style="font-size:13px;color:#888;text-align:center;">
      Running late? Call the clinic directly or message your provider through the app.
    </p>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #208  Missed Appointment Follow-up
// ─────────────────────────────────────────────────────────────────────────────
export const missedAppointmentEmail = ({
  name,
  providerName,
  date,
  time,
  rebookUrl     = '{{rebookUrl}}',
  providerUrl   = '{{providerUrl}}',
  penalty,
}) => ({
  subject: `😔 You missed your appointment with ${providerName} — Rebook now`,
  html: wrap('#ef4444', `
    <p class="greeting">We missed you today 😔</p>
    <p class="text">
      Hi ${name}, it looks like you missed your appointment with
      <strong>${providerName}</strong> on <strong>${date}</strong> at <strong>${time}</strong>.
      We hope everything is okay!
    </p>

    ${penalty ? `
    <div class="alert alert-danger">
      💳 <strong>No-show penalty applied:</strong> ${penalty} has been deducted from your account
      per our cancellation policy.
    </div>` : ''}

    <p class="text">
      Don't worry — you can easily rebook with the same provider or find another available slot.
    </p>

    <div class="btn-center">
      <a href="${rebookUrl}"   class="btn">📅 Rebook Same Provider →</a>
      <a href="${providerUrl}" class="btn btn-outline" style="margin-left:8px">View Other Slots</a>
    </div>

    <div class="card">
      <div class="card-row"><span class="card-label">👨‍⚕️ Missed appointment with</span><span class="card-value">${providerName}</span></div>
      <div class="card-row"><span class="card-label">📅 Was scheduled for</span><span class="card-value">${date} at ${time}</span></div>
    </div>

    <div class="alert alert-info">
      💡 <strong>Tip:</strong> Enable SMS reminders in your notification settings so you never miss an appointment again.
    </div>
  `),
});

// ─────────────────────────────────────────────────────────────────────────────
// #209  Weekly Schedule Summary (sent every Sunday night)
// ─────────────────────────────────────────────────────────────────────────────
export const weeklyScheduleEmail = ({
  name,
  weekLabel = 'This Week',
  appointments = [],  // array of { date, time, providerName, specialization, location, status }
  dashboardUrl  = '{{dashboardUrl}}',
  bookUrl       = '{{bookUrl}}',
}) => {
  const apptRows = appointments.length === 0
    ? `<p style="color:#888;text-align:center;padding:16px">No appointments scheduled this week.</p>`
    : appointments.map((a, i) => `
        <div style="padding:14px 0;border-bottom:1px solid #eceef8;display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <div style="font-weight:700;font-size:14px;margin-bottom:3px">${a.providerName}</div>
            <div style="font-size:12px;color:#888">${a.specialization} &nbsp;·&nbsp; ${a.location}</div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:700;font-size:14px">${a.date}</div>
            <div style="font-size:12px;color:#888">${a.time}</div>
            <span style="font-size:11px;font-weight:700;color:${a.status==='CONFIRMED'?'#10b981':'#f59e0b'}">${a.status}</span>
          </div>
        </div>
      `).join('');

  return {
    subject: `📅 Your AppointMed schedule for ${weekLabel}`,
    html: wrap('#6366f1', `
      <p class="greeting">Your week ahead 📅</p>
      <p class="text">
        Hi ${name}, here's a summary of your upcoming appointments for <strong>${weekLabel}</strong>.
      </p>

      <div class="card">
        <div class="card-row" style="font-size:12px;font-weight:700;text-transform:uppercase;color:#888;padding-bottom:10px;border-bottom:2px solid #e8eaf6">
          <span>Appointment</span><span>Date &amp; Time</span>
        </div>
        ${apptRows}
      </div>

      ${appointments.length === 0 ? `
      <div class="btn-center">
        <a href="${bookUrl}" class="btn">Book an Appointment →</a>
      </div>` : `
      <div class="btn-center">
        <a href="${dashboardUrl}" class="btn">View Full Calendar →</a>
      </div>`}

      <div class="alert alert-info">
        💡 Enable 1-hour reminders in your notification settings to get a last-minute nudge before each appointment.
      </div>
    `),
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// #210  Monthly Appointment History Digest
// ─────────────────────────────────────────────────────────────────────────────
export const monthlyDigestEmail = ({
  name,
  monthLabel = 'Last Month',
  stats = { total: 0, completed: 0, cancelled: 0, noShow: 0, totalSpend: '₹0' },
  topProviders  = [],   // [{ name, specialization, count }]
  appointments  = [],   // completed appointments
  healthScore   = 0,
  streakDays    = 0,
  dashboardUrl  = '{{dashboardUrl}}',
  bookUrl       = '{{bookUrl}}',
}) => {
  const providerRows = topProviders.map(p => `
    <div class="card-row">
      <span class="card-label">👨‍⚕️ ${p.name} <span style="font-size:11px;color:#aaa">(${p.specialization})</span></span>
      <span class="card-value">${p.count} visit${p.count > 1 ? 's' : ''}</span>
    </div>
  `).join('');

  const apptList = appointments.slice(0, 5).map(a => `
    <div style="padding:10px 0;border-bottom:1px solid #eceef8;font-size:13px;display:flex;justify-content:space-between">
      <span>${a.date} · <strong>${a.providerName}</strong></span>
      <span style="color:#10b981;font-weight:700">✅ ${a.status}</span>
    </div>
  `).join('');

  return {
    subject: `📊 Your AppointMed health summary for ${monthLabel}`,
    html: wrap('#8b5cf6', `
      <p class="greeting">Your monthly health report 📊</p>
      <p class="text">
        Hi ${name}, here's a look at how your health journey went in <strong>${monthLabel}</strong>.
        Great job staying on top of your health!
      </p>

      <div class="stat-row">
        <div class="stat-box"><div class="stat-num">${stats.completed}</div><div class="stat-lbl">Completed</div></div>
        <div class="stat-box"><div class="stat-num">${streakDays}d</div><div class="stat-lbl">Best Streak</div></div>
        <div class="stat-box"><div class="stat-num">${healthScore}%</div><div class="stat-lbl">Health Score</div></div>
      </div>

      <div class="card">
        <div class="card-row"><span class="card-label">📅 Total Appointments</span><span class="card-value">${stats.total}</span></div>
        <div class="card-row"><span class="card-label">✅ Completed</span><span class="card-value">${stats.completed}</span></div>
        <div class="card-row"><span class="card-label">❌ Cancelled</span><span class="card-value">${stats.cancelled}</span></div>
        <div class="card-row"><span class="card-label">😔 No-shows</span><span class="card-value">${stats.noShow}</span></div>
        <div class="card-row"><span class="card-label">💰 Total Spent</span><span class="card-value">${stats.totalSpend}</span></div>
      </div>

      ${topProviders.length > 0 ? `
      <h4 style="margin:20px 0 10px;font-size:14px">🏥 Your Most Visited Providers</h4>
      <div class="card">${providerRows}</div>` : ''}

      ${appointments.length > 0 ? `
      <h4 style="margin:20px 0 10px;font-size:14px">📋 Recent Completed Appointments</h4>
      <div class="card">${apptList}</div>` : ''}

      ${stats.completed === 0 ? `
      <div class="alert alert-warn">
        📌 You had no completed appointments last month. Regular check-ups are key to good health!
      </div>
      <div class="btn-center">
        <a href="${bookUrl}" class="btn">Book an Appointment →</a>
      </div>` : `
      <div class="btn-center">
        <a href="${dashboardUrl}" class="btn">View Full History →</a>
      </div>`}

      <div class="alert alert-info">
        💡 Share AppointMed with a friend and earn reward points through our referral programme.
      </div>
    `),
  };
};

// ─── Convenience re-export ────────────────────────────────────────────────────
export const EMAIL_TYPES = {
  WELCOME:          'email-welcome',
  LOGIN_ALERT:      'email-login-alert',
  SUSPICIOUS_LOGIN: 'email-suspicious-login',
  ACCOUNT_LOCKED:   'email-account-locked',
  REMINDER_7DAY:    'email-reminder-7day',
  REMINDER_24HR:    'email-reminder-24hr',
  REMINDER_1HR:     'email-reminder-1hr',
  MISSED:           'email-missed',
  WEEKLY_DIGEST:    'email-weekly-digest',
  MONTHLY_DIGEST:   'email-monthly-digest',
};

export default {
  welcomeEmail,
  loginAlertEmail,
  suspiciousLoginEmail,
  accountLockedEmail,
  reminder7DayEmail,
  reminder24HrEmail,
  reminder1HrEmail,
  missedAppointmentEmail,
  weeklyScheduleEmail,
  monthlyDigestEmail,
  EMAIL_TYPES,
};
