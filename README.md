<div align="center">

<img src="assets/cover.png" alt="LarpedIn: you say &quot;Revamp my LinkedIn&quot;, and a made-up person, Zara Quill, gets a finished profile with a banner, a short headline, an About and skills" width="820">

# LarpedIn

**An excellent LinkedIn profile, by talking to Claude.**

Give it your CV, your GitHub or just your own words. It writes every section of your profile and fills it in on LinkedIn, in your own browser, once you say yes. It writes and publishes your posts too.

[![Version](https://img.shields.io/github/package-json/v/yirasso/larpedin?filename=.claude-plugin%2Fplugin.json&label=version&color=D97757)](.claude-plugin/plugin.json)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-D97757)](https://code.claude.com/docs/en/plugins)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)](#requirements)

</div>

The name is a joke. The output is not: LarpedIn presents what you really did as well as it can be presented, and is told never to invent a job, a degree, a date or a number.

> [!WARNING]
> LinkedIn [prohibits](https://www.linkedin.com/help/linkedin/answer/a1341387) third-party tools that automate its website, and that is how LarpedIn edits your profile. **It can get your account restricted or closed.** If you do not accept that risk, ask for the text only and paste it yourself.

> [!NOTE]
> This is an early version. Filling in a profile has been tried on one real LinkedIn account; the fast way of doing it has saved one entry there, and filled in the other forms without saving. Putting on a banner has been done there once. Putting an old profile back and publishing a post have only been tried on stand-ins.

## Install

In Claude Code:

```
/plugin marketplace add yirasso/larpedin
/plugin install larpedin@larpedin
```

Then just talk to it, in any language. What it writes for LinkedIn is in English unless you ask for another one:

- "Revamp my LinkedIn. My CV is in Downloads/cv.pdf and my GitHub is octocat. I want a junior backend job."
- "Write me three headlines for product roles."
- "Suggest a banner for my profile."
- "Write a LinkedIn post about the project in this folder."

To let it work on LinkedIn, add the [Claude in Chrome](https://code.claude.com/docs/en/chrome) extension, run `/chrome` in Claude Code, and sign in to LinkedIn in that browser yourself. LarpedIn never asks for your password.

The commands `/larpedin:setup`, `/larpedin:profile` and `/larpedin:post` do the same, for those who prefer them.

## What you get

**A profile.** Headline, About, experience, education, projects and skills, each measured against LinkedIn's length limit. Claude then:

1. saves a copy of your current profile text on your computer;
2. shows you the before and after, and what it would add or remove, and asks once;
3. fills in and saves every section, with *Notify network* off, and checks the result.

**A photo and a banner.** It reminds you when your photo is missing or old, and suggests five free banners that suit your field. It puts one on only if you pick it. The photo is yours to add.

"Put my old profile back" fills the saved text in again; pictures are not saved. If LinkedIn shows a CAPTCHA or a security check, Claude stops and hands over to you.

See what it made of a [fictional CV](examples/cv.md): [the profile](examples/profile.md). Its headline:

> Computer Engineering | Seeking a Junior Backend Role

**Posts.** Claude drafts the post and shows you the exact text and the audience. Only after your yes does it publish, in your browser or through LinkedIn's official API. With the API, the publishing tool refuses any text that is not the one you were shown.

Either can also be copied and pasted by hand.

## Publish posts through the official API

Optional. This is the way to publish posts that LinkedIn allows, with no automation of its website. It cannot edit a profile. It takes about five minutes, once, and it is free. Say "connect LinkedIn's API" and Claude walks you through it:

1. [Create a developer app](https://www.linkedin.com/developers/apps/new) on LinkedIn. It is yours alone.
2. On its *Products* tab, request **Share on LinkedIn** and **Sign In with LinkedIn using OpenID Connect**.
3. In LinkedIn's [token generator](https://www.linkedin.com/developers/tools/oauth/token-generator), tick `openid`, `profile` and `w_member_social`, and press *Copy token*.
4. Tell Claude you are done. It picks the token up from the clipboard, so it never appears in the chat.

LinkedIn's tokens last 60 days; after that, repeat steps 3 and 4.

## Your data

- Everything is kept in `~/.larpedin` on your computer: your facts, your old and new profile, your drafts and the API token. The folder tells git to ignore it. Delete it to delete everything. Set `LARPEDIN_HOME` to keep it elsewhere.
- The token is a plain file that only your user account is meant to read, and it is sent only to `api.linkedin.com`. It can post in your name, so treat it like a password. "Disconnect my LinkedIn" deletes it from your computer.
- LarpedIn has no server and no telemetry. What Claude reads, such as your CV, goes to Anthropic like the rest of your conversation.

## Questions

### Why does it use my browser?

LinkedIn offers no open way for an app to edit a personal profile: its [Profile Edit API](https://learn.microsoft.com/en-us/linkedin/shared/integrations/people/profile-edit-api) is only for developers it approves. The browser is the only way left. LarpedIn works only on your own profile: it does not read other people's, connect, message or like, and it does not try to hide from LinkedIn.

### Can it post by itself, on a schedule?

No. Each post needs your yes.

### What can it not do?

Posts are text only, and pictures in them have to be added by hand. Your photo, too. It works on personal profiles, not company pages.

### Where do the length limits come from?

LinkedIn documents the one for posts (3,000 characters). The others are not in its help pages and come from what its forms are reported to accept. If a field refuses a text, tell Claude.

## Requirements

- [Claude Code](https://code.claude.com/docs/en/overview), in the terminal or the desktop app.
- For working on LinkedIn itself: Chrome, Edge or another Chromium browser with the [Claude in Chrome](https://code.claude.com/docs/en/chrome) extension, and a paid Claude plan.
- [Node.js](https://nodejs.org) 18 or later, for the length check, the clipboard and the API.
- On Linux, `wl-clipboard` or `xclip` for the clipboard.

## Development

```
node --test
claude plugin validate .
claude --plugin-dir .
```

The tests run against a local stand-in for LinkedIn and never reach the real site. The form test needs Chrome, Edge or Chromium, and is skipped without one. To try the browser part, serve `tests/mock-profile.html` and point Claude at it instead of LinkedIn. The plugin is three [skills](skills) and two scripts, [one for the files and the API](scripts/larpedin.mjs) and [one that fills in a form on the page](scripts/form.js), with no dependencies.

## License

[MIT](LICENSE). The wave in the cover picture is adapted from Hokusai's *The Great Wave off Kanagawa*, which is in the public domain. LarpedIn is an independent project, not affiliated with, endorsed or sponsored by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.
