"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

const css = `
.chat{width:100%;max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.chat-head{display:flex;align-items:center;gap:14px;padding:14px;flex-direction:row}
.chat-box{display:flex;flex-direction:column;gap:10px;min-height:320px;max-height:60vh;overflow-y:auto;padding:16px;background:#1C1C1C;border:2px solid #B8B8B8;border-radius:18px}
.bubble{max-width:80%;padding:10px 14px;border-radius:16px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.bubble.me{align-self:flex-end;background:#C8102E;color:#fff;border-bottom-right-radius:4px}
.bubble.other{align-self:flex-start;background:#262626;border:1px solid #4A4A4A;border-bottom-left-radius:4px}
.bubble small{display:block;margin-top:4px;font:400 12px var(--font-mono),monospace;opacity:.8}
.chat-form{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap}
.chat-form .in{flex:1;min-width:220px;resize:vertical}
`;

const when = (iso) =>
  new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Conversation() {
  const { id } = useParams();
  const convId = Number(id);

  const [user, setUser] = useState(undefined);
  const [conv, setConv] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
  }, []);

  async function loadMessages() {
    const { data } = await supabase
      .from("messages")
      .select("id, sender_id, body, created_at")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data);
  }

  useEffect(() => {
    if (!user) return;

    supabase
      .from("conversations")
      .select("id, buyer_id, seller_id, listing:listings(id, title), buyer:profiles!buyer_id(username), seller:profiles!seller_id(username)")
      .eq("id", convId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) setNotFound(true);
        else setConv(data);
      });

    loadMessages();
    const timer = setInterval(loadMessages, 5000);
    return () => clearInterval(timer);
  }, [user]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return setError("Écris un message.");
    setError("");
    setSending(true);

    const { error: err } = await supabase
      .from("messages")
      .insert({ conversation_id: convId, sender_id: user.id, body });

    if (err) {
      setError("Message non envoyé : " + err.message);
      setSending(false);
      return;
    }

    setText("");
    await loadMessages();
    setSending(false);
  }

  if (user === undefined) {
    return <main className="wrap"><p className="muted">Chargement…</p></main>;
  }

  if (!user) {
    return (
      <main className="wrap">
        <section className="card chat" style={{ padding: 28 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Connecte-toi</h1>
          <div><Link href="/connexion" className="btn">Se connecter</Link></div>
        </section>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="wrap">
        <section className="card chat" style={{ padding: 28 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Conversation introuvable</h1>
          <div><Link href="/messages" className="btn2">Mes messages</Link></div>
        </section>
      </main>
    );
  }

  const other = conv ? (conv.buyer_id === user.id ? conv.seller?.username : conv.buyer?.username) : "";

  return (
    <main className="wrap">
      <style>{css}</style>
      <div className="chat">
        <Link href="/messages" className="back">← Mes messages</Link>

        {conv && (
          <div className="card chat-head">
            <span className="avatar">{(other || "?")[0]}</span>
            <div>
              <div className="conv-name" style={{ font: "700 22px var(--font-title), sans-serif", textTransform: "uppercase" }}>
                {other || "Membre"}
              </div>
              {conv.listing && (
                <Link href={`/annonces/${conv.listing.id}`} className="muted" style={{ color: "#B8B8B8" }}>
                  À propos de : {conv.listing.title}
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="chat-box" aria-live="polite">
          {messages.length === 0 && (
            <p className="muted" style={{ margin: "auto", fontSize: 16 }}>
              Écris ton premier message.
            </p>
          )}
          {messages.map((m) => (
            <div key={m.id} className={m.sender_id === user.id ? "bubble me" : "bubble other"}>
              {m.body}
              <small>{when(m.created_at)}</small>
            </div>
          ))}
          <div ref={bottom} />
        </div>

        <form className="chat-form" onSubmit={send} noValidate>
          <textarea
            className="in"
            rows="2"
            aria-label="Ton message"
            placeholder="Ton message…"
            maxLength={2000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn" disabled={sending}>
            {sending ? "Envoi…" : "Envoyer"}
          </button>
        </form>
        {error && <p style={{ margin: 0, color: "#FF4D5E", fontWeight: 600 }} role="alert">{error}</p>}
      </div>
    </main>
  );
}