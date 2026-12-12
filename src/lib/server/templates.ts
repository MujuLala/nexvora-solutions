import type { Template } from "./store";

/**
 * Variables available in every template:
 * {{name}} {{firstName}} {{email}} {{phone}} {{company}} {{services}} {{message}} {{kind}} {{site}} {{phoneDisplay}} {{password}}
 * A template may start with <!--preheader: text--> to set the grey preview line shown next to the subject in the inbox.
 *
 * Written to land in the inbox: plain wording, a person's name, no hype words or exclamation marks, one clear action.
 */
export const TEMPLATE_VARIABLES = ["name", "firstName", "email", "phone", "company", "services", "message", "kind", "site", "phoneDisplay", "password"];

const H = 'style="margin:0 0 18px;font-size:24px;line-height:1.3;font-weight:700;color:#0a0a0a;letter-spacing:-0.3px"';
const H3 = 'style="margin:26px 0 8px;font-size:15px;font-weight:700;color:#0a0a0a"';
const P = 'style="margin:0 0 14px"';
const BTN = 'style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 26px;border-radius:999px"';
const BOX = 'style="background:#f6f6f4;border-radius:12px;padding:16px 18px;margin:18px 0"';
const SIGN = `<p style="margin:26px 0 0">Warm regards,<br><strong>Mujahid H. &amp; Ahmed Meer</strong><br><span style="color:#6b6b70">Nexvora Solutions</span></p>`;

