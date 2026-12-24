import { whatsappNumber } from "../data/contact";
import { whatsappLink } from "../data/orders";
import { ArrowRight } from "lucide-react";

const invite = import.meta.env.VITE_WHATSAPP_INVITE_URL?.trim();
const inviteUrl = /^https:\/\/chat\.whatsapp\.com\/[\w-]+\/?(?:\?[^\s]*)?$/.test(invite) ? invite : null;
const chatUrl = whatsappLink(whatsappNumber, "Hi, I’d like to join The Sacred Circle.");
const joinUrl = inviteUrl || chatUrl;

export function CommunityPage({ navigate }) {
  return (
    <main className="community-page">
      <section className="community-signup" id="community-signup" aria-labelledby="community-title">
        <img src="/assets/the-sacred/studio-edit/women-classic-white-01.jpg" width="902" height="1200" alt="" />
        <div>
          <h1 id="community-title">Join The Sacred Circle</h1>
          <p>See new T-shirts first and vote on what we make next.</p>
          <small className="type-caption" id="join-note">
            {inviteUrl ? "Open the invite and confirm in WhatsApp."
              : chatUrl ? "Send the prefilled message and we’ll reply with your invite."
              : "WhatsApp invites aren’t available yet."}
          </small>
          <div className="community-signup__actions">
            {joinUrl ? (
              <a className="block-button" href={joinUrl} aria-describedby="join-note">
                {inviteUrl ? "Join on WhatsApp" : "Request an invite on WhatsApp"}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            ) : (
              <button className="block-button" type="button" disabled aria-describedby="join-note">
                Join on WhatsApp
              </button>
            )}
            <button className="secondary-button" type="button" onClick={() => navigate("/collections/all")}>
              Explore the collection
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
