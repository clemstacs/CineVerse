import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: ReactNode;
}) {
    const signingIn = title === 'Log in to your account';
    const joining = title === 'Create an account';

    return (
        <main className="cine-account dark">
            <style>{styles}</style>
            <header>
                <Link href="/" className="cine-name">CINEVERSE</Link>
                <Link href="/">← Browse films</Link>
            </header>
            <div className="cine-stage">
                <aside>
                    <div className="cine-kicker">Studio Ghibli Collection</div>
                    <p>Howl’s Moving Castle</p>
                    <span>2004　 /　 Hayao Miyazaki</span>
                </aside>
                <section aria-labelledby="account-title">
                    <div className="cine-kicker">CineVerse account</div>
                    <h1 id="account-title">{signingIn ? 'Welcome back' : joining ? 'Join CineVerse' : title}</h1>
                    <p className="cine-sub">{signingIn ? 'Log in to pick up your watchlist.' : joining ? 'Save films, rate your favorites and keep a private movie journal.' : description}</p>
                    {children}
                </section>
            </div>
        </main>
    );
}

const styles = `
.cine-account {
    color-scheme:dark; min-height:100vh; min-height:100svh; color:#fafafa;
    background:linear-gradient(0deg,#08080ae8,transparent 48%,#07070a99),
      linear-gradient(90deg,#06070929,#06070940 38%,#07080ce6),
      url('/cinema/cd3d059c-09f4-4ff3-8d63-bc765a5184fawide.jpg') center/cover no-repeat,#101014;
    display:flex;flex-direction:column;font-family:Arial,sans-serif;
    padding:clamp(16px,3vh,34px) 6vw;
}
.cine-account header,.cine-stage{display:flex;justify-content:space-between;align-items:center;gap:18px}
.cine-account header{font-size:14px;font-weight:600;text-shadow:0 1px 6px #000}
.cine-account .cine-name{color:#ff263a;font:32px Impact,'Arial Black',sans-serif;letter-spacing:.02em}
.cine-stage{flex:1;padding:24px 0}
.cine-stage aside{align-self:flex-end;padding-bottom:3vh;text-shadow:0 2px 12px #000}
.cine-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;display:flex;align-items:center;gap:10px}
.cine-kicker:before{content:'';width:25px;height:3px;background:#ff2239}
.cine-stage aside p{font-size:clamp(32px,4vw,66px);line-height:1.05;letter-spacing:-.045em;font-weight:800;margin:14px 0}
.cine-stage section{width:min(100%,440px);flex-shrink:0;background:#0b0b10ed;backdrop-filter:blur(18px);border:1px solid #ffffff26;border-radius:20px;padding:clamp(22px,3vw,38px);box-shadow:0 24px 65px #0007}
.cine-stage h1{font-size:clamp(28px,3vw,36px);line-height:1.12;font-weight:750;letter-spacing:-.04em;margin:16px 0 8px}
.cine-stage .cine-sub{font-size:15px;color:#c2c2cc;margin-bottom:22px;line-height:1.45}
.cine-stage form,.cine-stage .gap-6{gap:16px}
.cine-stage label{color:#f5f5fa;font-size:14px}
.cine-stage input:not([type=checkbox]):not([type=hidden]){background:#1b1b22;border:1px solid #43434b;color:white;height:44px;border-radius:8px}
.cine-stage input::placeholder{color:#aaaab5}
.cine-stage button[type=submit]{background:#cd091b;color:white;min-height:44px;font-weight:700;border-radius:8px;margin-top:2px;cursor:pointer;transition:background .18s}
.cine-stage button[type=submit]:hover{background:#eb1026}
.cine-stage button:disabled{opacity:.65}
.cine-stage a{color:white;text-decoration:underline;text-underline-offset:4px}
.cine-stage .text-muted-foreground{color:#bebec9}
.cine-account :focus-visible{outline:2px solid #ff7380;outline-offset:3px}
@media(max-width:820px){
    .cine-account{padding:20px 4vw}
    .cine-stage{justify-content:center}
    .cine-stage aside{display:none}
    .cine-account .cine-name{font-size:24px}
    .cine-account header{font-size:13px}
}
@media(prefers-reduced-motion:no-preference){
    .cine-stage section{animation:cineEnter .3s ease-out}
    @keyframes cineEnter{from{opacity:.3;transform:translateY(8px)}}
}
`;



