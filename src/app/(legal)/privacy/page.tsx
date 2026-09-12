import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: '/privacy' },
  description: 'How Recommendly collects, uses and protects your personal data.',
}

const CONTROLLER_NAME = 'Adam Pivarník'
const CONTACT_EMAIL = 'hello@rcmndly.com'

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p className="updated">Last updated: July 10, 2026</p>

      <p>
        This Privacy Policy explains how <strong>Recommendly</strong> (&quot;we&quot;, &quot;us&quot;) collects,
        uses and protects your personal data when you use rcmndly.com (the &quot;Service&quot;).
        We process personal data in accordance with the EU General Data Protection
        Regulation (GDPR) and Slovak Act No. 18/2018 Coll. on Personal Data Protection.
      </p>

      <h2>1. Data controller</h2>
      <p>
        The data controller is <strong>{CONTROLLER_NAME}</strong>, a private individual based in
        the Slovak Republic, operating the Service as a personal project. For any privacy-related
        questions or requests, contact{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. A postal correspondence address is
        available on request by email, and full business identification (IČO/DIČ) will be published
        here once the Service is operated by a registered business.
      </p>

      <h2>2. What data we collect</h2>
      <ul>
        <li><strong>Account data:</strong> email address, password (stored only as a secure hash by our authentication provider), username, display name.</li>
        <li><strong>Profile data you choose to add:</strong> profile photo, bio, country, birth date, favorite genres and titles, social media links. All of these are optional. Birth date is used only to confirm you meet the minimum age (16).</li>
        <li><strong>Content:</strong> recommendation lists you create and recommendations submitted to them (title, optional name and note of the person recommending), and any titles you add to your personal library.</li>
        <li><strong>Feedback:</strong> if you send feedback through the in-app widget, we store your message, the page you were on, and (if you provide it) your email, so we can fix issues and reply. Providing an email is optional.</li>
        <li><strong>Referrals:</strong> if you sign up through another user&rsquo;s invite link, we
        store a permanent link between your account and theirs. It is used to count how many
        people they invited, which unlocks additional shelves for them. They see the number,
        never your email address or any other detail of your account.</li>
        <li><strong>Technical data:</strong> essential authentication cookies, and IP addresses processed transiently for rate limiting and abuse prevention. We do not keep IP-based browsing logs.</li>
      </ul>
      <p>
        People who send you recommendations do not need an account. If they enter a name,
        it is stored with the recommendation; it can be any name they choose.
      </p>

      <h2>3. Why we process your data</h2>
      <ul>
        <li><strong>Providing the Service</strong> (account, lists, recommendations). Legal basis: performance of a contract (Art. 6(1)(b) GDPR).</li>
        <li><strong>Optional profile details</strong> (birth date, favorites, photo, bio). Legal basis: your consent (Art. 6(1)(a) GDPR). You can remove them at any time in Settings; that withdraws the consent.</li>
        <li><strong>Handling feedback you send</strong> and <strong>security, rate limiting and abuse prevention</strong>. Legal basis: legitimate interest (Art. 6(1)(f) GDPR) in fixing bugs and keeping the Service available and safe.</li>
        <li><strong>Referrals</strong> (linking your account to whoever invited you). Legal basis: legitimate interest (Art. 6(1)(f) GDPR) in running the invite feature the referrer chose to use. Signing up through an invite link is always optional: the same form without the link creates an ordinary account.</li>
      </ul>
      <p>We do not use your data for profiling or automated decision-making, and we do not show ads.</p>

      <h2>4. What is public</h2>
      <p>
        Your public profile (username, display name, photo, bio, favorite genres and titles,
        social links, country) and your public lists are visible to anyone with the link.
        Your birth date is <strong>never</strong> shown publicly. Recommendations
        you receive are <strong>private by default</strong>. They appear on your public
        profile only if you explicitly enable &quot;Public recs&quot; for a list, and you can turn
        that off again at any time.
      </p>
      <p>
        If you signed up through someone&rsquo;s invite link, that connection is visible to them
        only as a count of how many invitations led to a confirmed account. Your username,
        email address and profile are not surfaced to them by the referral itself.
      </p>
      <p>
        Your public profile is also listed in our sitemap, which means{' '}
        <strong>search engines such as Google can index it</strong> and people may find you
        by searching your name rather than only through a link you shared. You can switch
        this off at any time in Settings &rarr; Personal info (&quot;Show my profile in search
        engines&quot;). Turning it off asks search engines not to index the page and removes it
        from our sitemap; the profile stays reachable for anyone who has your link. Pages
        already indexed may take some time to disappear from search results, as that is up
        to the search engine.
      </p>

      <h2>5. Cookies</h2>
      <p>
        We use only <strong>strictly necessary cookies</strong>: the session cookies set by our
        authentication provider (Supabase) to keep you signed in. We use no analytics,
        advertising or tracking cookies, which is why you don&apos;t see a cookie banner.
        If this ever changes, we will update this policy and ask for consent where required.
      </p>

      <h2>6. Who we share data with</h2>
      <p>We do not sell your data. We use the following processors to run the Service:</p>
      <ul>
        <li><strong>Supabase</strong> (supabase.com): database, authentication and file storage.</li>
        <li><strong>Vercel</strong> (vercel.com): application hosting and content delivery.</li>
        <li><strong>Resend</strong> (resend.com): sends the operator a notification when you submit feedback; if you include an email address, it is part of that message.</li>
        <li><strong>Title, game and place search providers</strong> (TMDB, Apple iTunes Search, Google Books, OpenLibrary, RAWG, Wikipedia, Steam, OpenStreetMap/Photon &amp; Nominatim): only the search terms you type are sent to these services, never your identity.</li>
        <li><strong>Google Favicon service</strong>: used to display logos of stores and streaming services; your browser requests these images directly from Google.</li>
      </ul>
      <p>
        Some processors are located in the United States. Where personal data is transferred
        outside the EU/EEA, it is safeguarded by the <strong>Standard Contractual Clauses</strong>{' '}
        approved by the European Commission (Art. 46 GDPR), or by an equivalent adequacy mechanism
        where the processor is certified for one.
      </p>

      <h2>7. How long we keep your data</h2>
      <p>
        We keep your data for as long as your account exists. When you delete your account
        (Settings → Delete account), your profile, lists, received recommendations, library,
        uploaded photos and any feedback you submitted are <strong>permanently deleted
        immediately</strong>. There is no retention period or backup restoration of deleted
        accounts on our side.
      </p>
      <p>
        <strong>Inactive accounts</strong> are subject to the same deletion: if you do not sign
        in for <strong>2 years</strong>, your account and all data listed above are deleted
        automatically and permanently. This is our data-retention limit under the storage
        limitation principle (Art. 5(1)(e) GDPR): we do not keep personal data of users who
        no longer use the Service.
      </p>

      <h2>8. Your rights</h2>
      <p>Under the GDPR you have the right to:</p>
      <ul>
        <li><strong>access</strong> the personal data we hold about you (Art. 15),</li>
        <li><strong>rectify</strong> inaccurate data (Art. 16), most of it directly in Settings,</li>
        <li><strong>erase</strong> your data (Art. 17), self-service via Settings → Delete account,</li>
        <li><strong>restrict</strong> processing (Art. 18),</li>
        <li><strong>data portability</strong> (Art. 20),</li>
        <li><strong>object</strong> to processing based on legitimate interest (Art. 21),</li>
        <li><strong>withdraw consent</strong> for optional data at any time (Art. 7(3)).</li>
      </ul>
      <p>
        To exercise any of these rights, email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We will respond within one month.
      </p>
      <p>
        You also have the right to lodge a complaint with the supervisory authority:
        the <strong>Office for Personal Data Protection of the Slovak Republic</strong>{' '}
        (Úrad na ochranu osobných údajov SR), Hraničná 12, 820 07 Bratislava,{' '}
        <a href="https://dataprotection.gov.sk" target="_blank" rel="noopener noreferrer">dataprotection.gov.sk</a>,
        or with the authority in your country of residence.
      </p>

      <h2>9. Children</h2>
      <p>
        The Service is not intended for children under 16, and registration requires you to
        confirm you are at least 16 (and, if you provide a birth date, it is checked against this
        minimum). We do not knowingly collect data from children under 16; if we learn that we
        have, we will delete the account.
      </p>

      <h2>10. Security</h2>
      <p>
        Data is transmitted over encrypted connections (HTTPS), passwords are stored only as
        secure hashes, and database access is protected by row-level security so that private
        data is only readable by its owner.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We may update this policy from time to time, for example if the Service adds new
        features or changes providers. We will post the new version on this page and update
        the date above. Significant changes will be communicated by email or in the app.
      </p>
    </>
  )
}
