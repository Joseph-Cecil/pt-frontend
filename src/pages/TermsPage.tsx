import { Link } from "react-router-dom";

const TermsPage = () => (
  <article className="mx-auto max-w-xl space-y-6 text-ink">
      <p className="kicker">Legal</p>
      <h1 className="font-heading text-3xl font-semibold">Terms, in plain words</h1>

      <section>
        <h2 className="font-heading text-xl font-semibold">What we do</h2>
        <p className="mt-2 text-sm text-ink/75 text-pretty">
          AGO Deliver connects you to neighbourhood shops, riders, and services (MoMo, gas, wellness)
          in North Accra. We are not the shop — the shop prepares your items; the rider brings them.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-semibold">Money</h2>
        <p className="mt-2 text-sm text-ink/75 text-pretty">
          Prices and fees you see before you confirm are estimates until the server quotes the final
          total. Tips go 100% to the rider. Refunds follow the cancellation maths we show you before
          you cancel.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-semibold">Your data</h2>
        <p className="mt-2 text-sm text-ink/75 text-pretty">
          We keep the address and WhatsApp number we need to deliver. We do not sell your list. See{" "}
          <Link to="/privacy" className="text-gold-deep">
            Privacy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-semibold">Wellness</h2>
        <p className="mt-2 text-sm text-ink/75 text-pretty">
          Wellness orders arrive in a sealed plain bag. Riders do not see the item list. You can hide
          them from your own history in Settings.
        </p>
      </section>

      <p className="text-sm text-ink/60">
        Questions? WhatsApp{" "}
        <a href="https://wa.me/233543737012" className="text-gold-deep">
          0543 737 012
        </a>
        .
      </p>
  </article>
);

export default TermsPage;
