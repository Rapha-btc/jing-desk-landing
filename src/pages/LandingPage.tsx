import { useState, useRef } from "react";
import { ShieldCheck, Scale, Landmark, ArrowRight, Play, Clock, Zap } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { TradeFlowDemo } from "../components/TradeFlowDemo";
import { useCountUp } from "../hooks/useCountUp";

// ---------------------------------------------------------------------------
// PLACEHOLDER DATA
// On the live desk these numbers come from the backend (real settled swaps).
// Here they are hard-coded sample values so the page renders on its own with
// no API. Tweak or replace freely - none of this is business logic.
// ---------------------------------------------------------------------------
const TOTAL_CLEARED_USD = 1_284_500; // sample headline number
const SAMPLE_FILLS = [
  { sbtc: 1.2500, txId: "0x0" },
  { sbtc: 0.8000, txId: "0x0" },
  { sbtc: 0.5000, txId: "0x0" },
  { sbtc: 0.3200, txId: "0x0" },
  { sbtc: 0.2100, txId: "0x0" },
  { sbtc: 0.1500, txId: "0x0" },
];

// The demo video is streamed from the live site so this repo stays small.
const DEMO_VIDEO_URL = "https://jingswap.com/RfqDeskDemo.mp4";

// Matrix-style scrolling band of the sBTC we've cleared - biggest first, looping.
function ClearedTicker() {
  const top = [...SAMPLE_FILLS].sort((a, b) => b.sbtc - a.sbtc);
  const loop = [...top, ...top]; // duplicate so the marquee loops seamlessly
  return (
    <div
      className="relative w-full max-w-2xl overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <div className="flex w-max animate-marquee gap-6 py-1">
        {loop.map((f, i) => (
          <span
            key={i}
            className="font-mono text-xs text-[#33ff77] whitespace-nowrap tabular-nums"
            style={{ textShadow: "0 0 6px rgba(51,255,119,0.5)" }}
          >
            {f.sbtc.toLocaleString(undefined, {
              minimumFractionDigits: 4,
              maximumFractionDigits: 4,
            })}{" "}
            <span className="text-[#33ff77]/60">BTC cleared</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const LandingPage = () => {
  const revealRef = useReveal();
  const animatedCleared = useCountUp(TOTAL_CLEARED_USD, 1800);

  // The demo autoplays muted+looping as a preview; clicking it restarts from
  // the top, unmutes, and shows native controls - playing in place, no modal.
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const activateVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.loop = false;
    v.currentTime = 0;
    setVideoPlaying(true);
    void v.play();
  };

  return (
    <div ref={revealRef} className="min-h-screen bg-transparent">
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 md:py-20">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-jing-500/[0.04] blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl">
          {/* Matrix-green scrolling band of cleared swaps */}
          <div className="mb-8 flex justify-center w-full">
            <ClearedTicker />
          </div>

          <div className="inline-flex items-center gap-2 bg-jing-500/10 border border-jing-500/20 rounded-full px-4 py-1.5 mb-8 animate-fade-in-up">
            <div className="w-2 h-2 rounded-full bg-jing-500 animate-pulse-dot" />
            <span className="text-xs text-jing-400 font-medium tracking-wide uppercase">
              RFQ desk
            </span>
          </div>

          <h1 className="text-5xl md:text-8xl font-bold text-white mb-6 animate-fade-in-up leading-tight">
            Institutional size.
            <br />
            <span className="text-jing-400">Firm quotes.</span>
          </h1>

          <p
            className="text-lg md:text-2xl text-white/70 font-medium mb-2 max-w-2xl animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            The KYB'd OTC desk on Stacks, Bitcoin's execution layer
          </p>
          <p
            className="text-base md:text-lg text-white/50 font-medium mb-10 max-w-2xl animate-fade-in-up"
            style={{ animationDelay: "0.25s" }}
          >
            No MEV - no matter the size.
          </p>

          {/* Total Cleared - big */}
          <div
            className="animate-fade-in-up mb-10"
            style={{ animationDelay: "0.3s" }}
          >
            <p className="text-xs uppercase tracking-widest text-white/40 mb-2">
              Total Cleared
            </p>
            <p className="text-5xl md:text-7xl font-mono font-bold text-green-400 tabular-nums">
              {`$${animatedCleared.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
            </p>
          </div>

          <div
            className="flex flex-col sm:flex-row items-center gap-3 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            <a
              href="#"
              className="rounded-lg bg-jing-500 text-white text-base font-semibold h-12 px-8 inline-flex items-center justify-center hover:bg-jing-400 transition-colors"
            >
              Open the desk
            </a>
            <a
              href="#kyb"
              className="rounded-lg border border-jing-500/40 text-jing-300 text-base font-semibold h-12 px-8 inline-flex items-center justify-center hover:bg-jing-500/10 transition-colors"
            >
              Get whitelisted
            </a>
          </div>
        </div>

        {/* Key stats */}
        <div
          className="grid grid-cols-3 gap-8 md:gap-16 mt-16 animate-fade-in-up"
          style={{ animationDelay: "0.8s" }}
        >
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-mono font-bold text-white">0</p>
            <p className="text-xs text-white/50 mt-1">Slippage</p>
          </div>
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-mono font-bold text-white">0</p>
            <p className="text-xs text-white/50 mt-1">MEV</p>
          </div>
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-mono font-bold text-white">100%</p>
            <p className="text-xs text-white/50 mt-1">KYB</p>
          </div>
        </div>
      </section>

      {/* Video demo - right after the hero */}
      <section className="px-4 py-16 md:py-24 max-w-4xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-2 reveal">
          <span className="heading-accent-jing">See the desk in action</span>
        </h2>
        <p className="text-center text-white/50 text-sm mb-8 reveal" data-delay="80">
          A full RFQ trade, end to end. Click to watch with sound.
        </p>
        <div className="reveal" data-delay="120">
          <div className="relative">
            <video
              ref={videoRef}
              className="w-full rounded-xl border border-white/10"
              muted={!videoPlaying}
              loop={!videoPlaying}
              autoPlay
              playsInline
              controls={videoPlaying}
              onClick={activateVideo}
            >
              <source src={DEMO_VIDEO_URL} type="video/mp4" />
            </video>
            {/* Play-with-sound overlay - only while the muted preview loops */}
            {!videoPlaying && (
              <button
                type="button"
                onClick={activateVideo}
                aria-label="Play with sound"
                className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/10 hover:bg-black/20 transition-colors group"
              >
                <span className="flex items-center gap-2 rounded-full bg-black/60 backdrop-blur px-5 py-2.5 text-white text-sm font-medium border border-white/20 group-hover:scale-105 transition-transform">
                  <Play size={16} className="fill-white" /> Play with sound
                </span>
              </button>
            )}
          </div>
          <p className="text-center text-sm mt-3">
            <span className="text-white/50">by </span>
            <a
              href="https://x.com/_StudioSam"
              target="_blank"
              rel="noreferrer"
              className="text-jing-400 hover:text-jing-300 font-medium"
            >
              @_StudioSam
            </a>
          </p>
        </div>
      </section>

      {/* How a trade works */}
      <TradeFlowDemo />

      {/* Why an RFQ desk */}
      <section className="px-4 py-16 md:py-24 max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10 reveal">
          <span className="heading-accent-jing">Why an OTC desk, not an AMM</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 reveal" data-delay="120">
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
            <Scale className="text-jing-400 mb-3" size={22} />
            <h3 className="text-white font-semibold mb-2">No AMM bleed</h3>
            <p className="text-white/55 text-sm leading-relaxed">
              Prices come from CEX order-book depth, not a bonding curve.
              Size does not move the price against you, and mempool bots have
              nothing to sandwich - your price is fixed by your signature,
              not by execution order.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
            <ShieldCheck className="text-jing-400 mb-3" size={22} />
            <h3 className="text-white font-semibold mb-2">On-chain trust model</h3>
            <p className="text-white/55 text-sm leading-relaxed">
              Escrow in the market contract, client-signed exact amounts, a
              native on-chain price band sanity-checking every fix, and a
              permissionless reclaim path. The desk can fail - your funds
              cannot get stuck.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
            <Landmark className="text-jing-400 mb-3" size={22} />
            <h3 className="text-white font-semibold mb-2">KYB'd counterparties</h3>
            <p className="text-white/55 text-sm leading-relaxed">
              Both sides of the market are whitelisted on-chain: verified
              businesses and stacking pools as clients, verified market makers
              as desks. B2B recourse backs every trade -{" "}
              <a href="#makers" className="text-jing-400 hover:text-jing-300 underline">
                meet the market makers
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Stacking pools - manual path vs the desk */}
      <section id="pools" className="px-4 py-16 md:py-24 max-w-5xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-4 reveal">
          <span className="heading-accent-jing">Built for stacking pools</span>
        </h2>
        <p className="text-white/50 text-center mb-10 max-w-2xl mx-auto reveal" data-delay="80">
          Pools earn sBTC and owe STX. Doing that swap by hand is the slow part.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 reveal" data-delay="120">
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
            <Clock className="text-white/40 mb-3" size={22} />
            <h3 className="text-white font-semibold mb-2">The manual path</h3>
            <p className="text-white/55 text-sm leading-relaxed">
              Withdraw through the sBTC bridge, then deposit to a CEX. That is
              several Bitcoin transactions, each one waiting on confirmations,
              before you have even placed an order. The price moves the whole
              time you are in transit.
            </p>
          </div>

          <div className="rounded-2xl border border-jing-500/30 bg-jing-500/[0.04] p-6">
            <Zap className="text-jing-400 mb-3" size={22} />
            <h3 className="text-white font-semibold mb-2">The desk</h3>
            <p className="text-white/55 text-sm leading-relaxed">
              One signed quote, $20k clips at a time. You sign a SIP-018
              message, we fix the price, source the STX on Kraken, and settle
              atomically against your escrowed sBTC. No bridge round trip, no
              exchange deposit, no waiting on Bitcoin confirmations.
            </p>
          </div>
        </div>

        <div
          className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 reveal"
          data-delay="160"
        >
          <p className="text-white/55 text-sm leading-relaxed">
            The fix carries at most{" "}
            <span className="text-white font-medium">20 bps of drift</span> from
            the quote you signed, enforced on-chain by the market contract - in
            practice it has been none. The first POC market maker is live,
            hedging on Kraken the moment the quote fixes.
          </p>
        </div>
      </section>

      {/* KYB funnel */}
      <section id="kyb" className="px-4 py-16 md:py-24 max-w-3xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-4 reveal">
          <span className="heading-accent-jing">Get whitelisted</span>
        </h2>
        <p className="text-white/50 text-center mb-8 max-w-2xl mx-auto reveal" data-delay="80">
          Trading on the desk is permissioned. Whitelisting is a one-time
          KYB review, then your principal is added on-chain.
        </p>

        <div className="rounded-2xl border border-jing-500/30 bg-jing-500/[0.04] p-6 md:p-8 reveal" data-delay="120">
          <h3 className="text-white font-semibold mb-3">What we need from you</h3>
          <ul className="space-y-2 text-white/70 text-sm leading-relaxed mb-6">
            <li>1. Entity name and jurisdiction (or stacking-pool identity)</li>
            <li>2. Registration number / proof of incorporation</li>
            <li>3. A contact name and email</li>
            <li>4. The Stacks principal you will trade from</li>
            <li>5. Your current needs, venues, and monthly volume</li>
          </ul>
          <h3 className="text-white font-semibold mb-3">What happens next</h3>
          <p className="text-white/55 text-sm leading-relaxed mb-6">
            Fill the KYB form. We review, then whitelist your principal
            on-chain - once activated you are trading at the desk.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="#"
              className="rounded-lg bg-jing-500 text-white text-sm font-semibold h-11 px-6 inline-flex items-center justify-center gap-2 hover:bg-jing-400 transition-colors"
            >
              Start KYB form <ArrowRight size={15} />
            </a>
            <span className="text-white/40 text-sm inline-flex items-center">
              or DM{" "}
              <a href="https://x.com/JingSwap_v2" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-jing-300 underline ml-1">
                @JingSwap_v2
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* Contracts */}
      <section className="px-4 py-16 md:py-20 max-w-3xl mx-auto text-center">
        <h2 className="text-xl md:text-2xl font-bold text-white mb-3 reveal">
          <span className="heading-accent-jing">Verify us on-chain</span>
        </h2>
        <p className="text-white/50 text-sm mb-6 reveal" data-delay="80">
          The RFQ contract and the first market maker's safe are open source
          and live on mainnet.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm reveal" data-delay="120">
          <a
            href="https://explorer.stxer.xyz/address/SPV9K21TBFAK4KNRJXF5DFP8N7W46G4V9RCJDC22.rfq-sbtc-stx-jing-v2-3"
            target="_blank"
            rel="noopener noreferrer"
            className="text-jing-400 hover:text-jing-300 underline"
          >
            RFQ contract
          </a>
          <a href="#makers" className="text-jing-400 hover:text-jing-300 underline">
            Yguazu Capital LLC (first MM)
          </a>
          <a
            href="https://github.com/Rapha-btc/jing-contracts-v3"
            target="_blank"
            rel="noopener noreferrer"
            className="text-jing-400 hover:text-jing-300 underline"
          >
            GitHub
          </a>
        </div>
      </section>

      {/* Market makers */}
      <section id="makers" className="px-4 py-16 md:py-24 max-w-4xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-4 reveal">
          <span className="heading-accent-jing">Meet the market makers</span>
        </h2>
        <p className="text-white/50 text-center mb-10 max-w-2xl mx-auto reveal" data-delay="80">
          Every quote is backed by a KYB'd desk operating through its own
          on-chain safe. Clients always know their counterparty.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 reveal" data-delay="120">
          {/* Current MM */}
          <a
            href="#"
            className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 hover:border-jing-500/40 hover:bg-white/[0.05] transition-colors flex items-center gap-4"
          >
            <img
              src="/partners/yguazu.svg"
              alt="Yguazu Capital LLC"
              className="h-12 w-12 rounded-lg shrink-0"
            />
            <div>
              <p className="text-white font-semibold">Yguazu Capital LLC</p>
              <p className="text-white/50 text-sm mt-0.5">
                First MM affiliate - sBTC / STX. Verify on-chain.
              </p>
            </div>
          </a>

          {/* Onboarding CTA */}
          <a
            href="#kyb"
            className="rounded-2xl border border-dashed border-jing-500/40 bg-jing-500/[0.04] p-6 hover:bg-jing-500/[0.08] transition-colors flex items-center gap-4"
          >
            <div className="h-12 w-12 rounded-lg border border-jing-500/40 flex items-center justify-center shrink-0 text-jing-300 text-2xl font-light">
              +
            </div>
            <div>
              <p className="text-white font-semibold">Become a market maker</p>
              <p className="text-white/50 text-sm mt-0.5">
                Run a desk? Whitelist with Jing and quote sBTC pairs. KYB
                applies to makers too.
              </p>
            </div>
          </a>
        </div>
      </section>

      {/* Backers / support */}
      <section className="px-4 pb-20 max-w-3xl mx-auto text-center">
        <p className="text-xs uppercase tracking-widest text-white/40 mb-8 reveal">
          Backed &amp; supported by
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8 reveal" data-delay="80">
          <div className="flex flex-col items-center gap-2">
            <img
              src="/partners/stacks-endowment.jpg"
              alt="Stacks Endowment"
              className="h-12 w-12 rounded-lg object-contain opacity-90"
            />
            <span className="text-xs text-white/50">
              Stacks Endowment
              <span className="block text-white/30">Grant Q2 2026</span>
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <img
              src="/partners/fastpool.svg"
              alt="Fast Pool"
              className="h-12 w-auto opacity-90"
            />
            <span className="text-xs text-white/50">
              Fast Pool
              <span className="block text-white/30">POC partner</span>
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <img
              src="/partners/stacks.png"
              alt="Stacks"
              className="h-12 w-auto opacity-90"
            />
            <span className="text-xs text-white/50">
              Stacks
              <span className="block text-white/30">Bitcoin L2</span>
            </span>
          </div>
        </div>
      </section>

      <div className="h-12" />
    </div>
  );
};

export default LandingPage;
