import { Link } from "react-router-dom";

const PrivacyPage = () => (
  <article className="mx-auto max-w-xl space-y-6 text-ink">
      <p className="kicker">Legal</p>
      <h1 className="font-heading text-3xl font-semibold">Privacy, briefly</h1>
      <p className="text-sm text-ink/75 text-pretty">
        We store your name, WhatsApp number, delivery places, and order history so we can fulfil
        requests and show you your jobs. Marketing WhatsApp offers stay off until you opt in under
        Settings. Wellness contents stay behind an audited staff break-glass.
      </p>
      <p className="text-sm text-ink/75 text-pretty">
        Payment references and MoMo agent float are kept for payouts and fraud checks. You can ask us
        to correct your details via WhatsApp{" "}
        <a href="https://wa.me/233543737012" className="text-gold-deep">
          0543 737 012
        </a>
        .
      </p>
      <Link to="/terms" className="text-sm text-gold-deep">
        Terms
      </Link>
  </article>
);

export default PrivacyPage;
