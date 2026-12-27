import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { VynqroLogoMark } from '../components/Brand/Logo';
import { SUPPORT_EMAIL } from '../config/contact';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#08090B] text-[#F4F5F7] font-sans antialiased">
      <header className="h-16 border-b border-[#1A1D23] bg-[#08090B]/95 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#101114] border border-[#22252B] flex items-center justify-center">
              <VynqroLogoMark className="w-4.5 h-4.5" />
            </div>
            <span className="text-[13px] font-semibold tracking-[0.06em] text-[#F4F5F7]">
              VYNQRO
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#8E95A2] hover:text-[#F4F5F7] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="space-y-2 border-b border-[#1A1D23] pb-6">
          <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B85B8]">
            Legal
          </div>
          <h1 className="text-3xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#6E7480]">Last updated: December 2026</p>
        </div>

        <div className="space-y-6 text-[13.5px] text-[#A1A7B3] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-medium text-[#F4F5F7]">1. Information You Provide</h2>
            <p>
              When you register and use VYNQRO, you may provide account profile details (such as your
              name, email address, currency preference, and optional mobile number) and personal
              financial entries you choose to track (accounts, balances, transactions, budgets, and
              savings goals).
            </p>
            <p>
              If you send the Book a Demo form, we store the name, email address, organisation, preferred
              date and message you enter. You do not need an account for this.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-medium text-[#F4F5F7]">2. How Your Data Is Used</h2>
            <p>
              Your records are used exclusively to render your personal financial dashboard, compute
              net worth and budget utilisation, track savings goals, and generate personal spending
              reports. Your email address is also used to send login codes, password resets and
              security notices through an email delivery service, which receives your address and
              the message but none of your financial records. VYNQRO does not sell your personal financial records to third parties.
            </p>
            <p>
              Demo requests are used only to reply to you and arrange the demo. Only the operator of VYNQRO
              can read them, and they are kept until the operator deletes them.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-medium text-[#F4F5F7]">3. Storage & Access Controls</h2>
            <p>
              Application data is stored in a MongoDB database, and every request is limited to the
              records that belong to your signed-in account. Passwords are stored only as salted
              hashes, and your session is kept in a cookie that page scripts cannot read. Private
              application routes require authentication and are separated from public pages. The
              operator of VYNQRO can see a list of users with their name, email address, joining date
              and last login time. That list does not include financial records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-medium text-[#F4F5F7]">4. Your Controls</h2>
            <p>
              You can edit or delete accounts, transactions, budgets, and goals directly inside your
              VYNQRO workspace at any time, sign out to end your browser session, or permanently delete
              your account and all of its data from Settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-medium text-[#F4F5F7]">5. Contact</h2>
            <p>
              {SUPPORT_EMAIL ? (
                <>
                  For privacy questions or data removal requests, contact{' '}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#F4F5F7] underline">
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </>
              ) : (
                <>
                  A contact address for privacy questions will be published here. You can delete your account
                  and all of its data yourself in Settings at any time.
                </>
              )}
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};
