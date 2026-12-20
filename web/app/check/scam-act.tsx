import ScamChecker from "./scam-checker";
import ScamStory from "./scam-story";

// The scam check as one block: the scroll story (how a fake airdrop gets you, then how
// the check catches it) and the checker itself. Used as the /check page and as a
// section of the home page. Styles: app/home.css (needs a `.hm` ancestor).
// On home (`compact`) only the story shows; its button opens /check.
export default function ScamAct({ compact = false }: { compact?: boolean }) {
  const H = compact ? "h2" : "h1";
  return (
    <>
      <div className="hm-pin ss-pin">
        <section className="hm-hero">
          <H>
            <span className="hm-pre">The DM says</span>
            <span className="hm-code ss-code">jup<span className="ss-one">1</span>ter.ag</span>
            <span className="hm-post">We show you the trap.</span>
          </H>
          <div>
            <a href={compact ? "/check#check" : "#check"} className="hm-cta">Check a message</a>
          </div>
          <ScamStory />
        </section>
      </div>

      {!compact && (
      <section id="check" className="flex scroll-mt-24 flex-col gap-8 pt-10 pb-16">
        <div className="flex max-w-[720px] flex-col gap-3">
          <h2 className="m-0 font-serif text-[56px] leading-none font-normal sm:text-[88px]">
            Check <em className="text-fail">yours.</em>
          </h2>
          <p className="m-0 text-[17px] leading-[1.6] text-muted">
            Paste a DM, tweet, Telegram message or link. Nothing you paste is stored.
          </p>
        </div>
        <ScamChecker />
      </section>
      )}
    </>
  );
}
