import Link from 'next/link';
import { ArrowRight, Zap, Shield, Globe } from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant Transactions',
    desc: 'Sub-second finality on Sui means your NFTs list and sell before you blink.',
  },
  {
    icon: Shield,
    title: 'Native Kiosk Standard',
    desc: 'Built on Sui\'s battle-tested Kiosk primitive — no custom marketplace contract risk.',
  },
  {
    icon: Globe,
    title: 'Decentralized',
    desc: 'Wallet-centric. No accounts, no servers, no custodians. Just you and the chain.',
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-neon-blue/5 blur-[120px]" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-neon-violet/5 blur-[100px]" />
        <div className="absolute inset-0 bg-grid-pattern" />
      </div>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-6 pt-28 pb-20 text-center">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-neon-blue mb-8">
          <Zap size={14} />
          <span>Powered by Sui Kiosk Standard</span>
        </div>

        <h1 className="font-display italic text-6xl md:text-8xl text-ink-50 leading-none mb-6">
          The Future of<br />
          <span className="gradient-text">Digital Ownership</span>
        </h1>

        <p className="text-ink-300 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
          Create, trade, and collect extraordinary NFTs on the Sui blockchain.
          No middlemen. No compromise.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/marketplace"
            className="btn-neon inline-flex items-center gap-2 px-8 py-4 text-base font-semibold"
          >
            Explore Market <ArrowRight size={18} />
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-ink-700 text-ink-200 hover:border-neon-blue hover:text-ink-50 transition-colors text-base font-semibold"
          >
            Create NFT
          </Link>
        </div>

        {/* Floating NFT cards preview */}
        <div className="mt-24 relative flex items-end justify-center gap-4 md:gap-8">
          {[
            { bg: 'from-purple-500 to-pink-500',   label: '#1',   rotate: '-rotate-6',   mt: 'mt-8' },
            { bg: 'from-blue-500 to-cyan-500',      label: '#2',   rotate: 'rotate-0',    mt: 'mt-0' },
            { bg: 'from-orange-500 to-yellow-500',  label: '#3',   rotate: 'rotate-6',    mt: 'mt-8' },
          ].map(({ bg, label, rotate, mt }) => (
            <div
              key={label}
              className={`${rotate} ${mt} w-40 md:w-56 animate-float`}
              style={{ animationDelay: label === '#1' ? '0s' : label === '#2' ? '2s' : '4s' }}
            >
              <div className={`aspect-square rounded-2xl bg-gradient-to-br ${bg} shadow-2xl`} />
              <div className="glass rounded-xl mt-2 px-3 py-2">
                <p className="text-ink-400 text-xs font-mono">SuiMarket {label}</p>
                <p className="text-ink-50 text-sm font-semibold">0.5 SUI</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative max-w-7xl mx-auto px-6 py-24">
        <h2 className="font-display italic text-4xl text-center text-ink-50 mb-14">
          Why SuiMarket?
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-2xl p-8 hover:border-neon-blue/30 transition-colors group">
              <div className="w-12 h-12 rounded-xl bg-neon-blue/10 flex items-center justify-center mb-5 group-hover:bg-neon-blue/20 transition-colors">
                <Icon size={22} className="text-neon-blue" />
              </div>
              <h3 className="text-ink-50 font-semibold text-lg mb-2">{title}</h3>
              <p className="text-ink-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative max-w-7xl mx-auto px-6 pb-24">
        <div className="glass rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-blue/10 to-neon-violet/10 pointer-events-none" />
          <h2 className="font-display italic text-4xl text-ink-50 mb-4 relative">
            Ready to start creating?
          </h2>
          <p className="text-ink-300 mb-8 relative">
            Connect your wallet and mint your first NFT in under 2 minutes.
          </p>
          <Link
            href="/create"
            className="btn-neon inline-flex items-center gap-2 px-8 py-4 text-base font-semibold"
          >
            Start Creating <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
