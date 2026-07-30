import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const palette = {
  bgDeep: '#010d54',
};

const TermsPage = ({ navigate }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen text-[#F4F4F5] pt-24 pb-32 px-[3%] w-full flex justify-center" style={{ backgroundColor: palette.bgDeep }}>
      <div className="w-full max-w-4xl text-left">
        <button onClick={() => navigate('home')} className="pointer-events-auto flex items-center w-fit gap-2 t-body backdrop-blur-md bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-all hover:bg-white/10 font-secondary text-white/60 hover:text-white mb-12 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Home
        </button>
        
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="t-display font-light mb-6 tracking-tight">Website Terms and Conditions</h1>
          <p className="t-body text-white/50 mb-12 border-b border-white/10 pb-8">Last Updated: 31st July 2026</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="space-y-6 t-body text-white/70 leading-relaxed font-secondary">
          <p>
            These Terms and Conditions (Terms) govern your access to and use of this website (Website), operated by Purpleblue House, a sole proprietorship, registered under the laws of India, having its principal place of business at B-302, Pushp Van Apartment, Off Judges Bungalow Road, Ahmedabad 380054 Gujarat (PurpleBlue House, we, us or our), with the principal place of business at Delhi, India.
          </p>
          <p>
            By accessing or using this Website, you confirm that you have read and understood these Terms and agree to be bound by them. If you do not agree, please stop using this Website immediately.
          </p>
          <p>
            The terms governing any engagement for services are set out separately in our Engagement Letters and are not addressed here.
          </p>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">1. ELIGIBILITY</h2>
            <p className="mb-3"><strong>1.1.</strong> You may use this Website only if you have the legal capacity to enter into binding contracts under Indian law.</p>
            <p className="mb-3"><strong>1.2.</strong> If you are accessing this Website on behalf of a company, firm, or other entity, you represent that you have authority to bind that entity to these Terms. References to you in these Terms include that entity.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">2. AMENDMENTS</h2>
            <p className="mb-3"><strong>2.1.</strong> We may update these Terms at any time by posting a revised version on this Website with an updated date. The revised Terms take effect immediately upon posting.</p>
            <p className="mb-3"><strong>2.2.</strong> Your continued use of this Website after any update constitutes your acceptance of the revised Terms. We recommend reviewing this page periodically.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">3. NATURE OF THE WEBSITE</h2>
            <p className="mb-3"><strong>3.1. Informational website:</strong> This Website is an informational and portfolio showcase. Content on this Website describes our capabilities, approach, and past work. It does not constitute a binding offer of services, a representation of specific outcomes, or a warranty of any particular result.</p>
            <p className="mb-3"><strong>3.2. Services:</strong> PurpleBlue House provides brand strategy, brand identity design, SciArt driven brand communication, and related creative and consultancy services (collectively, "Services"). Descriptions of Services on this Website are indicative only.</p>
            <p className="mb-3"><strong>3.3. No contract through the Website:</strong> Browsing this Website, submitting an enquiry, or exchanging preliminary correspondence does not create a binding contract for Services. All engagements are governed exclusively by separately executed Engagement Letters and are not subject to these Terms.</p>
            <p className="mb-3"><strong>3.4. Principal service provider:</strong> PurpleBlue House acts as a principal service provider and not as an agent, intermediary, or marketplace for any third party.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">4. ENQUIRIES AND PROPOSALS</h2>
            <p className="mb-3"><strong>4.1. Enquiries:</strong> When you submit an enquiry through this Website, you consent to PurpleBlue House contacting you using the information provided. Your information will be handled in accordance with our applicable policies.</p>
            <p className="mb-3"><strong>4.2. Proposals:</strong> Any proposal, creative brief, concept outline, quotation, or strategic recommendation prepared by PurpleBlue House and submitted to you (a Proposal):</p>
            <ul className="list-none pl-6 space-y-2 mb-3">
              <li>(a) is prepared specifically for you and is confidential;</li>
              <li>(b) is and remains the intellectual property of PurpleBlue House unless and until a separate Engagement Letter is executed and all agreed fees are paid in full;</li>
              <li>(c) is valid for 30 days from the date of issue, unless expressly stated otherwise; and</li>
              <li>(d) must not be shared with, disclosed to, or used as a basis for a brief submitted to any third party without our prior written consent.</li>
            </ul>
            <p className="mb-3"><strong>4.3. No obligation:</strong> A Proposal does not obligate PurpleBlue House to enter into any engagement, and PurpleBlue House may decline to proceed at its discretion.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">5. INTELLECTUAL PROPERTY</h2>
            <p className="mb-3"><strong>5.1.</strong> All intellectual property owned by or vested in PurpleBlue House, including the SciArt methodology and framework, creative processes, tools, techniques, visual languages, pre-existing designs, templates, and know how (PurpleBlue House IP), is and remains the exclusive property of PurpleBlue House or its licensors. Nothing on this Website grants any right, title, or licence in PurpleBlue House IP.</p>
            <p className="mb-3"><strong>5.2.</strong> All content on this Website, including text, images, graphics, photographs, logos, SciArt illustrations, case studies, articles, design elements, trademarks, and service marks (collectively, "Website Content"), is owned by or licensed to PurpleBlue House and is protected under the Copyright Act, 1957, the Trade Marks Act, 1999, the Designs Act, 2000, and other applicable intellectual property laws.</p>
            <p className="mb-3"><strong>5.3.</strong> You may access and view Website Content for personal, non-commercial informational purposes only. You may not reproduce, copy, store, distribute, modify, transmit, display, publish, sell, create derivative works from, or commercially exploit any Website Content without our prior written permission.</p>
            <p className="mb-3"><strong>5.4.</strong> "PURPLEBLUE HOUSE", the PurpleBlue House logo, "SciArt", and all other marks and logos displayed on this Website are trademarks or service marks of PurpleBlue House or their respective owners. Nothing on this Website grants any licence to use any such mark.</p>
            <p className="mb-3"><strong>5.5.</strong> If you voluntarily provide feedback, suggestions, or ideas about this Website or our Services, you grant PurpleBlue House a non-exclusive, royalty-free, irrevocable, perpetual licence to use that feedback for any purpose without obligation or compensation to you.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">6. USER SUBMISSIONS</h2>
            <p className="mb-3"><strong>6.1. Enquiry submissions:</strong> When you submit information through this Website, you confirm that the information is accurate, complete, and up to date, and that you have authority to submit it.</p>
            <p className="mb-3"><strong>6.2. Unsolicited materials:</strong> PurpleBlue House does not accept, solicit, or consider unsolicited creative ideas, business proposals, design concepts, investment proposals, or similar materials submitted through this Website or otherwise. Any unsolicited material submitted despite this notice will not be treated as confidential, will not give rise to any compensation or obligation on the part of PurpleBlue House, and may be disregarded.</p>
            <p className="mb-3"><strong>6.3. No confidentiality in general submissions:</strong> General enquiries submitted through this Website are not treated as legally confidential communications. If you wish to share genuinely confidential information, please contact us in advance to agree on a confidentiality arrangement before submitting such information.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">7. PROHIBITED CONDUCT</h2>
            <p className="mb-3">You must not use this Website to:</p>
            <ul className="list-none space-y-2 mb-3">
              <li><strong>7.1.</strong> engage in any activity that is unlawful, fraudulent, or in violation of any applicable law or regulation;</li>
              <li><strong>7.2.</strong> attempt to gain unauthorised access to any part of this Website, or to any systems, servers, or networks connected to it;</li>
              <li><strong>7.3.</strong> introduce, transmit, or distribute any virus, malware, spyware, ransomware, or other harmful or disruptive code;</li>
              <li><strong>7.4.</strong> use any automated tool, bot, crawler, scraper, or script to access, copy, or harvest content from this Website without our prior written consent;</li>
              <li><strong>7.5.</strong> Transmit unsolicited bulk communications, spam, or other unauthorised promotional materials;</li>
              <li><strong>7.6.</strong> Impersonate any person or entity, or falsely represent your identity, affiliation, or authority;</li>
              <li><strong>7.7.</strong> Post, transmit, or upload any content that is defamatory, harassing, threatening, discriminatory, obscene, or otherwise objectionable;</li>
              <li><strong>7.8.</strong> Infringe the intellectual property or other rights of PurpleBlue House or third party; or</li>
              <li><strong>7.9.</strong> Engage in any conduct that interferes with, disrupts, or imposes an unreasonable burden on this Website or any connected infrastructure.</li>
            </ul>
            <p className="mb-3">PurpleBlue House reserves the right to investigate suspected violations of this Clause and take appropriate action, including suspending or terminating access to this Website.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">8. THIRD PARTY LINKS</h2>
            <p className="mb-3"><strong>8.1.</strong> This Website may contain links to third party websites. Such links are provided for convenience only and do not constitute an endorsement by PurpleBlue House of the linked website or its content.</p>
            <p className="mb-3"><strong>8.2.</strong> PurpleBlue House has no control over, and accepts no responsibility for, the content, accuracy, privacy practices, or availability of any third party website. These Terms cease to apply when you leave this Website.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">9. PRIVACY AND DATA PROTECTION</h2>
            <p className="mb-3"><strong>9.1.</strong> PurpleBlue House processes personal data in accordance with its Privacy Policy, which is incorporated into these Terms by reference. By using this Website and submitting information to us, you acknowledge our privacy policy.</p>
            <p className="mb-3"><strong>9.2.</strong> PurpleBlue House complies with applicable data protection laws and all applicable rules and notifications made thereunder as may be in force from time to time.</p>
            <p className="mb-3"><strong>9.3.</strong> PurpleBlue House acts as a Data Fiduciary for the purposes of the DPDPA in respect of personal data collected through this Website.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">10. ELECTRONIC COMMUNICATIONS AND MARKETING</h2>
            <p className="mb-3"><strong>10.1.</strong> By submitting your contact details through this Website, you consent to PurpleBlue House contacting you by email, telephone, or other electronic means in connection with your enquiry.</p>
            <p className="mb-3"><strong>10.2.</strong> PurpleBlue House may separately invite you to subscribe to its marketing communications, including newsletters, project showcases, and thought leadership content. We will seek your consent to such communications in accordance with applicable law. You may withdraw your consent at any time by following the unsubscribe link in any such communication or by writing to us at namaste@purplebluehouse.com</p>
            <p className="mb-3"><strong>10.3.</strong> Withdrawal of marketing consent does not prevent PurpleBlue House from contacting you for non-marketing purposes related to an existing enquiry or engagement.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">11. WEBSITE AVAILABILITY AND ACCURACY</h2>
            <p className="mb-3"><strong>11.1.</strong> PurpleBlue House makes no representation that this Website will be available at all times or that access will be uninterrupted, error free, or secure. We reserve the right to modify, suspend, or discontinue this Website or any part of it at any time without notice and without liability.</p>
            <p className="mb-3"><strong>11.2.</strong> While we take reasonable care to keep Website Content accurate and current, we do not warrant its completeness, accuracy, or currency. Portfolio items and case studies reflect work at the time of publication and may not represent our current capabilities or the then current status of any client's brand.</p>
            <p className="mb-3"><strong>11.3.</strong> Information on this Website is for general informational purposes only and must not be relied upon as the sole basis for any business decision. You should independently verify any information material to your decision to engage PurpleBlue House.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">12. DISCLAIMER OF WARRANTIES</h2>
            <p className="mb-3">To the maximum extent permitted by applicable law, this Website and all Website Content are provided on an "as is" and "as available" basis without warranties of any kind, whether express, implied, statutory, or otherwise, including without limitation any implied warranties of merchantability, fitness for a particular purpose, accuracy, title, and non infringement.</p>
            <p className="mb-3">PurpleBlue House does not warrant that use of this Website will be uninterrupted, error free, or free from viruses or other harmful components.</p>
            <p className="mb-3">Nothing in this Clause affects any statutory rights that cannot lawfully be excluded or limited under Indian law.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">13. INDEMNIFICATION</h2>
            <p className="mb-3">You agree to indemnify, defend, and hold harmless PurpleBlue House, its proprietor, contractors, collaborators, and agents from and against any and all third party claims, actions, losses, liabilities, damages, costs, and expenses (including reasonable legal fees) arising out of or relating to:</p>
            <ul className="list-none space-y-2 mb-3">
              <li><strong>13.1.</strong> your breach of these Terms;</li>
              <li><strong>13.2.</strong> your use of this Website in violation of any applicable law or regulation;</li>
              <li><strong>13.3.</strong> any content or materials you submit through this Website that infringe any third party intellectual property or other rights or that are unlawful; or</li>
              <li><strong>13.4.</strong> any misrepresentation made by you to PurpleBlue House through this Website.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">14. GRIEVANCE REDRESSAL</h2>
            <p className="mb-3"><strong>14.1.</strong> In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, PurpleBlue House has appointed the following Grievance Officer:</p>
            <ul className="list-none pl-6 space-y-2 mb-3">
              <li>a) Grievance Officer: Tanya Ganguli</li>
              <li>b) Email: tanya@tglaw.in</li>
            </ul>
            <p className="mb-3"><strong>14.2. Working Hours:</strong> Monday to Friday, [10:00 AM to 6:00 PM IST], excluding public holidays</p>
            <p className="mb-3"><strong>14.3.</strong> Any grievance or complaint relating to content published on this Website or the handling of your personal data may be directed to the Grievance Officer. We will acknowledge your complaint within 24 hours and aim to resolve it within 90 days of receipt, in accordance with applicable law.</p>
            <p className="mb-3"><strong>14.4.</strong> For general enquiries, contact us at namaste@purplebluehouse.com or at https://www.purplebluehouse.com/contact</p>
            <p className="mb-3"><strong>14.5.</strong> Complaints relating to personal data may also be addressed to such other regulatory authority as may be competent under applicable law.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">15. GOVERNING LAW AND DISPUTE RESOLUTION</h2>
            <p className="mb-3"><strong>15.1. Governing law:</strong> These Terms, and any non contractual obligations arising out of or in connection with them, are governed by and construed in accordance with the laws of India.</p>
            <p className="mb-3"><strong>15.2. Jurisdiction:</strong> Any dispute arising out of or in connection with these Terms or your use of this Website shall be subject to the exclusive jurisdiction of the courts at Delhi.</p>
            <p className="mb-3"><strong>15.3. Interim relief:</strong> Nothing in this Clause prevents PurpleBlue House from seeking urgent injunctive or interim relief from any court of competent jurisdiction.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 mt-12 tracking-wide font-primary">16. MISCELLANEOUS</h2>
            <p className="mb-3"><strong>16.1. Entire agreement:</strong> These Terms, together with the Privacy Policy, constitute the entire agreement between you and PurpleBlue House in respect of your use of this Website. They do not govern any service engagement, which is addressed exclusively in the applicable Engagement Letter.</p>
            <p className="mb-3"><strong>16.2. Severability:</strong> If any provision of these Terms is found to be invalid, unlawful, or unenforceable, it shall be modified to the minimum extent necessary to make it enforceable, and the remaining provisions shall continue in full force and effect.</p>
            <p className="mb-3"><strong>16.3. Waiver:</strong> PurpleBlue House's failure to enforce any provision of these Terms on any occasion does not constitute a waiver of its right to enforce that provision on any future occasion. No waiver is effective unless made in writing.</p>
            <p className="mb-3"><strong>16.4. Relationship of parties:</strong> Nothing in these Terms creates or implies any partnership, joint venture, agency, employment, or fiduciary relationship. PurpleBlue House operates as an independent contractor in any service engagement.</p>
            <p className="mb-3"><strong>16.5. No third party rights:</strong> These Terms do not create any rights enforceable by any third party.</p>
            <p className="mb-3"><strong>16.6. Language:</strong> These Terms are in English. In the event of any inconsistency between the English version and any translation, the English version shall prevail.</p>
            <p className="mb-3"><strong>16.7. Headings:</strong> Section headings are for convenience only and do not affect interpretation.</p>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 text-white/50 text-sm">
            © PurpleBlue House. All rights reserved.
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsPage;
