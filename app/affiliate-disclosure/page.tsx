import type { Metadata } from "next";
import { LegalContact } from "@/components/LegalContact";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description:
    "How DojoBooks uses Amazon affiliate links and how those links support the site.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <LegalPage
      title="Affiliate Disclosure"
      intro="DojoBooks helps readers discover chess books. Some purchase links on this site are affiliate links."
    >
      <LegalSection title="Amazon Associates disclosure">
        <p className="font-semibold text-white">
          As an Amazon Associate I earn from qualifying purchases.
        </p>
        <p>
          If you follow an Amazon affiliate link and make a qualifying purchase,
          the site operator may receive a commission. This does not increase the
          price you pay.
        </p>
      </LegalSection>

      <LegalSection title="Editorial independence">
        <p>
          Affiliate eligibility does not determine whether a book appears in the
          library, its training classification, or the content of community
          reviews. A book may be listed even when no affiliate link is available.
        </p>
      </LegalSection>

      <LegalSection title="External purchases">
        <p>
          Amazon controls product availability, pricing, shipping, taxes, returns,
          and the final purchase transaction. Product details can change after a
          link is published, so verify the edition and seller before buying.
        </p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>
          For questions about this disclosure, contact <LegalContact />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
