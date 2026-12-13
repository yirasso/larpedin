---
name: post
description: Writes a LinkedIn post in the person's own voice and, after they approve the exact text, publishes it on their LinkedIn, in their own browser or through LinkedIn's official API. Use on "write a LinkedIn post about...", "post this on LinkedIn", "publish it on my LinkedIn".
argument-hint: "[what the post is about]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs" init) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs" status) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs" preview *)
---

# Write and publish a LinkedIn post

The tool is `node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs"`, written `larpedin` below. `larpedin init` prints the private folder. If `facts.md` is there, read it for who the person is and how they write. A post does not need it.

## 1. Draft

Write about what they asked, from what they told you, `facts.md`, or the project they point at. If the point of the post is missing, ask one question; otherwise just draft.

- True: no invented stories, numbers, quotes or feelings. A claim about the world that you did not check, check or leave out.
- The first two lines show before "see more": open with the actual point.
- One idea, short paragraphs, their voice. In English, unless `facts.md` or the person says another language. Usually 600 to 1,300 characters; the limit is 3,000.
- No hook formulas, one-line-per-sentence drama, "I'm humbled", engagement bait, or rows of emoji. Up to three hashtags, or none.
- Plain text: LinkedIn shows Markdown as it is. The tool publishes text only, so links go in the text, and a picture has to be added by hand.
- Before a post that names an employer, a client or another person, or that shows something that may be confidential, point it out.

Save it as `posts/<date>-<topic>.txt` in the private folder.

## 2. Show it and ask

Run `larpedin status` to see which way it will be published. Connected means through the API; not connected, or no Node, means in the browser. Both are fine, so do not push them to connect. If the token expired, ask which they want: renew it (`larpedin:setup`, part 2), or the browser.

**API**: run `larpedin preview <file>` (add `CONNECTIONS` if only connections should see it; the default is everyone). **Browser**: read the file back.

Put the **whole text** in your message, word for word, with the audience and, with the API, the account name, and ask whether to publish exactly that. In the browser, the first time only, add: "LinkedIn does not allow tools that automate its website, and may restrict or close an account for it." Then stop and wait.

## 3. Publish

Only after a clear yes, from the person, in the chat, to that very text. "Write and publish a post about X" is not that yes: they have not seen the text yet. If anything changes, go back to part 2.

**API**: `larpedin publish <file> <code>`, with the code from the preview (and `CONNECTIONS` again if it was used). The tool refuses a text that is not the one previewed. Give them the link.

If it fails, say what it said. Never publish again by yourself after "may or may not be live": have them look at their profile first.

**Browser**: the browser, the sign-in and when to stop are as in [apply.md](../profile/apply.md), under "The browser". Open https://www.linkedin.com/feed/, check that the account is theirs, press *Start a post*, set the audience and enter the text. Typing `@` or `#` may open a list of suggestions: do not pick one by accident. Read the text back, and press *Post* only if it is the approved text, whole. Press it once. Then find the post on their recent activity and give them the link. If you cannot tell whether it went out, look there before anything else.

One post, one yes. Do not put this on a schedule or in a loop.

## 4. Or copy it

`larpedin copy <file>` puts the text on the clipboard; they paste it at https://www.linkedin.com/feed/ under *Start a post*. If the clipboard fails, give the text in a code block.
