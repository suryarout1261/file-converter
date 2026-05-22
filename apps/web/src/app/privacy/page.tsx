export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <div className="min-h-[80vh] px-4 py-16">
      <div className="mx-auto max-w-3xl prose prose-neutral dark:prose-invert">
        <h1 className="text-3xl font-bold font-display mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground mb-8">Last updated: May 18, 2026</p>

        <h2>1. Information We Collect</h2>
        <p>We collect information you provide directly to us, such as when you create an account, upload files, or contact us. This includes:</p>
        <ul>
          <li>Email address and name when you register</li>
          <li>Files you upload for conversion (temporarily stored)</li>
          <li>Usage data and conversion history</li>
          <li>Payment information (processed securely by our payment provider)</li>
        </ul>

        <h2>2. How We Use Your Information</h2>
        <p>We use the information we collect to:</p>
        <ul>
          <li>Provide, maintain, and improve our services</li>
          <li>Process file conversions and deliver results</li>
          <li>Send you technical notices and support messages</li>
          <li>Detect, prevent, and address fraud and abuse</li>
        </ul>

        <h2>3. File Storage & Deletion</h2>
        <p>Your uploaded files are processed on secure servers and automatically deleted within 2 hours of conversion. We do not access, view, or share the content of your files with any third party.</p>

        <h2>4. Data Security</h2>
        <p>We implement industry-standard security measures including:</p>
        <ul>
          <li>256-bit SSL/TLS encryption for all data transfers</li>
          <li>Encrypted storage at rest</li>
          <li>Regular security audits and penetration testing</li>
          <li>SOC 2 compliant infrastructure</li>
        </ul>

        <h2>5. Cookies & Tracking</h2>
        <p>We use essential cookies for authentication and preferences. We use anonymous analytics to improve our service. You can disable non-essential cookies in your browser settings.</p>

        <h2>6. Third-Party Services</h2>
        <p>We may use third-party services for analytics, payment processing, and infrastructure. These services have their own privacy policies and are GDPR-compliant.</p>

        <h2>7. Your Rights</h2>
        <p>You have the right to:</p>
        <ul>
          <li>Access your personal data</li>
          <li>Request deletion of your account and data</li>
          <li>Export your data</li>
          <li>Opt out of marketing communications</li>
        </ul>

        <h2>8. Children&apos;s Privacy</h2>
        <p>Our service is not directed to children under 13. We do not knowingly collect personal information from children.</p>

        <h2>9. Changes to This Policy</h2>
        <p>We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page.</p>

        <h2>10. Contact Us</h2>
        <p>If you have any questions about this Privacy Policy, please contact us at privacy@shivarkaa.com.</p>
      </div>
    </div>
  );
}

