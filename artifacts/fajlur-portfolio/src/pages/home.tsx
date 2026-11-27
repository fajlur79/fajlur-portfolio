import { WaveSurface } from "@/components/wave-surface";
import type { Badge, FeedStatus, Project } from "@workspace/api-client-react";
import { getGetPortfolioQueryKey, useGetPortfolio } from "@workspace/api-client-react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download, GitFork, Mail, MapPin, Menu, Pin, RotateCw, Star, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { SiCredly, SiGithub } from "react-icons/si";

const EMAIL = "contact@fajlur79.me";
const GH = "https://github.com/fajlur79";
const LI = "https://www.linkedin.com/in/fajlur79/";
const CREDLY = "https://www.credly.com/users/fajlur79/badges/credly";
const WHATSAPP_URL = `https://wa.me/917384576876?text=${encodeURIComponent("Hi Fajlur, I saw your portfolio and would like to connect.")}`;

const NAV = [
    ["about", "Approach"],
    ["work", "Work"],
    ["stack", "Stack"],
    ["certs", "Credentials"],
    ["education", "Education"],
    ["contact", "Contact"],
] as const;

const ENRICH: Record<string, { note: string; stack: string[] }> = {
    shortlink: {
        note: "High-availability URL shortener — Node.js service with a Redis hot path, containerised behind NGINX, infrastructure provisioned on AWS with Terraform.",
        stack: ["Node.js", "Redis", "Docker", "NGINX", "Terraform", "AWS"],
    },
    "shortlink-k8s": {
        note: "ShortLink taken to Kubernetes: the same service, orchestrated declaratively.",
        stack: ["Kubernetes", "Docker", "Redis"],
    },
    "zero-trust-hybrid-cloud-bridge": {
        note: "A zero-trust bridge between on-prem and cloud networks over WireGuard tunnels, fully codified in Terraform.",
        stack: ["WireGuard", "Terraform", "Zero-trust"],
    },
    "graviton-nbody-sim": {
        note: "Gravitational N-body simulation in C, pushing the force computation onto the GPU with OpenGL compute shaders, rendered via Raylib.",
        stack: ["C", "OpenGL", "GLSL", "Raylib"],
    },
};

const STACK: [string, string[]][] = [
    ["Cloud & IaC", ["AWS", "Google Cloud", "Terraform", "CI/CD"]],
    ["Containers & Edge", ["Docker", "Kubernetes", "NGINX"]],
    ["Networks", ["WireGuard", "Zero-trust networking"]],
    ["Systems", ["Linux (Arch)", "Bash", "Fish", "C", "GLSL"]],
    ["Application", ["Python", "JavaScript", "TypeScript", "Node.js", "Express"]],
    ["Data", ["Redis", "MySQL"]],
];

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
    const reduce = useReducedMotion();
    return (
        <motion.div
            className={className}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
        >
            {children}
        </motion.div>
    );
}

function SectionHead({ n, title, kicker }: { n: string; title: string; kicker: string }) {
    return (
        <Reveal className="mb-10 md:mb-14 grid md:grid-cols-[140px_1fr] gap-4 items-end border-b border-foreground/15 pb-6">
            <span className="font-mono text-xs tracking-widest text-primary"></span>
            <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">{kicker}</p>
                <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[0.95]">{title}</h2>
            </div>
        </Reveal>
    );
}

