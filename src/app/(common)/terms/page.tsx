export default function TermsPage() {
  return (
    <div className="container py-12 max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold text-content">Terms &amp; Conditions</h1>
      <p className="text-sm text-content-muted">
        Last updated: December 2026
      </p>

      <div className="space-y-4 text-sm text-content leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">1. General</h2>
          <p>
            By accessing and placing an order with our store, you confirm that
            you are in agreement with and bound by the terms and conditions
            outlined below.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">2. Orders &amp; Delivery</h2>
          <p>
            All orders are processed on a Cash on Delivery (COD) basis. Standard
            delivery charges apply based on your delivery zone (Inside Dhaka or
            Outside Dhaka). To prevent spam, a 1-hour cooldown applies between
            consecutive orders.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">3. Cancellations &amp; Returns</h2>
          <p>
            You may cancel an order while its status is still Pending from your
            customer dashboard. Once confirmed or dispatched, please contact our
            support team via WhatsApp for return or exchange assistance.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">4. Product Availability &amp; Pricing</h2>
          <p>
            Prices and size availability are subject to change without prior
            notice. Sold-out sizes cannot be ordered until restocked.
          </p>
        </section>
      </div>
    </div>
  );
}
