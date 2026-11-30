"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { Line } from "./Line";
import { ContactForm } from "./ContactForm";
import { useSite } from "./ContentProvider";

export function ContactDetails() {
  const { business } = useSite();
  return (
    <ul data-stagger className="space-y-3">
      {[
        { Icon: MapPin, label: "Head office", value: business.address.split("\n").join(", "), href: undefined },
        { Icon: Phone, label: "Call or WhatsApp", value: business.phoneDisplay, href: `tel:${business.phone}` },
        { Icon: Mail, label: "Email", value: business.email, href: `mailto:${business.email}` },
      ].map(({ Icon, label, value, href }) => {
        const inner = (
          <>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-graphite">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="mono-label block">{label}</span>
              <span className="text-lg font-medium">{value}</span>
            </span>
          </>
        );
        const cls = "flex items-center gap-4 rounded-[1.5rem] bg-charcoal p-4 pr-6 transition-colors";
        return (
          <li key={label}>
            {href ? (
              <a href={href} className={`${cls} hover:bg-graphite hover:[&_svg]:text-primary`}>
                {inner}
              </a>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      data-shape="logo"
      data-face="true"
      data-x="0"
      data-y="0"
      data-scale="1.1"
      data-opacity="0.22"
      className="relative px-5 py-16 md:px-10 md:py-24"
    >
      <div className="relative z-10 mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 data-lines className="display-lg">
            <Line>
              <span className="text-muted-foreground">Have something big</span>
            </Line>
            <Line>
              <span className="text-muted-foreground">in mind?</span> Let's
            </Line>
            <Line>
              <span className="accent">build it.</span>
            </Line>
          </h2>
          <p data-fade className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Tell us what you are planning. A senior member of our Lahore team replies within one working day.
          </p>
          <div className="mt-10">
            <ContactDetails />
          </div>
        </div>
        <div data-fade className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
