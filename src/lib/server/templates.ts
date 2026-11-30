import type { Template } from "./store";

/** Variables available in every template: {{name}} {{email}} {{phone}} {{company}} {{services}} {{message}} {{kind}} {{site}} {{phoneDisplay}} {{password}} */
export const TEMPLATE_VARIABLES = ["name", "email", "phone", "company", "services", "message", "kind", "site", "phoneDisplay", "password"];

export const DEFAULT_TEMPLATES: Template[] = [
  {
    id: "tpl-lead-ack",
    name: "Auto-reply to new lead",
    subject: "Thanks for contacting Nexvora Solutions, {{name}}",
    builtIn: true,
    body: `<h2 style="margin:0 0 16px;font-size:22px">Hi {{name}}, thank you for reaching out.</h2>
<p>We have received your {{kind}} and a senior member of our Lahore team is reviewing it now.</p>
<p><strong>What you asked for:</strong><br>{{services}}</p>
<p><strong>What happens next</strong></p>
<ol style="padding-left:18px"><li>We review your brief and prepare questions, if any.</li><li>We reply with next steps or a tailored proposal within 48 hours.</li></ol>
<p>In a hurry? Call or WhatsApp us on <a href="tel:+923111141995">{{phoneDisplay}}</a>.</p>
<p>Warm regards,<br>The Nexvora team</p>`,
  },
  {
    id: "tpl-lead-notify",
    name: "New lead notification (to team)",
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
    name: "Proposal follow-up",
    subject: "Your proposal from Nexvora Solutions",
    builtIn: true,
    body: `<h2 style="margin:0 0 16px;font-size:22px">Hi {{name}},</h2>
<p>Thank you for sharing your project. Based on what you told us about <strong>{{services}}</strong>, we have prepared a tailored proposal.</p>
<p>We would love to walk you through it on a short call. Reply to this email with a time that suits you, or call us on <a href="tel:+923111141995">{{phoneDisplay}}</a>.</p>
<p>Best regards,<br>The Nexvora team</p>`,
  },
  {
    id: "tpl-user-welcome",
    name: "Dashboard user welcome",
    subject: "Your Nexvora dashboard account",
    builtIn: true,
    body: `<h2 style="margin:0 0 16px;font-size:22px">Welcome, {{name}}.</h2>
<p>An account has been created for you on the Nexvora dashboard.</p>
<p><strong>Login:</strong> <a href="{{site}}/admin">{{site}}/admin</a><br><strong>Email:</strong> {{email}}<br><strong>Temporary password:</strong> {{password}}</p>
<p>Please sign in and change your password straight away.</p>`,
  },
];
