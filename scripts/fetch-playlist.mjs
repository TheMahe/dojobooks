// One-off data-prep helper: extract the full ChessDojo "Book Reviews" playlist
// (videoId + title) from the playlist page. NOT used at runtime.
//
// YouTube only inlines the first ~60 items in the initial HTML; the rest sit
// behind a continuation token, so we page through the InnerTube browse API
// until there is no continuation left.
const PLAYLIST = "PLH4lD9b6ZgbfTYQyp72VRBqn3Zl9Fu659";
const url = `https://www.youtube.com/playlist?list=${PLAYLIST}&hl=en`;

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
};

const res = await fetch(url, { headers: HEADERS });
const html = await res.text();

const unescape = (s) =>
  s
    .replace(/\\u0026/g, "&")
    .replace(/\\u0027/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");

const out = [];
const seen = new Set();

// Collect {id,title} pairs from a raw JSON-ish chunk of markup (initial HTML
// and continuation responses share the lockupViewModel shape).
function collect(text) {
  const chunks = text.split('"lockupViewModel"');
  for (const chunk of chunks) {
    const idM = chunk.match(
      /"contentId":"([\w-]{11})","contentType":"LOCKUP_CONTENT_TYPE_VIDEO"/
    );
    if (!idM) continue;
    const titleM = chunk.match(
      /"lockupMetadataViewModel":\{"title":\{"content":"((?:[^"\\]|\\.)*)"/
    );
    const id = idM[1];
    const title = titleM ? unescape(titleM[1]) : "(no title)";
    if (!seen.has(id)) {
      seen.add(id);
      out.push({ id, title });
    }
  }
}

function findContinuation(text) {
  const m = text.match(/"continuationCommand":\{"token":"([^"]+)"/);
  return m ? m[1] : null;
}

collect(html);

// Page through continuations via the public InnerTube web client.
const apiKeyM = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
const clientVersionM = html.match(/"INNERTUBE_CONTEXT_CLIENT_VERSION":"([^"]+)"/);
let token = findContinuation(html);
let guard = 0;
while (token && apiKeyM && guard < 20) {
  guard += 1;
  const contRes = await fetch(
    `https://www.youtube.com/youtubei/v1/browse?key=${apiKeyM[1]}&prettyPrint=false`,
    {
      method: "POST",
      headers: { ...HEADERS, "Content-Type": "application/json" },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB",
            clientVersion: clientVersionM ? clientVersionM[1] : "2.20240401.00.00",
            hl: "en",
          },
        },
        continuation: token,
      }),
    }
  );
  if (!contRes.ok) break;
  const contText = await contRes.text();
  collect(contText);
  token = findContinuation(contText);
}

console.log(`status ${res.status}, ${out.length} videos\n`);
for (const v of out) console.log(`${v.id}\t${v.title}`);
