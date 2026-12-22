export default function PrivacyPolicyPage() {
  return (
    <div className="container py-12 max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold text-content">Privacy Policy</h1>
      <p className="text-sm text-content-muted">
        Last updated: December 2026
      </p>

      <div className="space-y-4 text-sm text-content leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">1. Information We Collect</h2>
          <p>
            We collect information you provide directly when placing an order or
            creating an account, including your name, phone number, email
            address, and shipping address.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">2. How We Use Your Information</h2>
          <p>
            Your information is used strictly to process and deliver your orders,
            provide customer support, prevent fraudulent activity, and allow you
            to manage your order history from your dashboard.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">3. Data Protection &amp; Cookies</h2>
          <p>
            We use local storage and secure authentication tokens to preserve
            your shopping cart, wishlist, and session. We never sell your
            personal information to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">4. Contact Us</h2>
          <p>
            If you have questions about your privacy or wish to update your
            account details, please reach out to our support team.
          </p>
        </section>
      </div>
    </div>
  );
}
