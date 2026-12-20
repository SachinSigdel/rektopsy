import ScamChecker from "./scam-checker";
import ScamStory from "./scam-story";

// The scam check as one block: the scroll story (how a fake airdrop gets you, then how
// the check catches it) and the checker itself: the /check page. Styles: app/home.css (needs a `.hm` ancestor).
export default function ScamAct() {
  return (
    <>
      <div className="hm-pin ss-pin">
        <section className="hm-hero">
          <h1>
            <span className="hm-pre">The DM says</span>
            <span className="hm-code ss-code">jup<span className="ss-one">1</span>ter.ag</span>
            <span className="hm-post">We show you the trap.</span>
          </h1>
          <p className="hm-lede">
            Paste a DM, tweet or link. We point out the red flags, quoted from the text, and tell you what to do.
          </p>
          <a href="#check" className="hm-cta">Check a message</a>
          <ScamStory />
        </section>
      </div>

      <section id="check" className="flex scroll-mt-24 flex-col gap-8 pt-10 pb-16">
        <ScamChecker
          intro={
            <div className="flex flex-col gap-5">
              <span className="pg-sticker">Scam check</span>
              <h2 className="pg-title">
                Check <em>yours.</em>
              </h2>
              <p className="pg-lede">
                Got a DM from &ldquo;support&rdquo;, an airdrop you didn&rsquo;t expect, or a link that looks almost right?
                Paste it below. We read the text for the tricks scammers use, check every link against known phishing
                lists, and quote back exactly what gave it away. Nothing you paste is stored.
              </p>
            </div>
          }
        />
      </section>
    </>
  );
}
