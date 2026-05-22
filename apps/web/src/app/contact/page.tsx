'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone, Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await new Promise(r => setTimeout(r, 1000));
    setSubmitted(true);
  };

  return (
    <div className="min-h-[80vh] px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold font-display mb-3">Contact Us</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">Have a question, feedback, or need support? We&apos;d love to hear from you.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <Mail className="h-5 w-5 text-brand-gold mb-3" />
              <h3 className="font-semibold mb-1">Email</h3>
              <p className="text-sm text-muted-foreground">support@shivarkaa.com</p>
              <p className="text-sm text-muted-foreground">hello@shivarkaa.com</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <MapPin className="h-5 w-5 text-brand-gold mb-3" />
              <h3 className="font-semibold mb-1">Office</h3>
              <p className="text-sm text-muted-foreground">SHIVARKAA DIGITAL</p>
              <p className="text-sm text-muted-foreground">Bhubaneswar, Odisha, India</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <Phone className="h-5 w-5 text-brand-gold mb-3" />
              <h3 className="font-semibold mb-1">Phone</h3>
              <p className="text-sm text-muted-foreground">+91 98765 43210</p>
              <p className="text-sm text-muted-foreground">Mon-Fri, 9am-6pm IST</p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-2">
            {submitted ? (
              <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-10 text-center">
                <MessageSquare className="h-10 w-10 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold mb-2">Message Sent!</h2>
                <p className="text-muted-foreground">Thank you for reaching out. We&apos;ll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-8 space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Name</label>
                    <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Your name" className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50" required />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Subject</label>
                  <input type="text" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="How can we help?" className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50" required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Message</label>
                  <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Tell us more..." rows={5} className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 resize-none" required />
                </div>
                <Button type="submit" variant="gold" size="lg" className="gap-2">
                  <Send className="h-4 w-4" /> Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

