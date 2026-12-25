/**
 * AMINZADA CARPETS — Frequently Asked Questions (FAQ)
 *
 * Complies with Section 17:
 * - Covers all 8 prompted topics
 * - Accessible accordion controls with smooth expand/collapse animation
 * - Honest, un-invented policies
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { GeometricDivider } from '../components/GeometricDivider';
import { GulMedallionIcon } from '../components/HeritageIcons';
import { EditorialReveal, EDITORIAL_EASE } from '../components/MotionPrimitives';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { Link } from '../router/Router';
import { useStoreSettings } from '../services/settingsService';

interface FaqItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

export function FaqPage() {
  const settings = useStoreSettings();
  const [openIds, setOpenIds] = useState<string[]>(['faq-inquire', 'faq-photos']);

  const toggleAccordion = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const faqList: FaqItem[] = [
    {
      id: 'faq-inquire',
      question: 'How do I inquire about a specific carpet in the collection?',
      answer: (
        <p>
          Every carpet in our catalog has an individual detail page with a direct <strong>Inquire on WhatsApp</strong> button and an <strong>Ask About This Carpet / Quote</strong> option. Clicking either will automatically package the product name, catalog SKU, collection name, and requested dimensions so our team can provide you with confirmed specifications promptly.
        </p>
      ),
    },
    {
      id: 'faq-sizes',
      question: 'How do I verify exact carpet dimensions before ordering?',
      answer: (
        <p>
          Due to the individual weaving characteristics of traditional carpets, dimensions are listed with standard approximations (e.g. 200 x 300 cm / approx. 6&apos;7&quot; x 9&apos;10&quot;). Before purchase, our team will measure the exact physical piece end-to-end, including or excluding fringe tassels as required by your interior floor plan.
        </p>
      ),
    },
    {
      id: 'faq-materials',
      question: 'How can I ask about specific fiber materials and foundation?',
      answer: (
        <p>
          We do not publish unverified fiber claims. When you inquire about a specific SKU, our team can verify whether the pile is natural highland wool, fine silk highlights, or an engineered fiber blend, as well as confirm whether the foundation warp and weft are cotton or wool.
        </p>
      ),
    },
    {
      id: 'faq-cleaning',
      question: 'How should I confirm cleaning and maintenance requirements?',
      answer: (
        <p>
          Different natural dyes and fibers require distinct care routines. While general guidance suggests routine suction-only vacuuming and immediate blotting of spills, we provide custom care recommendations upon inquiry tailored to the specific piece and the flooring surface (e.g., hardwood, marble, or tile) where it will reside.
        </p>
      ),
    },
    {
      id: 'faq-wholesale',
      question: 'How do interior designers and retailers inquire about wholesale opportunities?',
      answer: (
        <p>
          We welcome commercial trade partnerships. Please visit our{' '}
          <Link href="/wholesale" className="text-[#5E0006] underline font-medium">
            Wholesale & Trade Inquiries page
          </Link>{' '}
          where you can detail your project timeline, desired formats, and scope. We will connect directly via WhatsApp or email to discuss tailored pricing and lead times.
        </p>
      ),
    },
    {
      id: 'faq-contact',
      question: 'What is the fastest way to reach AMINZADA CARPETS?',
      answer: (
        <p>
          For real-time discussions, our official WhatsApp channel at{' '}
          <strong className="tabular-nums">{settings.whatsappDisplay}</strong> provides the most immediate response. Alternatively, you can reach us by phone at{' '}
          <strong className="tabular-nums">{settings.telephoneDisplay}</strong> or by emailing{' '}
          <strong>{settings.email}</strong>.
        </p>
      ),
    },
    {
      id: 'faq-photos',
      question: 'Can I request additional high-resolution photographs or video walkthroughs?',
      answer: (
        <p>
          Yes. While our online catalog displays 4 distinct perspectives (Front, Back weave, Near pile texture, and Detail motif), we are pleased to record custom high-resolution video clips or daylight close-ups for clients upon request through WhatsApp to assist in remote evaluations.
        </p>
      ),
    },
    {
      id: 'faq-price',
      question: 'How do I confirm pricing and availability for a design?',
      answer: (
        <p>
          To maintain transparency without publishing fictitious or outdated prices, prices and availability are confirmed on an inquiry basis. When you send an inquiry, we confirm current inventory status or production lead times and share formal price quotations.
        </p>
      ),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      <Breadcrumbs items={[{ label: 'Frequently Asked Questions' }]} />

      <EditorialReveal className="text-center space-y-4">
        <div className="inline-flex items-center gap-2.5 text-[#5E0006]">
          <GulMedallionIcon className="w-4 h-4 text-[#8E7351]" />
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold">
            Customer & Trade Help
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#221F1D] font-medium leading-[1.08]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-[#6F6861] leading-relaxed font-light max-w-2xl mx-auto">
          Clear, transparent guidance on discovering our carpets, verifying specifications, and initiating trade or private inquiries.
        </p>
        <GeometricDivider variant="medallion" />
      </EditorialReveal>

      {/* Accordion Container */}
      <div className="space-y-3">
        {faqList.map((item, idx) => {
          const isOpen = openIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`bg-[#FFFFFF]/90 backdrop-blur-[2px] border rounded-xs overflow-hidden transition-colors duration-300 ${
                isOpen ? 'border-[#5E0006]/40' : 'border-[#E6DDD0] hover:border-[#8E7351]/60'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleAccordion(item.id)}
                aria-expanded={isOpen}
                aria-controls={`${item.id}-answer`}
                className="w-full text-left px-5 sm:px-6 py-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F3]/70 transition-colors focus:outline-hidden focus-visible:ring-1 focus-visible:ring-[#5E0006]"
              >
                <div className="flex items-baseline gap-3.5 min-w-0">
                  <span className="font-mono text-[11px] text-[#8E7351] tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-editorial text-lg sm:text-xl font-medium text-[#221F1D] leading-snug">
                    {item.question}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#5E0006] shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`${item.id}-answer`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pb-5 pt-2 pl-12 sm:pl-14 text-xs sm:text-sm text-[#6F6861] leading-relaxed border-t border-[#E6DDD0]/60">
                      {item.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Direct Contact Banner */}
      <EditorialReveal>
        <div className="bg-[#F4EFE6]/85 backdrop-blur-[2px] border border-[#E6DDD0] p-8 sm:p-10 text-center space-y-4">
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#221F1D] font-medium">
            Have an Unanswered Question?
          </h2>
          <p className="text-xs sm:text-sm text-[#6F6861] max-w-md mx-auto leading-relaxed">
            Our team is available to assist with custom room dimensions, high-resolution imagery requests, or trade sourcing.
          </p>
          <div className="pt-2">
            <Link
              href="/contact"
              className="btn-luxury inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors rounded-xs whitespace-nowrap"
            >
              <span>Contact Our Specialists</span>
              <ArrowRight className="w-3.5 h-3.5 ml-2" />
            </Link>
          </div>
        </div>
      </EditorialReveal>
    </div>
  );
}
