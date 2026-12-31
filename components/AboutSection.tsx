export function AboutSection() {
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title" className="relative z-10 bg-soft text-black cinema:bg-transparent cinema:pb-[20svh] wide:z-30 cinema:wide:h-[170svh] cinema:wide:pb-0">
      {/* On tall screens the cursor holds this window while the text passes beneath it */}
      <div aria-hidden className="sticky top-0 z-10 hidden h-[44svh] bg-[linear-gradient(#fff_82%,#fff0)] cinema:compact:block" />
      <div className="gutter py-24 cinema:compact:py-0 cinema:wide:sticky cinema:wide:top-0 cinema:wide:flex cinema:wide:min-h-svh cinema:wide:flex-col cinema:wide:justify-between cinema:wide:pb-14 cinema:wide:pt-28 cinema:short:pb-6 cinema:short:pt-16">
        <h2 id="about-title" className="display t-xl wide:max-w-[12ch]">Curiosity drives creativity.</h2>
        <div className="mt-10 grid gap-5 text-slate wide:ml-auto wide:w-[52vw] wide:grid-cols-2 wide:gap-x-10 wide:gap-y-6 cinema:wide:mt-0">
          <p className="font-display text-[clamp(1.3rem,min(1.9vw,3.6svh),2rem)] font-semibold leading-[1.18] tracking-[-0.03em] text-black wide:col-span-2">
            I&rsquo;m Raunak Singh, a creative designer and web developer passionate about transforming ideas into meaningful digital experiences.
          </p>
          <p className="copy">My work sits at the intersection of design, technology and business.</p>
          <p className="copy">I enjoy creating visual identities, developing websites, exploring emerging technologies and experimenting with new ways to bring ideas to life.</p>
          <p className="copy wide:col-start-2">I believe great digital experiences should not only look beautiful &mdash; they should have purpose.</p>
        </div>
      </div>
    </section>
  );
}
