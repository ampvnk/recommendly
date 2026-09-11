import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service · Recommendly',
  alternates: { canonical: '/terms' },
  description: 'The terms that govern your use of Recommendly.',
}

const PROVIDER_NAME = 'Adam Pivarník'
const CONTACT_EMAIL = 'hello@rcmndly.com'

export default function TermsPage() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p className="updated">Last updated: July 10, 2026</p>

      <p>
        These Terms of Service (&quot;Terms&quot;) govern your use of <strong>Recommendly</strong> at
        rcmndly.com (the &quot;Service&quot;). By creating an account or using the Service you agree
        to these Terms. If you do not agree, please do not use the Service.
      </p>

      <h2>1. Who provides the Service</h2>
      <p>
        The Service is operated by <strong>{PROVIDER_NAME}</strong>, a private individual based
        in the Slovak Republic (&quot;we&quot;, &quot;us&quot;). The Service is a personal project and is not
        operated by a company.
      </p>

      <h2>2. The Service & pricing</h2>
      <p>
        Recommendly lets you create recommendation lists for movies, series, books, music, games, podcasts and places,
        share them via a link, and collect recommendations from others. The Service is currently
        provided <strong>free of charge</strong>. If paid features or advertising are ever
        introduced, we will announce it in advance; existing free functionality will not be
        retroactively charged without your explicit agreement.
      </p>

      <h2>3. Your account</h2>
      <ul>
        <li>You must be at least <strong>16 years old</strong> to use the Service.</li>
        <li>You are responsible for keeping your login credentials secure and for activity on your account.</li>
        <li>One person may not register multiple accounts for abusive purposes.</li>
        <li>Usernames are first-come, first-served; we may reclaim usernames that impersonate people or brands, infringe trademarks, or are inactive and abusive.</li>
        <li><strong>Usernames and display names must not contain</strong> vulgar, obscene, hateful, racist or otherwise offensive language, in any language or disguised spelling. This is enforced by an automated filter and by manual review.</li>
        <li>Accounts registered with an inappropriate name in breach of the rule above may be renamed or <strong>deleted without prior notice</strong>.</li>
      </ul>

      <h2>4. Your content</h2>
      <p>
        You keep all rights to the content you create (lists, notes, bio, photos). By posting it
        you grant us a non-exclusive, worldwide, royalty-free licence to host, store, display and
        transmit it solely as needed to operate the Service. This licence ends when you delete
        the content or your account. You are responsible for the content you post and for making
        sure it doesn&apos;t violate anyone&apos;s rights.
      </p>
      <p>
        Recommendations can be submitted by visitors without an account. The list owner controls
        whether received recommendations are private or shown on their public profile, and may
        delete any recommendation they receive.
      </p>

      <h2>5. Acceptable use</h2>
      <p>You must not use the Service to:</p>
      <ul>
        <li>post unlawful, hateful, harassing, sexually explicit or misleading content,</li>
        <li>spam, flood, scrape or otherwise abuse the Service or other users,</li>
        <li>impersonate another person or entity,</li>
        <li>upload malware or attempt to gain unauthorized access to the Service or its data,</li>
        <li>circumvent rate limits or security measures.</li>
      </ul>
      <p>We may remove content or suspend accounts that violate these rules.</p>
      <p>
        <strong>Reporting content.</strong> If you find a public profile, list or recommendation
        that is unlawful or breaks these rules, report it using the &quot;Report&quot; link shown on that
        page or by emailing <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We review
        reports and remove content that violates the law or these Terms.
      </p>

      <h2>6. Third-party content & services</h2>
      <p>
        Title metadata, posters and cover art come from third-party
        services (TMDB, Apple iTunes Search, Google Books, OpenLibrary, RAWG, Steam, Wikipedia, OpenStreetMap and others). We don&apos;t
        guarantee their accuracy or availability. All movie, series, book and music titles,
        artwork and trademarks belong to their respective owners.
      </p>
      <p>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </p>

      <h2>7. Availability, disclaimer & liability</h2>
      <p>
        The Service is provided <strong>&quot;as is&quot; and &quot;as available&quot;</strong>, without warranties
        of any kind, express or implied. As a free, non-commercial service we do not guarantee
        uninterrupted availability, error-free operation or preservation of data. To the maximum
        extent permitted by law, we are not liable for indirect, incidental or consequential
        damages arising from your use of the Service. Nothing in these Terms limits liability
        that cannot be limited under applicable law (including liability for intentional
        misconduct or harm caused to consumers under mandatory Slovak/EU consumer law).
      </p>

      <h2>8. Termination</h2>
      <p>
        You can stop using the Service and delete your account at any time in Settings. This
        permanently removes your data. We may suspend or terminate accounts that violate these
        Terms, with notice where reasonable. We may also discontinue the Service; in that case
        we will give reasonable advance notice so you can export what you need.
      </p>
      <p>
        <strong>Inactive accounts.</strong> If you do not sign in to your account for
        <strong> 2 years</strong>, your account is considered inactive and is{' '}
        <strong>deleted automatically</strong>, together with all associated data (profile,
        lists, received recommendations, library and badges). This deletion is permanent and
        cannot be undone. Signing in at any time resets the inactivity clock.
      </p>

      <h2>9. Changes to these Terms</h2>
      <p>
        We may update these Terms, for example when adding features or if the Service moves
        under a company. We&apos;ll post the new version here and update the date above; material
        changes will be announced in the app or by email at least 14 days in advance. Continued
        use after changes take effect means you accept the new Terms.
      </p>

      <h2>10. Governing law & contact</h2>
      <p>
        These Terms are governed by the laws of the <strong>Slovak Republic</strong>. If you are
        a consumer in the EU, mandatory consumer protection rules of your country of residence
        remain unaffected. Disputes will be resolved by the competent courts of the Slovak
        Republic unless mandatory law provides otherwise. EU consumers may also use the{' '}
        <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">
          European Online Dispute Resolution platform
        </a>.
      </p>
      <p>
        Questions about these Terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </>
  )
}