function Nav() {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState("");
    useEffect(() => {
        const obs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), {
            rootMargin: "-45% 0px -50% 0px",
        });
        NAV.forEach(([id]) => {
            const el = document.getElementById(id);
            if (el) obs.observe(el);
        });
        return () => obs.disconnect();
    }, []);
    return (
        <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-background/80 border-b border-foreground/10">
            <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
                <a href="#top" className="font-mono text-sm font-bold tracking-tight" data-testid="link-home">
                    fajlur<span className="text-primary">79</span>
                    <span className="caret text-primary">_</span>
                </a>
                <nav className="hidden md:flex items-center gap-1">
                    {NAV.map(([id, label]) => (
                        <a
                            key={id}
                            href={`#${id}`}
                            data-testid={`link-nav-${id}`}
                            className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider rounded-full transition-colors ${active === id ? "bg-foreground text-background" : "hover:text-primary"}`}
                        >
                            {label}
                        </a>
                    ))}
                    <a
                        href="/resume.pdf"
                        download
                        data-testid="link-resume-nav"
                        className="ml-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-[hsl(15.82_64.71%_33.33%)] hover:-translate-y-0.5 transition-all"
                    >
                        <Download className="h-3.5 w-3.5" /> Resume
                    </a>
                </nav>
                <button
                    className="md:hidden p-2"
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle menu"
                    aria-expanded={open}
                    data-testid="button-menu"
                >
                    {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>
            {open && (
                <nav className="md:hidden border-t border-foreground/10 bg-background px-5 py-4 flex flex-col gap-1">
                    {NAV.map(([id, label], i) => (
                        <a
                            key={id}
                            href={`#${id}`}
                            onClick={() => setOpen(false)}
                            data-testid={`link-mobile-${id}`}
                            className="py-3 flex justify-between font-mono text-sm border-b border-foreground/10"
                        >
                            <span>{label}</span>
                            <span className="text-muted-foreground">0{i + 1}</span>
                        </a>
                    ))}
                    <a
                        href="/resume.pdf"
                        download
                        className="mt-3 py-3 text-center rounded-full bg-primary text-primary-foreground font-mono text-sm hover:bg-[hsl(15.82_64.71%_33.33%)]"
                        data-testid="link-resume-mobile"
                    >
                        Download resume
                    </a>
                </nav>
            )}
        </header>
    );
}

function Hero() {
    const reduce = useReducedMotion();
    const lines: [string, string][] = [
        ["Physics foundation.", "font-display font-medium"],
        ["MCA in progress.", "text-primary"],
        ["Cloud & systems.", ""],
    ];
    return (
        <section id="top" className="relative min-h-[100dvh] pt-24 pb-16 grid-paper overflow-hidden">
            <div className="mx-auto max-w-6xl px-5 grid lg:grid-cols-[1.05fr_1fr] gap-10 items-center min-h-[calc(100dvh-10rem)]">
                <div className="relative z-10">
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground flex items-center gap-2 mb-8">
                        <MapPin className="h-3.5 w-3.5 text-primary" /> Kolkata, 22.57° N · 88.36° E
                    </p>
                    <h1 className="text-[9.5vw] sm:text-6xl lg:text-[3.65rem] font-extrabold leading-[0.98] tracking-[-0.04em]">
                        {lines.map(([l, c], i) => (
                            <motion.span
                                key={l}
                                className={`block ${c}`}
                                initial={reduce ? false : { opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.1 + i * 0.12, ease: [0.2, 0.7, 0.2, 1] }}
                            >
                                {l}
                            </motion.span>
                        ))}
                    </h1>
                    <motion.p
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="mt-8 max-w-xl text-lg text-muted-foreground leading-relaxed"
                        data-testid="text-intro"
                    >
                        I'm <strong className="text-foreground">Fajlur R. Chowdhury</strong> — a BSc Physics graduate
                        now pursuing a Master of Computer Applications (expected 2028). I build cloud infrastructure and
                        systems projects: physics taught me to model first, the MCA is giving me the computing depth,
                        and the cloud is where I put both to work.
                    </motion.p>
                    <motion.div
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.75 }}
                        className="mt-10 flex flex-wrap gap-3"
                    >
                        <a
                            href="#work"
                            data-testid="link-hero-work"
                            className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-[hsl(15.82_64.71%_33.33%)] transition-colors"
                        >
                            See the work <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                        </a>
                        <a
                            href="/resume.pdf"
                            download
                            data-testid="link-hero-resume"
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-input font-semibold hover:bg-muted transition-colors"
                        >
                            <Download className="h-4 w-4" /> resume.pdf
                        </a>
                    </motion.div>
                </div>
                <motion.div
                    initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.9 }}
                    className="relative w-full max-w-[580px] mx-auto"
                >
                    <WaveSurface />
                </motion.div>
            </div>
        </section>
    );
}

function Marquee() {
    const items = [
        "Terraform",
        "WireGuard",
        "Kubernetes",
        "C",
        "GLSL compute",
        "Redis",
        "NGINX",
        "Arch Linux",
        "AWS",
        "Google Cloud",
    ];
    return (
        <div
            className="bg-foreground text-background py-4 overflow-hidden border-y border-foreground"
            aria-hidden="true"
        >
            <div className="marquee flex w-max gap-10 font-mono text-sm uppercase tracking-widest">
                {[...items, ...items].map((t, i) => (
                    <span key={i} className="flex items-center gap-10">
                        {t}
                        <span className="text-primary">/</span>
                    </span>
                ))}
            </div>
        </div>
    );
}

