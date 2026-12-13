---
name: profile
description: Writes or improves a whole LinkedIn profile from real facts - headline, About, experience, education, projects, skills - each within LinkedIn's limits - and, after one yes, fills it in on LinkedIn in their own browser. Use on "revamp my LinkedIn", "write my headline", "improve my About", "make me a LinkedIn profile", "put my old profile back", or any request about LinkedIn profile sections.
argument-hint: "[section, or target role]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs" init) Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs" check *)
---

# Write the LinkedIn profile

The tool is `node "${CLAUDE_PLUGIN_ROOT}/scripts/larpedin.mjs"`, written `larpedin` below. `larpedin init` prints the private folder. Read `facts.md` there; if there is none, do the `larpedin:setup` skill first (part 1 only). Add to it any new fact the person tells you.

## The one rule

Everything in the profile is true and comes from `facts.md`. Never invent or inflate a job, title, degree, date, number, skill, employer or result, and never turn a course project into a job. A wanted role is written as wanted ("Looking for..."), not as held. If a line would be much stronger with a number you do not have, ask for it, or write it well without. If the person asks for something untrue, say no to that part and write the strongest true version.

## Writing it

Find the one thing this person should be remembered for, given the target, and make every section support it. Write like a sharp human who did the work:

- Concrete over grand: what was built, for whom, with what, and what changed. Name the thing.
- Keywords a recruiter for the target would search for, where they are true, in the headline, About, titles and skills.
- Short sentences, first person, no third-person bio. No "passionate about", "results-driven", "in today's fast-paced world", strings of three adjectives, or rows of emoji.
- A student or beginner is not padded: projects carry the weight, and say plainly what is being looked for.
- In English, unless `facts.md` or the person says another language, and natural to a native speaker. Keep the official names of schools and companies.
- LinkedIn shows plain text: no Markdown inside a block. Use line breaks and "•".

The sections, in LinkedIn's terms:

- **Headline** (220 characters): short, about 60 characters and one or two parts: what they are, and where or what field ("Automation Engineer @ Acme | Founder @ Beta", "Law Student @ Coimbra"). Nothing they no longer do as if current. No lists of tools, slogans or full sentences: those go in About and skills. Longer only if they ask. Give three options, and recommend one.
- **About** (2,600): the first 200 or so characters show before "see more", so open with the strongest true thing, not a greeting. Then proof, then how they work or what they want, then how to reach them. Usually 800 to 1,500 characters.
- **Experience**, one per role: title (100), company, dates, place, type; description (2,000) as one line of context and two to five "•" lines, the outcome first.
- **Education**, one per degree: school, degree, field, dates; description (1,000) only when it adds something.
- **Projects**, one per project: name, dates, link; description (2,000). Pick the three to five that serve the target; leave the rest out.
- **Skills**: up to 30 real ones, the most relevant first, one per line; say which to pin at the top.
- **Photo and banner**: every time, remind them of the photo if it is missing or old, and suggest a banner that suits their field: [images.md](images.md).
- **Finish it**: a short list of what only they can do: the photo, location, custom URL, GitHub in Featured.

Leave out a section that has no facts, and say what would fill it.

## Saving it

Write `profile.md` in the private folder, in the order above. For each item, put the short fields (company, dates, link) as plain lines, and every text in a fence named after its field, so that the checker can measure it and it can be copied. The names are exactly `headline`, `about`, `title`, `experience`, `education`, `project` and `skill` (all skills in one block, one per line):

````
## Headline
```headline
the text
```
````

Run `larpedin check <profile.md>` and shorten whatever is too long until it passes. (No Node: count with care and stay 5% under.) Then reread each claim against `facts.md`.

Then put it on LinkedIn: follow [apply.md](apply.md), which saves the old profile, shows before and after, asks once and applies it all. Skip that if they only asked for text.

If the browser is not an option, or they prefer it, they paste it: show the profile in the chat with the same fences, and say where each goes (the pencil beside each section, or *Add profile section*), with *Notify network* off in each form.

End with the open questions whose answers would improve the profile most, three at most. When they answer, change only what is affected, check again, and apply only the changed blocks, with a yes for them.
