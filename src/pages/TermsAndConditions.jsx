import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";

const TermsAndConditions = () => {
  return (
    <>
      <Helmet>
        <title>Terms and Conditions | BuildMart</title>
      </Helmet>
      <div className="modern_login_container">
        <div className="login_content">
          <div className="welcome_title">
            <h1>Terms and Conditions</h1>
            <p>Last Updated: December 19, 2025</p>
          </div>

          <div className="privacy_policy_content">
            <p className="privacy_intro">
              Welcome to Vivan Buildmart Private Limited ("Company", "we", "us",
              "our"). The Company operates and manages an online e-commerce
              marketplace, through its website, mobile application and related
              digital interfaces ("Platform"), for the listing, display,
              marketing, and sale of construction materials and related products
              to customers, or buyers.
            </p>

            <p className="privacy_intro">
              These Vendor Terms and Conditions ("Terms") govern the process of
              vendor onboarding, registration, listing of products, sale of
              goods, access to Platform services, and all related interactions
              between the Company and the vendors. The terms "Vendor", "you", or
              "your" refer to any natural or legal person who registers and
              onboards on the Platform for listing and selling its products.
            </p>

            <p className="privacy_intro">
              By accessing, registering on, or using the Platform, you
              acknowledge that you have read, understood, and agree to be
              legally bound by these Terms, as well as all other applicable
              policies, guidelines, agreements, communications, and notices
              issued by the Company from time to time, which shall be deemed to
              be incorporated herein by reference.
            </p>

            <p className="privacy_intro">
              <strong>
                IF YOU DO NOT AGREE TO THESE TERMS, YOU MAY NOT REGISTER,
                ACCESS, OR USE THE PLATFORM OR ANY OF ITS SERVICES.
              </strong>
            </p>

            <p className="privacy_intro">
              Use of the Platform is permitted only to individuals who are
              competent to contract under applicable law and who are at least 18
              (Eighteen) years of age. The Company does not knowingly onboard or
              collect data from individuals below the age of 18 (Eighteen). If
              you believe that a minor has submitted personal information, you
              may contact the Company to request deletion of such information.
            </p>

            <section>
              <h2>1. ACCEPTANCE OF TERMS</h2>
              <p>
                By registering, accessing, or using the Platform, you
                acknowledge that you have read, understood, and agree to be
                bound by these Terms and our Privacy Policy, which is
                incorporated herein by reference. If you do not agree to these
                Terms, you must not use the Platform.
              </p>
              <p>
                We reserve the right to modify, update, or change these Terms at
                any time. Any changes will be effective immediately upon posting
                on the Platform. Your continued use of the Platform after such
                changes constitutes your acceptance of the modified Terms. It is
                your responsibility to review these Terms periodically.
              </p>
            </section>

            <section>
              <h2>2. ELIGIBILITY</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Age Requirement:</strong> You must be at least 18
                  years of age to use the Platform. By using the Platform, you
                  represent and warrant that you are at least 18 years old and
                  have the legal capacity to enter into these Terms.
                </li>
                <li>
                  <strong>Business Entity:</strong> If you are registering on
                  behalf of a business entity, you represent and warrant that
                  you have the authority to bind such entity to these Terms and
                  that the entity is duly organized and validly existing under
                  applicable laws.
                </li>
                <li>
                  <strong>Compliance:</strong> You must comply with all
                  applicable laws, regulations, and third-party rights in your
                  use of the Platform. You are solely responsible for ensuring
                  that your use of the Platform is lawful and does not violate
                  any applicable laws or regulations.
                </li>
                <li>
                  <strong>Account Security:</strong> You are responsible for
                  maintaining the confidentiality of your account credentials
                  and for all activities that occur under your account. You
                  agree to notify us immediately of any unauthorized use of your
                  account or any other breach of security.
                </li>
              </ol>
            </section>

            <section>
              <h2>3. REGISTRATION AND ACCOUNT</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Registration Process:</strong> To use certain features
                  of the Platform, you must register and create an account.
                  During registration, you must provide accurate, current, and
                  complete information. You agree to update your information
                  promptly if it changes.
                </li>
                <li>
                  <strong>KYC Verification:</strong> Vendors are required to
                  complete Know Your Customer (KYC) verification in accordance
                  with applicable Reserve Bank of India (RBI) and Ministry of
                  Corporate Affairs (MCA) regulations. We reserve the right to
                  verify your identity and business credentials at any time.
                </li>
                <li>
                  <strong>Account Suspension:</strong> We reserve the right to
                  suspend or terminate your account at any time, with or without
                  notice, if you violate these Terms, engage in fraudulent
                  activity, or for any other reason we deem necessary to protect
                  the Platform and its Users.
                </li>
                <li>
                  <strong>Account Deletion:</strong> You may request deletion of
                  your account at any time by contacting us. Upon account
                  deletion, your access to the Platform will be terminated, and
                  we may retain certain information as required by law or for
                  legitimate business purposes.
                </li>
              </ol>
            </section>

            <section>
              <h2>4. USE OF THE PLATFORM</h2>
              <h3>4.1 Permitted Use</h3>
              <p>
                You may use the Platform solely for lawful purposes and in
                accordance with these Terms. You agree to use the Platform only
                for:
              </p>
              <ul className="privacy_list">
                <li>Browsing and purchasing Products as a Customer</li>
                <li>
                  Listing and selling Products as a Vendor (subject to Vendor
                  terms and conditions)
                </li>
                <li>
                  Communicating with other Users in connection with transactions
                  on the Platform
                </li>
                <li>
                  Accessing and using Platform features and services as made
                  available by the Company
                </li>
              </ul>

              <h3>4.2 Prohibited Activities</h3>
              <p>You agree not to:</p>
              <ul className="privacy_list">
                <li>
                  Use the Platform for any illegal, fraudulent, or unauthorized
                  purpose
                </li>
                <li>
                  Violate any applicable laws, regulations, or third-party
                  rights
                </li>
                <li>
                  Interfere with or disrupt the Platform or servers or networks
                  connected to the Platform
                </li>
                <li>
                  Attempt to gain unauthorized access to any portion of the
                  Platform or any other systems or networks
                </li>
                <li>Transmit any viruses, malware, or other harmful code</li>
                <li>
                  Use automated systems (bots, scrapers, etc.) to access or use
                  the Platform without our express written permission
                </li>
                <li>
                  Impersonate any person or entity or falsely state or otherwise
                  misrepresent your affiliation with any person or entity
                </li>
                <li>
                  Collect or store personal data about other Users without their
                  consent
                </li>
                <li>
                  Use the Platform to compete with us or to develop competing
                  products or services
                </li>
              </ul>
            </section>

            <section>
              <h2>5. PRODUCTS AND SERVICES</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Product Listings:</strong> Vendors are solely
                  responsible for the accuracy, completeness, and legality of
                  their Product listings. All Product descriptions, images, and
                  specifications must be accurate and not misleading.
                </li>
                <li>
                  <strong>Product Quality:</strong> Vendors warrant that all
                  Products listed on the Platform comply with applicable quality
                  standards, safety regulations, and legal requirements. The
                  Company does not guarantee the quality, safety, or legality of
                  Products sold by Vendors.
                </li>
                <li>
                  <strong>Pricing:</strong> All prices displayed on the Platform
                  are set by Vendors and are subject to change without notice.
                  Prices are exclusive of applicable taxes, shipping charges,
                  and other fees, which will be clearly displayed before
                  checkout.
                </li>
                <li>
                  <strong>Product Availability:</strong> Product availability is
                  subject to change. We do not guarantee that Products will be
                  available at all times or in all quantities.
                </li>
                <li>
                  <strong>Returns and Refunds:</strong> Return and refund
                  policies are determined by individual Vendors and are subject
                  to their terms. Customers should review Vendor return policies
                  before making a purchase.
                </li>
              </ol>
            </section>

            <section>
              <h2>6. TRANSACTIONS AND PAYMENTS</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Order Processing:</strong> When you place an order on
                  the Platform, you are making an offer to purchase Products
                  from the Vendor. The Vendor reserves the right to accept or
                  reject your order. An order is considered accepted when the
                  Vendor confirms the order or ships the Products.
                </li>
                <li>
                  <strong>Payment Processing:</strong> All payments are
                  processed through secure, RBI-authorised payment gateways. We
                  do not store your complete payment information. Payment
                  processing is subject to the terms and conditions of the
                  payment gateway provider.
                </li>
                <li>
                  <strong>Payment Methods:</strong> We accept various payment
                  methods, including credit cards, debit cards, UPI, net
                  banking, and other methods as may be made available on the
                  Platform. All payment methods are subject to availability and
                  approval.
                </li>
                <li>
                  <strong>Transaction Fees:</strong> The Company may charge
                  transaction fees, commission, or other charges as disclosed on
                  the Platform. Such fees will be clearly displayed before you
                  complete a transaction.
                </li>
                <li>
                  <strong>Taxes:</strong> You are responsible for paying all
                  applicable taxes, duties, and charges related to your
                  transactions on the Platform. Tax amounts will be calculated
                  and displayed during checkout.
                </li>
              </ol>
            </section>

            <section>
              <h2>7. DELIVERY AND SHIPPING</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Delivery Terms:</strong> Delivery terms, including
                  shipping methods, delivery times, and shipping charges, are
                  determined by Vendors and may vary. Delivery times are
                  estimates and not guaranteed.
                </li>
                <li>
                  <strong>Delivery Address:</strong> You are responsible for
                  providing accurate delivery addresses. We are not responsible
                  for delays or failures in delivery due to incorrect or
                  incomplete address information.
                </li>
                <li>
                  <strong>Risk of Loss:</strong> Risk of loss and title to
                  Products pass to you upon delivery to the carrier or upon
                  pickup, as applicable. The Company and Vendors are not
                  responsible for loss or damage to Products during shipping,
                  except as required by law.
                </li>
                <li>
                  <strong>Delivery Issues:</strong> If you experience issues
                  with delivery, please contact the Vendor or our customer
                  support team. We will assist in resolving delivery issues to
                  the best of our ability.
                </li>
              </ol>
            </section>

            <section>
              <h2>8. INTELLECTUAL PROPERTY</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Platform Content:</strong> All content on the
                  Platform, including but not limited to text, graphics, logos,
                  images, software, and other materials, is the property of the
                  Company or its licensors and is protected by copyright,
                  trademark, and other intellectual property laws.
                </li>
                <li>
                  <strong>Limited License:</strong> We grant you a limited,
                  non-exclusive, non-transferable, revocable license to access
                  and use the Platform for your personal or business use in
                  accordance with these Terms. This license does not include any
                  right to reproduce, distribute, modify, or create derivative
                  works of the Platform content.
                </li>
                <li>
                  <strong>User Content:</strong> By posting, uploading, or
                  submitting content to the Platform, you grant us a
                  non-exclusive, worldwide, royalty-free, perpetual license to
                  use, reproduce, modify, and distribute such content for the
                  purpose of operating and promoting the Platform.
                </li>
                <li>
                  <strong>Trademarks:</strong> "BuildMart" and related
                  trademarks, service marks, and logos are the property of the
                  Company. You may not use our trademarks without our prior
                  written consent.
                </li>
              </ol>
            </section>

            <section>
              <h2>9. DISCLAIMERS AND LIMITATIONS OF LIABILITY</h2>
              <h3>9.1 Platform Disclaimer</h3>
              <p>
                The Platform is provided "as is" and "as available" without
                warranties of any kind, either express or implied. We do not
                warrant that the Platform will be uninterrupted, error-free, or
                free from viruses or other harmful components.
              </p>

              <h3>9.2 Product Disclaimer</h3>
              <p>
                We are not responsible for the quality, safety, legality, or
                accuracy of Products listed by Vendors. We do not endorse or
                guarantee any Products or services offered by Vendors. All
                transactions are between Customers and Vendors, and we act
                solely as an intermediary.
              </p>

              <h3>9.3 Limitation of Liability</h3>
              <p>
                To the maximum extent permitted by law, the Company, its
                affiliates, officers, directors, employees, and agents shall not
                be liable for any indirect, incidental, special, consequential,
                or punitive damages, including but not limited to loss of
                profits, data, or goodwill, arising out of or in connection with
                your use of the Platform, even if we have been advised of the
                possibility of such damages.
              </p>
              <p>
                Our total liability to you for any claims arising out of or
                related to these Terms or your use of the Platform shall not
                exceed the amount you paid to us in the twelve (12) months
                preceding the claim, or one hundred rupees (₹100), whichever is
                greater.
              </p>
            </section>

            <section>
              <h2>10. INDEMNIFICATION</h2>
              <p>
                You agree to indemnify, defend, and hold harmless the Company,
                its affiliates, officers, directors, employees, and agents from
                and against any and all claims, damages, obligations, losses,
                liabilities, costs, and expenses (including reasonable
                attorneys' fees) arising out of or related to:
              </p>
              <ul className="privacy_list">
                <li>Your use of or access to the Platform</li>
                <li>Your violation of these Terms</li>
                <li>Your violation of any third-party rights</li>
                <li>Your violation of any applicable laws or regulations</li>
                <li>Any content you post, upload, or submit to the Platform</li>
                <li>
                  Any Products you list, sell, or purchase through the Platform
                </li>
              </ul>
            </section>

            <section>
              <h2>11. DISPUTE RESOLUTION</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Governing Law:</strong> These Terms shall be governed
                  by and construed in accordance with the laws of India, without
                  regard to its conflict of law principles.
                </li>
                <li>
                  <strong>Jurisdiction:</strong> Any disputes arising out of or
                  in connection with these Terms or your use of the Platform
                  shall be subject to the exclusive jurisdiction of the courts
                  in Surat, Gujarat, India.
                </li>
                <li>
                  <strong>Dispute Resolution Process:</strong> In the event of
                  any dispute, you agree to first contact us to attempt to
                  resolve the dispute amicably. If the dispute cannot be
                  resolved through good faith negotiations, it shall be resolved
                  through arbitration in accordance with the Arbitration and
                  Conciliation Act, 2015, or through the courts as specified
                  above.
                </li>
                <li>
                  <strong>Transaction Disputes:</strong> Disputes between
                  Customers and Vendors regarding transactions should first be
                  addressed directly between the parties. We may assist in
                  resolving disputes but are not obligated to do so and are not
                  responsible for the outcome of such disputes.
                </li>
              </ol>
            </section>

            <section>
              <h2>12. TERMINATION</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Termination by You:</strong> You may terminate your
                  account at any time by contacting us or using the account
                  deletion feature, if available.
                </li>
                <li>
                  <strong>Termination by Us:</strong> We reserve the right to
                  suspend or terminate your account and access to the Platform
                  at any time, with or without cause or notice, for any reason,
                  including but not limited to violation of these Terms.
                </li>
                <li>
                  <strong>Effect of Termination:</strong> Upon termination, your
                  right to use the Platform will immediately cease. All
                  provisions of these Terms that by their nature should survive
                  termination shall survive, including but not limited to
                  ownership provisions, warranty disclaimers, indemnity, and
                  limitations of liability.
                </li>
              </ol>
            </section>

            <section>
              <h2>13. MODIFICATIONS TO TERMS</h2>
              <p>
                We reserve the right to modify, update, or change these Terms at
                any time. We will notify Users of material changes by posting
                the updated Terms on the Platform and updating the "Last
                Updated" date. Your continued use of the Platform after such
                changes constitutes your acceptance of the modified Terms.
              </p>
              <p>
                If you do not agree to the modified Terms, you must stop using
                the Platform and may terminate your account.
              </p>
            </section>

            <section>
              <h2>14. GENERAL PROVISIONS</h2>
              <ol className="privacy_list_ordered">
                <li>
                  <strong>Entire Agreement:</strong> These Terms, together with
                  our Privacy Policy, constitute the entire agreement between
                  you and the Company regarding your use of the Platform and
                  supersede all prior agreements and understandings.
                </li>
                <li>
                  <strong>Severability:</strong> If any provision of these Terms
                  is found to be invalid, illegal, or unenforceable, the
                  remaining provisions shall continue in full force and effect.
                </li>
                <li>
                  <strong>Waiver:</strong> Our failure to enforce any provision
                  of these Terms shall not constitute a waiver of such provision
                  or any other provision.
                </li>
                <li>
                  <strong>Assignment:</strong> You may not assign or transfer
                  these Terms or your account without our prior written consent.
                  We may assign or transfer these Terms or our rights and
                  obligations hereunder without restriction.
                </li>
                <li>
                  <strong>Force Majeure:</strong> We shall not be liable for any
                  failure or delay in performance under these Terms due to
                  circumstances beyond our reasonable control, including but not
                  limited to natural disasters, war, terrorism, labor disputes,
                  or government actions.
                </li>
              </ol>
            </section>

            <section>
              <h2>15. CONTACT INFORMATION</h2>
              <p>
                If you have any questions, concerns, or complaints regarding
                these Terms or the Platform, please contact us at:
              </p>
              <p>
                <strong>Vivan Buildmart Private Limited</strong>
                <br />
                Address: RS NO 49, Block No. 345/B/5/3, Orma, Olpad, Surat,
                Gujarat – 394540
                <br />
                Email:{" "}
                <a
                  href="mailto:support@gobuildmart.com"
                  className="privacy_link"
                >
                  support@gobuildmart.com
                </a>
                <br />
                Phone:{" "}
                <a href="tel:+919227980801" className="privacy_link">
                  +91 92279 80801
                </a>
              </p>
              <p>
                For grievance redressal, please contact our Grievance Officer:
                <br />
                Name: Vishal Chovatiya
                <br />
                Designation: Grievance Officer
                <br />
                Email:{" "}
                <a
                  href="mailto:support@gobuildmart.com"
                  className="privacy_link"
                >
                  support@gobuildmart.com
                </a>
              </p>
            </section>

            <section>
              <h2>16. ACKNOWLEDGMENT</h2>
              <p>
                By using the Platform, you acknowledge that you have read,
                understood, and agree to be bound by these Terms and Conditions.
                If you do not agree to these Terms, you must not use the
                Platform.
              </p>
              <p className="privacy_last_updated">
                These Terms and Conditions were last updated on December 11,
                2025.
              </p>
            </section>
          </div>

          <div className="login_footer">
            <Link to="/vendor/login" className="login_link">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default TermsAndConditions;