export const DEFAULT_TEMPLATES: Template[] = [
  {
    id: "tpl-lead-ack-v2",
    name: "Auto-reply to new lead",
    subject: "We got your {{kind}}, {{firstName}}",
    builtIn: true,
    body: `<!--preheader: A senior member of our team is reading it now. Here is what happens next.-->
<h1 ${H}>Hi {{firstName}},</h1>
<p ${P}>Thanks for getting in touch. Your {{kind}} reached us and a senior member of our team is reading it now. You will be speaking with the people who actually build your project.</p>
<div ${BOX}>
<p style="margin:0 0 4px;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;color:#6b6b70">What you sent us</p>
<p style="margin:0 0 6px"><strong>Interested in:</strong> {{services}}</p>
<p style="margin:0"><strong>Your message:</strong> {{message}}</p>
</div>
<h3 ${H3}>What happens next</h3>
<ol style="margin:0 0 18px;padding-left:20px"><li style="margin-bottom:6px">We read your brief and note any questions.</li><li style="margin-bottom:6px">We reply within one working day, with questions or next steps.</li><li>If it helps, we set up a short call and then send a tailored proposal.</li></ol>
<p ${P}>Want to add something? Just reply to this email, it comes straight to us. You can also call or WhatsApp <a href="tel:+923111141995" style="color:#0a0a0a">{{phoneDisplay}}</a>.</p>
<p style="margin:22px 0 0"><a href="mailto:hello@nexvorasolutions.tech?subject=Re:%20my%20message" ${BTN}>Reply to our team</a></p>
${SIGN}`,
  },
  {
    id: "tpl-lead-notify-v2",
    name: "New lead notification (to team)",
    subject: "New {{kind}} from {{name}}",
    builtIn: true,
    body: `<!--preheader: {{name}} · {{services}}-->
<h1 ${H}>New {{kind}}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:15px">
<tr><td style="padding:10px 0;color:#6b6b70;width:110px;vertical-align:top">Name</td><td style="padding:10px 0"><strong>{{name}}</strong></td></tr>
<tr><td style="padding:10px 0;color:#6b6b70;vertical-align:top">Email</td><td style="padding:10px 0"><a href="mailto:{{email}}" style="color:#0a0a0a">{{email}}</a></td></tr>
<tr><td style="padding:10px 0;color:#6b6b70;vertical-align:top">Phone</td><td style="padding:10px 0">{{phone}}</td></tr>
<tr><td style="padding:10px 0;color:#6b6b70;vertical-align:top">Company</td><td style="padding:10px 0">{{company}}</td></tr>
<tr><td style="padding:10px 0;color:#6b6b70;vertical-align:top">Services</td><td style="padding:10px 0">{{services}}</td></tr>
</table>
<div ${BOX}><p style="margin:0 0 4px;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;color:#6b6b70">Message</p><p style="margin:0">{{message}}</p></div>
<p style="margin:22px 0 0"><a href="mailto:{{email}}?subject=Re:%20your%20message%20to%20Nexvora" ${BTN}>Reply to {{firstName}}</a></p>
<p style="margin:18px 0 0;color:#6b6b70;font-size:13px">Open the dashboard to update the lead status or send a template.</p>`,
  },
  {
    id: "tpl-proposal-v2",
    name: "Proposal follow-up",
    subject: "Your proposal from Nexvora Solutions, {{firstName}}",
    builtIn: true,
    body: `<!--preheader: We prepared a proposal for your project. Let's walk through it on a short call.-->
<h1 ${H}>Hi {{firstName}},</h1>
<p ${P}>Thank you for sharing your project with us. Based on what you told us about <strong>{{services}}</strong>, we have prepared a tailored proposal.</p>
<p ${P}>The quickest way to go through it is a short call, so we can answer questions and adjust the scope together. Reply to this email with a time that suits you, or call <a href="tel:+923111141995" style="color:#0a0a0a">{{phoneDisplay}}</a>.</p>
<p style="margin:22px 0 0"><a href="mailto:hello@nexvorasolutions.tech?subject=Proposal%20call" ${BTN}>Suggest a time</a></p>
${SIGN}`,
  },
  {
    id: "tpl-followup",
    name: "Gentle follow-up (no reply yet)",
    subject: "Following up on your {{kind}}",
    builtIn: true,
    body: `<!--preheader: A quick check-in, no pressure. We are happy to help whenever you are ready.-->
<h1 ${H}>Hi {{firstName}},</h1>
<p ${P}>I wanted to check in on the {{kind}} you sent us about <strong>{{services}}</strong>. We have not heard back, so I am not sure it reached you.</p>
<p ${P}>If the plan changed, that is completely fine. If you are still interested, reply with a line or two and we will pick it up from there. If a call is easier, <a href="tel:+923111141995" style="color:#0a0a0a">{{phoneDisplay}}</a> works any weekday.</p>
${SIGN}`,
  },
  {
    id: "tpl-kickoff",
    name: "Project kickoff",
    subject: "Welcome aboard, {{firstName}}: your project kickoff",
    builtIn: true,
    body: `<!--preheader: What we need from you to start, and what you can expect from us.-->
<h1 ${H}>Welcome aboard, {{firstName}}.</h1>
<p ${P}>We are glad to start working with you on <strong>{{services}}</strong>. Here is how the first week will go.</p>
<h3 ${H3}>What we need from you</h3>
<ul style="margin:0 0 14px;padding-left:20px"><li style="margin-bottom:6px">Your logo and brand colours, if you have them.</li><li style="margin-bottom:6px">Any text, photos or examples you like.</li><li>One person on your side who can approve work quickly.</li></ul>
<h3 ${H3}>What you can expect from us</h3>
<ul style="margin:0 0 14px;padding-left:20px"><li style="margin-bottom:6px">A written plan and timeline in the first two days.</li><li style="margin-bottom:6px">A progress update every week, in plain language.</li><li>A direct line to the people building your project.</li></ul>
<p ${P}>Reply to this email with anything you have ready, and we will take it from there.</p>
${SIGN}`,
  },
  {
    id: "tpl-user-welcome",
    name: "Dashboard user welcome",
    subject: "Your Nexvora dashboard account",
    builtIn: true,
    body: `<!--preheader: Your login details for the Nexvora dashboard.-->
<h1 ${H}>Welcome, {{name}}.</h1>
<p ${P}>An account has been created for you on the Nexvora dashboard.</p>
<div ${BOX}><p style="margin:0 0 6px"><strong>Login:</strong> <a href="{{site}}/admin" style="color:#0a0a0a">{{site}}/admin</a></p><p style="margin:0 0 6px"><strong>Email:</strong> {{email}}</p><p style="margin:0"><strong>Temporary password:</strong> {{password}}</p></div>
<p ${P}>Please sign in and change your password straight away.</p>`,
  },
  {
    id: "tpl-lead-ack",
    name: "Auto-reply to new lead (classic)",
    subject: "Thanks for contacting Nexvora Solutions, {{name}}",
    builtIn: true,
    body: `<h2 style="margin:0 0 16px;font-size:22px">Hi {{name}}, thank you for reaching out.</h2>
<p>We have received your {{kind}} and a senior member of our team is reviewing it now.</p>
<p><strong>What you asked for:</strong><br>{{services}}</p>
<p><strong>What happens next</strong></p>
<ol style="padding-left:18px"><li>We review your brief and prepare questions, if any.</li><li>We reply with next steps or a tailored proposal within 48 hours.</li></ol>
<p>In a hurry? Call or WhatsApp us on <a href="tel:+923111141995">{{phoneDisplay}}</a>.</p>
<p>Warm regards,<br>The Nexvora team</p>`,
  },
  {
    id: "tpl-lead-notify",
    name: "New lead notification (classic)",
    subject: "New {{kind}} from {{name}}",
    builtIn: true,
    body: `<h2 style="margin:0 0 16px;font-size:22px">New {{kind}}</h2>
<table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:15px">
<tr><td><strong>Name</strong></td><td>{{name}}</td></tr>
<tr><td><strong>Email</strong></td><td><a href="mailto:{{email}}">{{email}}</a></td></tr>
<tr><td><strong>Phone</strong></td><td>{{phone}}</td></tr>
<tr><td><strong>Company</strong></td><td>{{company}}</td></tr>
<tr><td><strong>Services</strong></td><td>{{services}}</td></tr>
<tr><td valign="top"><strong>Message</strong></td><td>{{message}}</td></tr>
</table>
<p style="margin-top:16px">Open the dashboard to update the lead status or reply with a template.</p>`,
  },
  {
    id: "tpl-proposal",
    name: "Proposal follow-up (classic)",
    subject: "Your proposal from Nexvora Solutions",
    builtIn: true,
    body: `<h2 style="margin:0 0 16px;font-size:22px">Hi {{name}},</h2>
<p>Thank you for sharing your project. Based on what you told us about <strong>{{services}}</strong>, we have prepared a tailored proposal.</p>
<p>We would love to walk you through it on a short call. Reply to this email with a time that suits you, or call us on <a href="tel:+923111141995">{{phoneDisplay}}</a>.</p>
<p>Best regards,<br>The Nexvora team</p>`,
  },
];
