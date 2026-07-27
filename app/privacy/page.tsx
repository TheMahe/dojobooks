import type { Metadata } from "next";
import { LegalContact } from "@/components/LegalContact";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How DojoBooks handles account, session, review, and technical information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information DojoBooks handles, why it is used, and the choices available to visitors and reviewers."
    >
      <LegalSection title="Information we handle">
        <p>
          You can browse the library without creating an account. If you sign in
          with Discord, Discord provides account information needed for
          authentication, such as your account identifier, display name, profile
          image, and any profile data included in the approved OAuth scope.
        </p>
        <p>
          When you submit a review, we store its rating, text, timestamps, the
          reviewed book, and the account identifier needed to associate the review
          with you. The hosting provider may also process ordinary server logs such
          as IP addresses, request paths, timestamps, and browser information for
          security and reliability.
        </p>
      </LegalSection>

      <LegalSection title="How information is used">
        <p>
          Information is used to provide sign-in, prevent duplicate reviews,
          display and edit your reviews, calculate community ratings, protect the
          service, diagnose errors, and comply with applicable obligations.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and sessions">
        <p>
          DojoBooks uses essential authentication and session cookies when you sign
          in. These cookies are required for account features. The current site does
          not use advertising cookies or third-party analytics.
        </p>
      </LegalSection>

      <LegalSection title="Service providers and external links">
        <p>
          Discord processes authentication under its own privacy terms. Hosting and
          infrastructure providers process data needed to operate the site.
          Following links to Amazon, YouTube, ChessDojo, Discord, or another
          external service takes you to that service, whose own privacy policy
          applies.
        </p>
      </LegalSection>

      <LegalSection title="Retention and choices">
        <p>
          Account and review data is kept while needed to operate the service,
          resolve disputes, protect the community, or meet legal obligations. You
          may request access, correction, or deletion of your account-related data
          by contacting <LegalContact />. Reviews may be removed when reasonably
          necessary for moderation, legal, or security reasons.
        </p>
      </LegalSection>

      <LegalSection title="Security and children">
        <p>
          Reasonable technical and organizational safeguards are used, but no
          online service can guarantee absolute security. DojoBooks is not directed
          to children under 13, and the site operator does not knowingly solicit
          personal information from them.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          This policy may be updated as the service changes. Material revisions
          will be reflected by updating the effective date. Questions or privacy
          requests can be sent to <LegalContact />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
