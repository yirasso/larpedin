# Photo and banner

Look at both on the profile, every time you work on it, and bring them up once, at the end. If you cannot see the profile, ask what they have.

## The photo: remind, never do

Only the person can supply it. Never look for, make or edit one.

- None: say that it is missing, that they add it themselves, and how: click the round picture at the top of the profile.
- There is one: ask whether it is still recent, in half a sentence. Name a plain technical problem if there is one (blurred, very dark, several people, the face too small). Say nothing about how they look.

A good one, in a line: recent, only them, face and shoulders, even light, a plain background.

## The banner: suggest, then wait for a yes

Suggest one when there is none, or when it is one of LinkedIn's own pictures or has nothing to do with the work they do or want. If it already suits them, say so and leave it.

1. **Find.** Think of what stands for their actual field: an editor with the language they use, a law library, a ward, a building site. Search [Unsplash](https://unsplash.com) with the filters Free and Landscape (`https://unsplash.com/s/photos/<words>?orientation=landscape&license=free`), in the browser or on the web; Pexels will do too. Use only pictures whose licence allows free use without credit. Never take one from a general image search. No recognisable people, logos, brands or sums of money, and nothing that suggests an employer, a place or a tool that is not theirs.
2. **Cut to size.** A banner is 1584 × 396. Unsplash does it in the address: `https://images.unsplash.com/photo-<id>?w=1584&h=396&fit=crop&q=90&fm=jpg`, with the id from the picture on the results page. Save the candidates in `banners/` in the private folder, and look at each one as cut: sharp, calm, and nothing that matters at the bottom left, where the photo covers it.
3. **Show.** The best five, different from each other (some literal, some abstract), as pictures the person can see, not only described: send the files, or write a small `banners/preview.html` with the five numbered and a circle where the photo goes, and open it. One line each on why, the page each comes from, and the one you recommend. Ask which one they want, or none.
4. **Wait.** The yes to the texts does not cover the banner. Without a yes to one picture, change nothing.

## Put it on

1. If the banner there now is their own picture, ask them to keep a copy first: it cannot be put back without the file. If it is one of LinkedIn's, note which in `applied.md`.
2. On the profile: the pencil on the banner, *Edit cover image*, then *Change photo* if there already is one.
3. *Upload single photo* opens a file window of the computer, which you cannot use. Load [form.js](../../scripts/form.js) as in [apply.md](apply.md) and run `await larpedin.pick('Upload single photo')`, with the button's own words. It puts the file field on the page instead. Find the field called "larpedin file" and give it the chosen file with the browser's upload tool (`file_upload`). If the tool refuses the path, copy the file into the session's own folder for the upload and delete the copy afterwards.
4. Check how LinkedIn cut it, save, reload, and look at it behind the photo. If LinkedIn offers to post about it, decline. Log it: `changed: banner, <address of the picture's page>`.

If the upload does not work, give them the file and say where to put it.
