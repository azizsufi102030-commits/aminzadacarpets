/**
 * AMINZADA CARPETS — Privacy Policy & Terms and Conditions
 *
 * Complies with Section 22:
 * - Transparent terms reflecting current catalog & inquiry model
 * - Data integrity & privacy guarantees for client communications
 * - Grounded strictly in verified business contact details
 */

import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import { GulMedallionIcon } from '../components/HeritageIcons';
import { EditorialReveal } from '../components/MotionPrimitives';
import { useStoreSettings } from '../services/settingsService';

export function PrivacyPage() {
  const settings = useStoreSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

      <EditorialReveal className="space-y-4">
        <div className="inline-flex items-center gap-2 text-[#5E0006]">
          <GulMedallionIcon className="w-4 h-4 text-[#8E7351]" />
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold">
            Legal & Privacy
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#221F1D] font-medium">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#6F6861]">
          Last updated: March 2026 • AMINZADA CARPETS
        </p>
        <GeometricDivider variant="line" />
      </EditorialReveal>

      <EditorialReveal>
        <div className="bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-12 space-y-7 text-xs sm:text-sm text-[#221F1D]/90 leading-relaxed font-light">
          <section className="space-y-2">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">1. Information We Collect</h2>
            <p>
              AMINZADA CARPETS respects your privacy. When you interact with our website to inquire about a carpet or request a trade quotation, you may voluntarily provide contact details including your full name, company affiliation, email address, telephone/WhatsApp number, and project notes.
            </p>
            <p>
              We do not collect payment credentials, credit card numbers, or unnecessary personal identifiers through this public presentation website.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">2. Purpose of Communication</h2>
            <p>The details you share are utilized exclusively to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Respond to carpet product inquiries and clarify technical specifications.</li>
              <li>Provide requested dimensions, knot counts, and high-resolution photographic inspections.</li>
              <li>Coordinate bespoke trade quotations and logistical arrangements.</li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">3. Third-Party Messaging Platforms</h2>
            <p>
              When you select WhatsApp inquiry links, your message is transferred to WhatsApp in accordance with Meta&apos;s privacy and terms of service. You retain full review and control over the message content prior to sending.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">4. Information Sharing & Security</h2>
            <p>
              We do not sell, rent, or trade your contact information to external advertisers or marketing agencies. Data transmitted to our direct email ({settings.email}) is maintained strictly for commercial relationship management.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">5. Contact Regarding Privacy</h2>
            <p>
              For any inquiries regarding your communication records, please contact us at:
              <br />
              <strong className="text-[#221F1D]">Email:</strong> {settings.email}
              <br />
              <strong className="text-[#221F1D]">WhatsApp:</strong>{' '}
              <span className="tabular-nums">{settings.whatsappDisplay}</span>
            </p>
          </section>
        </div>
      </EditorialReveal>
    </div>
  );
}

export function TermsPage() {
  const settings = useStoreSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />

      <EditorialReveal className="space-y-4">
        <div className="inline-flex items-center gap-2 text-[#5E0006]">
          <GulMedallionIcon className="w-4 h-4 text-[#8E7351]" />
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold">
            Commercial Terms
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#221F1D] font-medium">
          Terms & Conditions
        </h1>
        <p className="text-xs text-[#6F6861]">
          Last updated: March 2026 • AMINZADA CARPETS
        </p>
        <GeometricDivider variant="line" />
      </EditorialReveal>

      <EditorialReveal>
        <div className="bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-12 space-y-7 text-xs sm:text-sm text-[#221F1D]/90 leading-relaxed font-light">
          <section className="space-y-2">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">1. Catalog Presentation & Specifications</h2>
            <p>
              The products displayed on this website represent a curated design presentation by AMINZADA CARPETS. Technical specifications, including exact knot density, foundation materials, pile height, and finished dimensions, should always be confirmed with our team prior to concluding an order.
            </p>
            <p>
              Because traditional and regional weavings involve individual human craftsmanship, minor variations in tone (abrash), weave tension, and perimeter dimensions (within customary industry tolerances) are natural characteristics of textile artistry.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">2. Quotations & Pricing</h2>
            <p>
              Catalog presentations do not constitute binding commercial offers until confirmed through a written quotation provided by AMINZADA CARPETS. Quotations will detail product specifications, price, delivery options, and payment terms agreed upon directly with the customer.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">3. Brand Identity & Intellectual Property</h2>
            <p>
              The AMINZADA CARPETS brand name, geometric emblem, editorial texts, and catalog compositions are protected by intellectual property rights. Reproduction or unauthorized commercial exploitation without prior written consent is prohibited.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6DDD0]/60 pt-6">
            <h2 className="font-editorial text-xl font-medium text-[#5E0006]">4. Inquiries & Direct Communication</h2>
            <p>
              To initiate inquiries, customers may use our official WhatsApp channel (
              <span className="tabular-nums">{settings.whatsappDisplay}</span>), telephone line (
              <span className="tabular-nums">{settings.telephoneDisplay}</span>), or verified email ({settings.email}).
            </p>
          </section>
        </div>
      </EditorialReveal>
    </div>
  );
}