function About() {
    const tenets = [
        [
            "Model it first",
            "Before writing Terraform, I draw the system: what flows where, what fails, what must never be trusted.",
        ],
        [
            "Trust nothing by default",
            "Networks are hostile until proven otherwise. Identity and encryption at every hop, not just the perimeter.",
        ],
        [
            "Measure, then optimise",
            "Performance is a physics problem — find the dominant term, then go as close to the metal as it takes.",
        ],
    ];
    return (
        <section id="about" className="py-24 md:py-36">
            <div className="mx-auto max-w-6xl px-5">
                <SectionHead n="01" kicker="Physics · MCA · Cloud" title="How I think." />
                <div className="grid md:grid-cols-[140px_1fr] gap-4">
                    <div />
                    <div>
                        <Reveal>
                            <p className="text-2xl md:text-4xl leading-snug tracking-tight max-w-4xl">
                                Physics taught me not to trust a result I can't derive. My
                                <span className="font-display font-medium text-primary"> ongoing MCA</span> is turning
                                that habit into computing depth, and my
                                <span className="font-display font-medium text-primary">
                                    {" "}
                                    cloud and systems projects
                                </span>{" "}
                                are where both get tested — I want to know why a packet takes the path it does, and why
                                a kernel runs as fast as it does.
                            </p>
                        </Reveal>
                        <div className="mt-16 grid md:grid-cols-3 gap-px bg-foreground/15 border border-foreground/15">
                            {tenets.map(([t, d], i) => (
                                <Reveal
                                    key={t}
                                    delay={i * 0.08}
                                    className="bg-background p-7 group hover:bg-card transition-colors"
                                >
                                    <span className="font-mono text-xs text-primary">axiom.{i + 1}</span>
                                    <h3 className="mt-4 text-xl font-bold">{t}</h3>
                                    <p className="mt-3 text-muted-foreground leading-relaxed">{d}</p>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-lg bg-foreground/10 ${className}`} />;
}

function ErrorPanel({ label, onRetry, message }: { label: string; onRetry: () => void; message?: string }) {
    return (
        <div
            className="border-2 border-dashed border-destructive/50 rounded-2xl p-10 text-center"
            data-testid={`error-${label}`}
        >
            <p className="font-mono text-xs uppercase tracking-widest text-destructive">signal lost</p>
            <p className="mt-3 text-lg">Couldn't load {label} right now.</p>
            {message && <p className="mt-1 text-sm text-muted-foreground">{message}</p>}
            <button
                onClick={onRetry}
                data-testid={`button-retry-${label}`}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background font-mono text-sm hover:bg-primary transition-colors"
            >
                <RotateCw className="h-4 w-4" /> Retry
            </button>
        </div>
    );
}

function SourceNote({
    s,
    label,
    onRetry,
    dark,
}: {
    s?: FeedStatus;
    label: string;
    onRetry: () => void;
    dark?: boolean;
}) {
    if (!s || s.status === "live") return null;
    const stale = s.status === "cached";
    return (
        <div
            role="status"
            data-testid={`status-source-${label}`}
            className={`mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${stale ? (dark ? "border-accent/40" : "border-primary/30 bg-primary/[0.08]") : "border-destructive/40 bg-destructive/[0.08]"}`}
        >
            <span className={stale ? "" : dark ? "text-primary-foreground" : "text-destructive"}>
                {stale
                    ? `Showing recently saved ${label}; the latest may not be included yet.`
                    : `${label[0].toUpperCase() + label.slice(1)} are temporarily unavailable.`}
            </span>
            <button
                onClick={onRetry}
                data-testid={`button-retry-source-${label}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs underline underline-offset-4 hover:opacity-80"
            >
                <RotateCw className="h-3.5 w-3.5" /> Try again
            </button>
        </div>
    );
}

function ProjectCard({ p, i, featured }: { p: Project; i: number; featured?: boolean }) {
    const e = ENRICH[p.name.toLowerCase()];
    const chips = Array.from(new Set([...(e?.stack ?? []), ...p.topics])).slice(0, 7);
    return (
        <Reveal delay={(i % 3) * 0.06} className={`min-w-0 ${featured && i === 0 ? "md:col-span-2" : ""}`}>
            <article
                data-testid={`card-project-${p.name}`}
                className="group relative h-full min-w-0 flex flex-col rounded-2xl border border-foreground/15 bg-card p-5 sm:p-7 hover:-translate-y-1 hover:border-foreground transition-all duration-300"
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                        {p.pinned && (
                            <span className="inline-flex items-center gap-1 text-primary">
                                <Pin className="h-3 w-3" />
                                pinned
                            </span>
                        )}
                        <span>{p.language || "—"}</span>
                    </div>
                    <div className="font-mono text-xs text-muted-foreground flex gap-3">
                        <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {p.stars}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <GitFork className="h-3 w-3" />
                            {p.forks}
                        </span>
                    </div>
                </div>
                <h3
                    className={`mt-5 [overflow-wrap:anywhere] font-extrabold tracking-tight group-hover:text-primary transition-colors ${featured && i === 0 ? "text-4xl md:text-5xl" : "text-2xl"}`}
                >
                    {p.name}
                </h3>
                <p className="mt-3 text-muted-foreground leading-relaxed flex-1">
                    {e?.note ?? (p.description || "No description on GitHub yet.")}
                </p>
                {e && p.description && (
                    <p className="mt-2 text-sm text-muted-foreground/80 italic">"{p.description}"</p>
                )}
                {chips.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                        {chips.map(c => (
                            <span key={c} className="font-mono text-[11px] px-2 py-1 rounded-md bg-muted">
                                {c}
                            </span>
                        ))}
                    </div>
                )}
                <div className="mt-6 pt-5 border-t border-foreground/10 flex gap-5 font-mono text-sm">
                    <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        data-testid={`link-repo-${p.name}`}
                        className="inline-flex items-center gap-1.5 hover:text-primary"
                    >
                        <SiGithub className="h-4 w-4" /> Source <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    {p.homepage && (
                        <a
                            href={p.homepage}
                            target="_blank"
                            rel="noreferrer"
                            data-testid={`link-homepage-${p.name}`}
                            className="inline-flex items-center gap-1.5 hover:text-primary"
                        >
                            Live <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                    )}
                </div>
            </article>
        </Reveal>
    );
}

function Work({
    projects,
    loading,
    error,
    retry,
    source,
}: {
    projects: Project[];
    loading: boolean;
    error: boolean;
    retry: () => void;
    source?: FeedStatus;
}) {
    const [lang, setLang] = useState("All");
    const [topic, setTopic] = useState<string | null>(null);
    const [showAll, setShowAll] = useState(false);
    const langs = useMemo(
        () => ["All", ...Array.from(new Set(projects.map(p => p.language).filter(Boolean))).sort()],
        [projects],
    );
    const pinned = projects.filter(p => p.pinned);
    const rest = projects
        .filter(p => !p.pinned)
        .filter(p => (lang === "All" || p.language === lang) && (!topic || p.topics.includes(topic)));
    return (
        <section id="work" className="py-24 md:py-36 bg-card/60 border-y border-foreground/10">
            <div className="mx-auto max-w-6xl px-5">
                <SectionHead n="02" kicker="From GitHub" title="Selected work." />
                <SourceNote s={source} label="projects" onRetry={retry} />
                {loading ? (
                    <div className="grid md:grid-cols-2 gap-5">
                        {[0, 1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-72" />
                        ))}
                    </div>
                ) : error ? (
                    <ErrorPanel label="projects" onRetry={retry} />
                ) : projects.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-foreground/25 p-12 text-center">
                        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                            0 repositories received
                        </p>
                        <p className="mt-3">
                            The GitHub feed returned nothing. Browse directly on{" "}
                            <a className="text-primary underline" href={GH} target="_blank" rel="noreferrer">
                                GitHub
                            </a>
                            .
                        </p>
                    </div>
                ) : (
                    <>
                        {pinned.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {pinned.map((p, i) => (
                                    <ProjectCard key={p.name} p={p} i={i} featured />
                                ))}
                            </div>
                        )}
                        {projects.some(p => !p.pinned) && (
                            <div className="mt-20">
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
                                    <h3 className="text-2xl font-bold">More repositories</h3>
                                    <div
                                        className="flex flex-wrap gap-1.5"
                                        role="group"
                                        aria-label="Filter by language"
                                    >
                                        {langs.map(l => (
                                            <button
                                                key={l}
                                                onClick={() => setLang(l)}
                                                data-testid={`button-lang-${l}`}
                                                aria-pressed={lang === l}
                                                className={`px-3 py-1.5 rounded-full font-mono text-xs border transition-colors ${lang === l ? "bg-foreground text-background border-foreground" : "border-foreground/20 hover:border-foreground"}`}
                                            >
                                                {l}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {topic && (
                                    <button
                                        onClick={() => setTopic(null)}
                                        data-testid="button-clear-topic"
                                        className="mb-5 inline-flex items-center gap-2 font-mono text-xs px-3 py-1.5 rounded-full bg-primary text-primary-foreground"
                                    >
                                        #{topic} <X className="h-3 w-3" />
                                    </button>
                                )}
                                {rest.length === 0 ? (
                                    <p className="font-mono text-sm text-muted-foreground py-10 text-center border border-dashed border-foreground/20 rounded-xl">
                                        No repositories match this filter.
                                    </p>
                                ) : (
                                    <ul className="divide-y divide-foreground/10 border-y border-foreground/10">
                                        {(showAll ? rest : rest.slice(0, 8)).map(p => (
                                            <li
                                                key={p.name}
                                                className="py-5 grid md:grid-cols-[1fr_auto] gap-3 items-start group"
                                                data-testid={`row-repo-${p.name}`}
                                            >
                                                <div>
                                                    <a
                                                        href={p.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-lg font-bold group-hover:text-primary transition-colors inline-flex items-center gap-1.5"
                                                        data-testid={`link-row-repo-${p.name}`}
                                                    >
                                                        {p.name}{" "}
                                                        <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </a>
                                                    {p.description && (
                                                        <p className="text-sm text-muted-foreground mt-1">
                                                            {p.description}
                                                        </p>
                                                    )}
                                                    {p.topics.length > 0 && (
                                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                                            {p.topics.map(t => (
                                                                <button
                                                                    key={t}
                                                                    onClick={() => setTopic(t)}
                                                                    data-testid={`button-topic-${t}`}
                                                                    className="font-mono text-[11px] text-primary hover:underline"
                                                                >
                                                                    #{t}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="font-mono text-xs text-muted-foreground flex gap-4">
                                                    <span>{p.language || "—"}</span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Star className="h-3 w-3" />
                                                        {p.stars}
                                                    </span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {rest.length > 8 && (
                                    <button
                                        onClick={() => setShowAll(!showAll)}
                                        data-testid="button-show-all"
                                        className="mt-6 font-mono text-sm underline underline-offset-4 hover:text-primary"
                                    >
                                        {showAll ? "Show fewer" : `Show all ${rest.length}`}
                                    </button>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}

function Stack() {
    return (
        <section id="stack" className="py-24 md:py-36">
            <div className="mx-auto max-w-6xl px-5">
                <SectionHead n="03" kicker="Tools I reach for" title="The stack, by layer." />
                <div className="border-t border-foreground/15">
                    {STACK.map(([layer, items], i) => (
                        <Reveal key={layer} delay={i * 0.04}>
                            <div className="group grid md:grid-cols-[140px_260px_1fr] gap-3 py-6 border-b border-foreground/15 items-baseline hover:bg-card transition-colors md:px-3">
                                <h3 className="text-xl font-bold">{layer}</h3>
                                <div className="flex flex-wrap gap-x-5 gap-y-2">
                                    {items.map(s => (
                                        <span
                                            key={s}
                                            className="font-mono text-base group-hover:translate-x-1 transition-transform"
                                        >
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

const CATS = ["All", "Google Cloud", "AWS", "Other"] as const;

function Certs({
    badges,
    loading,
    error,
    retry,
    source,
}: {
    badges: Badge[];
    loading: boolean;
    error: boolean;
    retry: () => void;
    source?: FeedStatus;
}) {
    const [cat, setCat] = useState<(typeof CATS)[number]>("All");
    const counts = useMemo(
        () =>
            Object.fromEntries(
                CATS.map(c => [c, c === "All" ? badges.length : badges.filter(b => b.category === c).length]),
            ),
        [badges],
    );
    const shown = useMemo(
        () =>
            [...badges]
                .filter(b => cat === "All" || b.category === cat)
                .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)),
        [badges, cat],
    );
    return (
        <section id="certs" className="py-24 md:py-36 bg-secondary text-secondary-foreground">
            <div className="mx-auto max-w-6xl px-5">
                <Reveal className="mb-10 grid md:grid-cols-[140px_1fr] gap-4 items-end border-b border-background/20 pb-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <p className="font-mono text-xs uppercase tracking-[0.2em] text-background/75 mb-2">
                                Verified on Credly
                            </p>
                            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[0.95]">
                                Credentials.
                            </h2>
                        </div>
                        <a
                            href={CREDLY}
                            target="_blank"
                            rel="noreferrer"
                            data-testid="link-credly"
                            className="inline-flex items-center gap-2 font-mono text-sm hover:text-accent"
                        >
                            <SiCredly className="h-5 w-5" /> Full profile <ArrowUpRight className="h-4 w-4" />
                        </a>
                    </div>
                </Reveal>
                <SourceNote s={source} label="credentials" onRetry={retry} dark />
                {!loading && !error && badges.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Filter by provider">
                        {CATS.map(c => (
                            <button
                                key={c}
                                onClick={() => setCat(c)}
                                disabled={counts[c] === 0 && c !== "All"}
                                aria-pressed={cat === c}
                                data-testid={`button-cat-${c}`}
                                className={`px-4 py-2 rounded-full font-mono text-xs border transition-colors disabled:opacity-30 ${cat === c ? "bg-primary border-primary text-primary-foreground" : "border-background/35 hover:border-background"}`}
                            >
                                {c} <span className="opacity-60 ml-1">{counts[c]}</span>
                            </button>
                        ))}
                    </div>
                )}
                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="h-56 rounded-xl bg-background/10 animate-pulse" />
                        ))}
                    </div>
                ) : error ? (
                    <ErrorPanel label="badges" onRetry={retry} />
                ) : badges.length === 0 ? (
                    <p className="py-12 text-center font-mono text-sm text-background/75">
                        No badges came back from Credly.{" "}
                        <a href={CREDLY} className="underline" target="_blank" rel="noreferrer">
                            View them there
                        </a>
                        .
                    </p>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {shown.map((b, i) => (
                            <Reveal key={b.id} delay={(i % 4) * 0.05}>
                                <a
                                    href={b.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    data-testid={`card-badge-${b.id}`}
                                    className="group h-full flex flex-col rounded-xl border border-background/20 p-5 hover:border-accent hover:bg-background/5 transition-colors"
                                >
                                    <div className="aspect-square flex items-center justify-center p-3">
                                        <img
                                            src={b.imageUrl}
                                            alt={b.name}
                                            loading="lazy"
                                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                    <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-accent">
                                        {b.category}
                                    </p>
                                    <h3 className="mt-1 text-sm font-semibold leading-snug flex-1">{b.name}</h3>
                                    <p className="mt-2 font-mono text-[11px] text-background/70">
                                        {b.issuer} ·{" "}
                                        {b.issuedAt
                                            ? new Date(b.issuedAt).toLocaleDateString(undefined, {
                                                  year: "numeric",
                                                  month: "short",
                                              })
                                            : ""}
                                    </p>
                                </a>
                            </Reveal>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

function Education() {
    const items = [
        [
            "Ongoing · expected 2028",
            "Master of Computer Applications",
            "Aliah University, Kolkata",
            "In progress. The computing half of the trajectory, studied alongside hands-on cloud and systems projects.",
        ],
        [
            "Completed 2025",
            "BSc (Hons) Physics",
            "University of Calcutta",
            "Completed. Where the first-principles habit was formed.",
        ],
    ];
    return (
        <section id="education" className="py-24 md:py-36">
            <div className="mx-auto max-w-6xl px-5">
                <SectionHead n="05" kicker="The trajectory" title="Education." />
                <div className="relative md:ml-[140px] border-l-2 border-foreground/15 pl-8 space-y-14">
                    {items.map(([when, deg, inst, note], i) => (
                        <Reveal key={deg} delay={i * 0.1} className="relative">
                            <span className="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                            <p className="font-mono text-xs uppercase tracking-wider text-primary">{when}</p>
                            <h3 className="mt-2 text-2xl md:text-3xl font-bold">{deg}</h3>
                            <p className="text-xl text-muted-foreground">{inst}</p>
                            <p className="mt-3 max-w-xl text-muted-foreground">{note}</p>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Contact({ profileUrl }: { profileUrl?: string }) {
    const links = [
        ["GitHub", profileUrl || GH, <SiGithub key="g" className="h-5 w-5" />],
        ["LinkedIn", LI, <FaLinkedin key="l" className="h-5 w-5" />],
        ["Credly", CREDLY, <SiCredly key="c" className="h-5 w-5" />],
    ] as const;
    return (
        <section
            id="contact"
            className="py-24 md:py-36 bg-secondary text-secondary-foreground relative overflow-hidden"
        >
            <div className="mx-auto max-w-6xl px-5 relative">
                <p className="font-mono text-xs tracking-widest text-accent">open channel</p>
                <Reveal>
                    <h2 className="mt-6 text-5xl md:text-8xl font-extrabold tracking-[-0.04em] leading-[0.9]">
                        Let's talk
                        <br />
                        <span className="font-display font-medium">systems.</span>
                    </h2>
                </Reveal>
                <div className="mt-12 flex flex-nowrap items-center gap-4 sm:gap-6" data-testid="contact-direct-links">
                    <a
                        href={`mailto:${EMAIL}`}
                        data-testid="link-email"
                        className="group inline-flex min-h-11 items-center gap-2 sm:gap-3 whitespace-nowrap text-sm sm:text-xl md:text-3xl font-sans border-b-2 border-secondary-foreground/40 hover:border-secondary-foreground transition-colors"
                    >
                        <Mail className="h-4 w-4 sm:h-6 sm:w-6 shrink-0" aria-hidden="true" /> {EMAIL}
                        <ArrowUpRight
                            className="hidden sm:block h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </a>
                    <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="link-whatsapp"
                        aria-label="Message Fajlur on WhatsApp (opens in a new tab)"
                        title="Chat on WhatsApp"
                        className="inline-flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full border border-secondary-foreground/40 text-secondary-foreground hover:border-accent hover:text-accent transition-colors"
                    >
                        <FaWhatsapp className="h-6 w-6" aria-hidden="true" />
                    </a>
                </div>
                <div className="mt-14 flex flex-wrap gap-3">
                    {links.map(([label, href, icon]) => (
                        <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noreferrer"
                            data-testid={`link-${label.toLowerCase()}`}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-secondary-foreground/40 hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors font-semibold"
                        >
                            {icon} {label}
                        </a>
                    ))}
                    <a
                        href="/resume.pdf"
                        download
                        data-testid="link-resume-contact"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-[hsl(15.82_64.71%_33.33%)] hover:-translate-y-0.5 transition-all"
                    >
                        <Download className="h-5 w-5" /> Resume (PDF)
                    </a>
                </div>
            </div>
        </section>
    );
}

export default function Home() {
    const q = useGetPortfolio({
        query: {
            queryKey: getGetPortfolioQueryKey(),
            staleTime: Infinity,
            gcTime: 300000,
            refetchOnMount: "always",
            refetchInterval: false,
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
            retry: 1,
        },
    });
    const data = q.data;
    const find = (k: string) => data?.sources?.find(s => s.name.toLowerCase().includes(k));
    const retry = () => {
        void q.refetch();
    };
    const ghSrc = find("github");
    const crSrc = find("credly");
    return (
        <div className="min-h-[100dvh]">
            <a
                href="#about"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 z-[70] bg-foreground text-background px-3 py-2 rounded"
            >
                Skip to content
            </a>
            <Nav />
            <main>
                <Hero />
                <Marquee />
                <About />
                <Work
                    projects={data?.projects ?? []}
                    loading={q.isLoading}
                    error={q.isError}
                    retry={retry}
                    source={ghSrc}
                />
                <Stack />
                <Certs
                    badges={data?.badges ?? []}
                    loading={q.isLoading}
                    error={q.isError}
                    retry={retry}
                    source={crSrc}
                />
                <Education />
                <Contact profileUrl={data?.profile?.url} />
            </main>
            <footer className="bg-secondary text-secondary-foreground/70 py-8 font-mono text-xs">
                <div className="mx-auto max-w-6xl px-5 flex flex-col md:flex-row justify-between gap-3">
                    <span>Fajlur R. Chowdhury · Kolkata</span>
                    <span>
                        {data?.profile
                            ? `${data.profile.publicRepos} public repos · ${data.profile.followers} followers on GitHub`
                            : "Public data from GitHub and Credly"}
                    </span>
                </div>
            </footer>
        </div>
    );
}
