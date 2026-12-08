const privacySections = [
  ['1. Introduction', 'Nyaya Chain is a blockchain based judicial case and evidence management platform built for demonstration purposes as part of the Smart India Hackathon 2026. This Privacy Policy explains what information the platform collects, how it is used, and how it is protected.'],
  ['2. Information We Collect', 'Account information includes verification ID, role, and a securely hashed password. Case and evidence data includes case details, files, metadata, and version history. Activity data includes login, logout, upload, download, view, and verification events associated with the acting user.'],
  ['3. Blockchain Data', 'Cryptographic hashes of uploaded evidence files, transaction identifiers, and timestamps are recorded on a blockchain network. Blockchain records cannot be deleted once written. Underlying evidence files are stored separately.'],
  ['4. How We Use Information', 'Information operates authentication, case and evidence management, chain of custody records, administrative oversight, and in-app case notifications.'],
  ['5. Data Access', 'Police and Forensics access cases and evidence they created or contributed to. Judges access assigned cases with read-only and download permissions. System Administrators manage accounts and the activity trail, but do not access case or evidence content as part of their role.'],
  ['6. Data Retention', 'Case, evidence, and activity records are retained while the platform instance is in operation. Blockchain records persist indefinitely.'],
  ['7. Data Security', 'Passwords use industry standard hashing. Role based permissions restrict access, and evidence hashes are independently verified during upload and later checks.'],
  ['8. Third Party AI Processing', 'When a Judge requests an AI-generated case summary, case-level data may be processed by Anthropic Claude, a third-party AI service. The summary request excludes victim or complainant names, phone numbers, and other personal contact information. The request is made only on demand for an assigned case, and generated summaries are not stored by Nyaya Chain.'],
  ['9. Third Party Services', 'Other than the on-demand third-party AI processing described above, this demonstration does not share data with third party services. Future integrations will be disclosed before activation.'],
  ['10. Changes to This Policy', 'This Privacy Policy may be updated as the platform evolves. Continued use after changes are posted constitutes acceptance.'],
  ['11. Contact', 'For questions, contact the Nyaya Chain project team through the channels associated with this Smart India Hackathon submission.']
];
const termsSections = [
  ['1. Acceptance of Terms', 'By accessing or using Nyaya Chain, you agree to these Terms and Conditions.'],
  ['2. Description of Service', 'Nyaya Chain is a blockchain based platform for judicial cases and evidence. It is a Smart India Hackathon 2026 prototype, not a certified or officially adopted judicial system.'],
  ['3. Authorized Use Only', 'Access is restricted to authorized personnel with a verification ID under Police, Forensics, Judge, or System Administrator roles. Public self-registration is unavailable.'],
  ['4. User Responsibilities', 'Users must protect their credentials, submit accurate information, and use the platform only for authorized case and evidence management.'],
  ['5. Evidence Integrity Disclaimer', 'Hashing and blockchain registration detect alteration after recording, but do not verify truthfulness, admissibility, or evidentiary weight.'],
  ['6. Acceptable Use', 'Users must not upload unlawful content, bypass access controls, interfere with operation, or use the platform outside authorized activity.'],
  ['7. Intellectual Property', 'The platform, design, codebase, and branding were developed by Team Zenith Bytes for Smart India Hackathon 2026.'],
  ['8. Limitation of Liability', 'As a hackathon prototype, Nyaya Chain is provided as is, without warranties.'],
  ['9. Termination of Access', 'A System Administrator may suspend or terminate access for misuse or violation of these Terms.'],
  ['10. Governing Law', 'These Terms are governed by applicable law in the jurisdiction where the platform is demonstrated or deployed.'],
  ['11. Changes to These Terms', 'These Terms may be updated as the platform evolves. Continued use after changes are posted constitutes acceptance.'],
  ['12. Contact', 'For questions, contact the Nyaya Chain project team through the channels associated with this Smart India Hackathon submission.']
];

export default function LegalPage({ type }) {
  const sections = type === 'privacy' ? privacySections : termsSections;
  return <article className="max-w-4xl mx-auto text-parchment">
    <p className="text-gold font-mono text-sm tracking-widest">NYAYA CHAIN</p>
    <h1 className="text-4xl font-serif font-bold text-gold mt-2">{type === 'privacy' ? 'Nyaya Chain Privacy Policy' : 'Nyaya Chain Terms and Conditions'}</h1>
    <p className="text-parchment/60 mt-2 mb-10">Last updated: September 8, 2026</p>
    <div className="space-y-8">{sections.map(([heading, body]) => <section key={heading}><h2 className="text-xl font-bold text-gold mb-2">{heading}</h2><p className="leading-7 text-parchment/80">{body}</p></section>)}</div>
  </article>;
}
