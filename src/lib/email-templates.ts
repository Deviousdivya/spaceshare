const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function layout(title: string, lines: string[], cta?: { label: string; url: string }) {
  const body = lines.map((l) => `<p style="margin:0 0 12px;color:#334155;font-size:15px;line-height:1.55">${esc(l)}</p>`).join("");
  const button = cta ? `<p style="margin:20px 0"><a href="${esc(cta.url)}" style="background:#0a7e7a;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600;display:inline-block">${esc(cta.label)}</a></p>` : "";
  return {
    html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;padding:24px"><h1 style="font-size:20px;color:#0b1b24;margin:0 0 16px">${esc(title)}</h1>${body}${button}<p style="margin-top:24px;color:#94a3b8;font-size:12px">SpaceShare — rent unused business spaces</p></div>`,
    text: `${title}\n\n${lines.join("\n")}${cta ? `\n\n${cta.label}: ${cta.url}` : ""}`,
  };
}
