import { useEffect, useRef, useState } from "react";

/**
 * The screen recording of a real RFQ trade, with the five protocol steps
 * highlighting in time with it.
 *
 * Served from the live site (like the other demo video) so this repo stays
 * small. Drop the converted mp4 at jingswap-fe/public/ under this name.
 */
const FLOW_VIDEO_URL = "https://jingswap.com/RfqFlowDemo.mp4";

/**
 * `at` is the second in the video where each step begins. These are the ONLY
 * numbers to touch when the recording is re-cut - the highlight, the progress
 * bar and click-to-seek all read from here.
 */
const STEPS: { at: number; title: string; body: string }[] = [
  {
    at: 0,
    title: "Escrow and open",
    body: "The client locks sBTC in the RFQ contract and opens the request. The funds sit in the contract, never with the desk, and are reclaimable if nothing fills.",
  },
  {
    at: 22,
    title: "Quotes stream off-chain",
    body: "The desk quotes continuously as intent messages. No gas, no transaction, no commitment until the client decides to accept.",
  },
  {
    at: 33,
    title: "One signature",
    body: "The client accepts by signing a SIP-018 message. The signature names the winning market maker and carries the bounds: amount, premium ceiling and expiry.",
  },
  {
    at: 40,
    title: "Price fixed on-chain",
    body: "That signature fixes the price on-chain while the market maker hedges on a CEX. The client never sends a second transaction.",
  },
  {
    at: 56,
    title: "The desk settles",
    body: "Payout comes from a safe with 2FA on withdrawals. Here it lands within a couple of blocks; in production it can take longer when the asset is being bridged from a CEX onto Stacks.",
  },
];

export function TradeFlowDemo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0); // 0..1 within the active step

  // Drive the highlight from the video clock rather than a timer, so the two
  // can never drift apart - including after a seek, a stall, or a loop.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      const t = v.currentTime;
      let i = 0;
      for (let s = 0; s < STEPS.length; s++) if (t >= STEPS[s].at) i = s;
      setActive(i);
      const start = STEPS[i].at;
      const end = STEPS[i + 1]?.at ?? (v.duration || start + 8);
      const span = end - start || 1;
      setProgress(Math.min(1, Math.max(0, (t - start) / span)));
    };
    v.addEventListener("timeupdate", onTime);
    return () => v.removeEventListener("timeupdate", onTime);
  }, []);

  const seekTo = (i: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = STEPS[i].at;
    void v.play().catch(() => {
      /* autoplay policies - the click itself usually satisfies them */
    });
  };

  return (
    <section className="px-4 py-16 md:py-24 max-w-6xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-2 reveal">
        <span className="heading-accent-jing">How a trade works</span>
      </h2>
      <p
        className="text-white/50 text-center text-sm mb-10 max-w-2xl mx-auto reveal"
        data-delay="80"
      >
        A real trade, start to finish. Quoting is free and off-chain; the client
        signs once and the desk does the rest.
      </p>

      <div
        className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 lg:gap-8 items-start reveal"
        data-delay="120"
      >
        {/* Video. Sticky on every size, not just desktop: on a phone the steps
            stack underneath, so without this the demo scrolls out of view
            exactly when the highlighting starts to mean something. */}
        <div className="sticky top-14 z-10 -mx-4 bg-gray-950/85 px-4 py-2 backdrop-blur lg:top-24 lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
          <video
            ref={videoRef}
            className="w-full rounded-xl border border-white/10 bg-black"
            muted
            loop
            autoPlay
            playsInline
            preload="metadata"
          >
            <source src={FLOW_VIDEO_URL} type="video/mp4" />
          </video>
        </div>

        {/* Steps */}
        <ol className="space-y-2">
          {STEPS.map((s, i) => {
            const isActive = i === active;
            const isDone = i < active;
            return (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => seekTo(i)}
                  className={`relative w-full overflow-hidden rounded-xl border p-4 text-left transition-colors ${
                    isActive
                      ? "border-jing-500/40 bg-jing-500/[0.07]"
                      : "border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04]"
                  }`}
                >
                  {/* Time remaining on this step, as a hairline at the bottom */}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-0 h-[2px] bg-jing-400/70 transition-[width] duration-200 ease-linear"
                      style={{ width: `${progress * 100}%` }}
                    />
                  )}
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                        isActive
                          ? "border-jing-500/50 bg-jing-500/20 text-jing-200"
                          : isDone
                            ? "border-jing-500/25 bg-jing-500/10 text-jing-400/70"
                            : "border-white/10 bg-white/[0.04] text-white/40"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <h3
                        className={`font-semibold transition-colors ${
                          isActive ? "text-white" : "text-white/70"
                        }`}
                      >
                        {s.title}
                      </h3>
                      <p
                        className={`mt-1 text-sm leading-relaxed transition-colors ${
                          isActive ? "text-white/65" : "text-white/40"
                        }`}
                      >
                        {s.body}
                      </p>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
