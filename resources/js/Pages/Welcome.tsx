import { Head, Link } from '@inertiajs/react';

interface Props {
    auth: { user: { name: string } | null };
}

export default function Welcome({ auth }: Props) {
    return (
        <>
            <Head title="Ideaval — Build What Matters" />
            <div className="min-h-screen bg-white">
                {/* Nav */}
                <nav className="border-b border-gray-100">
                    <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                        <span className="text-xl font-bold text-indigo-600">Ideaval</span>
                        <div className="flex items-center gap-4">
                            {auth.user ? (
                                <Link href="/dashboard" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                                    Dashboard →
                                </Link>
                            ) : (
                                <>
                                    <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">Log in</Link>
                                    <Link href="/register" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                                        Start free trial
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </nav>

                {/* Hero */}
                <section className="max-w-4xl mx-auto px-6 py-24 text-center">
                    <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                        Use Case Driven Development
                    </div>
                    <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
                        Turn raw ideas into<br />
                        <span className="text-indigo-600">quantified build plans</span>
                    </h1>
                    <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
                        Dump your product idea. Ideaval structures it into use cases, scores them by ROI,
                        and schedules focused Claude Code build sessions — so you always know what to build next.
                    </p>
                    <div className="flex items-center justify-center gap-4">
                        <Link href="/register"
                            className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl text-base font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
                            Start free — 14 day Pro trial
                        </Link>
                        <Link href="/ingest"
                            className="px-8 py-3.5 border border-gray-300 text-gray-700 rounded-xl text-base font-semibold hover:bg-gray-50 transition-colors">
                            Try the ingestion form →
                        </Link>
                    </div>
                </section>

                {/* Features */}
                <section className="max-w-6xl mx-auto px-6 pb-24">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                icon: '💡',
                                title: 'Low-friction capture',
                                desc: 'Name it. Describe the problem. AI does the rest — structured use cases in seconds.',
                            },
                            {
                                icon: '📊',
                                title: 'ROI-ranked backlog',
                                desc: 'Every use case is scored by time saved ÷ complexity. No more gut-driven prioritization.',
                            },
                            {
                                icon: '⚡',
                                title: 'Build session ready',
                                desc: 'Schedule a Claude Code session and get a copy-ready context snapshot with everything you need.',
                            },
                        ].map(f => (
                            <div key={f.title} className="bg-gray-50 rounded-2xl p-7">
                                <div className="text-3xl mb-4">{f.icon}</div>
                                <h3 className="font-semibold text-gray-900 text-lg mb-2">{f.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Pricing */}
                <section className="bg-gray-50 py-20">
                    <div className="max-w-4xl mx-auto px-6">
                        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Simple pricing</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                { name: 'Free', price: '$0', features: ['2 projects', '20 use cases', '50 AI credits/mo', '5 build sessions'] },
                                { name: 'Pro', price: '$19/mo', features: ['Unlimited projects', 'Unlimited use cases', '500 AI credits/mo', 'Unlimited sessions'], highlight: true },
                                { name: 'Team', price: '$49/mo', features: ['Everything in Pro', '2,000 AI credits/mo', 'Team collaboration', 'Priority support'] },
                            ].map(p => (
                                <div key={p.name} className={`rounded-2xl p-7 ${p.highlight ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'bg-white border border-gray-200'}`}>
                                    <h3 className={`font-bold text-lg mb-1 ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.name}</h3>
                                    <p className={`text-3xl font-bold mb-6 ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.price}</p>
                                    <ul className="space-y-2 mb-7">
                                        {p.features.map(f => (
                                            <li key={f} className={`text-sm flex items-center gap-2 ${p.highlight ? 'text-indigo-100' : 'text-gray-600'}`}>
                                                <span className={p.highlight ? 'text-indigo-200' : 'text-green-500'}>✓</span> {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <Link href="/register"
                                        className={`block text-center py-2.5 rounded-xl text-sm font-semibold transition-colors ${p.highlight ? 'bg-white text-indigo-600 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                                        Get started
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
                    © {new Date().getFullYear()} Ideaval. Built by FTS.
                </footer>
            </div>
        </>
    );
}
