'use client';

import { motion } from 'framer-motion';
import { Shield, Clock, Lock, Server } from 'lucide-react';

const trustItems = [
  { icon: Lock, title: '256-bit Encryption', description: 'All file transfers are protected with bank-grade SSL encryption.' },
  { icon: Clock, title: 'Auto-Delete in 2 Hours', description: 'Files are automatically deleted from our servers for your privacy.' },
  { icon: Shield, title: 'GDPR Compliant', description: 'We follow strict data protection regulations to safeguard your data.' },
  { icon: Server, title: 'Global CDN', description: 'Lightning-fast processing powered by edge servers worldwide.' },
];

export function TrustSecurity() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-display">Your Files Are Safe With Us</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Enterprise-grade security with zero compromises. Your files are encrypted, processed securely, and deleted automatically.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustItems.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center p-6"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-sapphire/10 mb-4">
                <item.icon className="h-7 w-7 text-brand-sapphire" />
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

