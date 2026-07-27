import type { Metadata } from "next";
import { LegalContact } from "@/components/LegalContact";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms governing use of DojoBooks.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro="By using DojoBooks, you agree to use the service lawfully and respectfully and to the terms below."
    >
      <LegalSection title="Purpose of the service">
        <p>
          DojoBooks is an informational chess-book discovery and community-review
          service. Training classifications, descriptions, recommendations, and
          reviews are provided for general informational purposes and are not
          guarantees of improvement, suitability, availability, or results.
        </p>
      </LegalSection>

      <LegalSection title="Accounts and acceptable use">
        <p>
          You are responsible for activity associated with your authenticated
          account. Do not misuse the service, attempt unauthorized access, disrupt
          its operation, automate abusive requests, impersonate others, or submit
          unlawful, deceptive, harassing, hateful, infringing, or malicious
          content.
        </p>
      </LegalSection>

      <LegalSection title="Community reviews">
        <p>
          You retain ownership of review text you submit. By submitting it, you
          grant the site operator a non-exclusive, worldwide, royalty-free license
          to host, display, format, and distribute that review as part of operating
          and promoting DojoBooks. You confirm that you have the right to submit the
          content.
        </p>
        <p>
          Reviews may be edited or removed by their author where supported, and may
          be moderated or removed by the site operator when reasonably necessary.
        </p>
      </LegalSection>

      <LegalSection title="Affiliate and external services">
        <p>
          Some Amazon links are affiliate links. See the Affiliate Disclosure for
          details. DojoBooks is not the seller and is not responsible for external
          websites, products, prices, fulfillment, policies, or transactions.
        </p>
      </LegalSection>

      <LegalSection title="Intellectual property">
        <p>
          Site code, design, and original editorial content are protected by
          applicable intellectual-property laws. Book titles, covers, publisher
          marks, Amazon marks, Discord marks, YouTube marks, ChessDojo marks, and
          other third-party materials belong to their respective owners and are
          used only as permitted by their owners or applicable law.
        </p>
      </LegalSection>

      <LegalSection title="Availability and liability">
        <p>
          The service is provided on an “as is” and “as available” basis to the
          extent permitted by law. Features and content may change, and continuous
          or error-free availability is not guaranteed. Nothing in these terms
          excludes rights or liabilities that cannot legally be excluded.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          These terms may be updated as the service evolves. Continued use after an
          update means the revised terms apply. Questions can be sent to{" "}
          <LegalContact />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
