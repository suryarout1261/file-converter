export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <div className="min-h-[80vh] px-4 py-16">
      <div className="mx-auto max-w-3xl prose prose-neutral dark:prose-invert">
        <h1 className="text-3xl font-bold font-display mb-2">Terms of Service</h1>
        <p className="text-muted-foreground mb-8">Last updated: May 18, 2026</p>

        <h2>1. Acceptance of Terms</h2>
        <p>By accessing and using SHIVARKAA CONVERT (&quot;the Service&quot;), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Service.</p>

        <h2>2. Description of Service</h2>
        <p>SHIVARKAA CONVERT provides AI-powered file conversion, compression, and document utility tools. The Service is available in free and premium tiers.</p>

        <h2>3. User Accounts</h2>
        <p>You are responsible for maintaining the confidentiality of your account credentials. You must provide accurate and complete information when creating an account.</p>

        <h2>4. Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Upload malicious files or attempt to exploit the Service</li>
          <li>Use the Service for illegal purposes</li>
          <li>Attempt to reverse-engineer or copy the Service</li>
          <li>Exceed rate limits or abuse the API</li>
          <li>Upload content that infringes on intellectual property rights</li>
        </ul>

        <h2>5. Free Plan Limitations</h2>
        <p>Free accounts are subject to daily conversion limits, file size restrictions (25MB), and may include advertisements. These limits may change at our discretion.</p>

        <h2>6. Premium Subscriptions</h2>
        <p>Premium subscriptions are billed monthly or annually. You may cancel at any time. Refunds are available within the first 7 days of subscription.</p>

        <h2>7. File Handling</h2>
        <p>Files uploaded to our Service are processed on secure servers and automatically deleted within 2 hours. We do not claim ownership of any content you upload.</p>

        <h2>8. Intellectual Property</h2>
        <p>The Service, including its design, code, and branding, is owned by SHIVARKAA DIGITAL. You retain all rights to the files you upload and convert.</p>

        <h2>9. Limitation of Liability</h2>
        <p>The Service is provided &quot;as is&quot; without warranties. We are not liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>

        <h2>10. Service Availability</h2>
        <p>We strive for 99.9% uptime but do not guarantee uninterrupted access. Scheduled maintenance will be communicated in advance when possible.</p>

        <h2>11. Termination</h2>
        <p>We reserve the right to suspend or terminate accounts that violate these terms. You may delete your account at any time from your profile settings.</p>

        <h2>12. Governing Law</h2>
        <p>These Terms are governed by the laws of India. Any disputes shall be resolved in the courts of Bhubaneswar, Odisha.</p>

        <h2>13. Contact</h2>
        <p>For questions about these Terms, contact us at legal@shivarkaa.com.</p>
      </div>
    </div>
  );
}

