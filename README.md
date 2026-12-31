# English Studies website

A static website with no build step. Open `index.html`, or host the folder on any static host such as GitHub Pages.

| Page | Section |
| --- | --- |
| `index.html` | Home |
| `beginner.html` | Beginner level |
| `stories.html` | Stories |
| `vocabulary.html` | Vocabulary: eight topics and a word test |
| `grammar.html` | Grammar |
| `reading.html` | Reading |
| `listening.html` | Listening Practice |
| `games.html` | Games |
| `city.html` | English Studies City, the 3D game. Places and puzzles are in `js/city-data.js` |
| `about.html`, `contact.html`, `privacy.html` | About, Contact, Privacy Policy (linked in the footer) |

- `js/data.js`: videos, quiz questions, sentences and game words. Edit this file to add content.
- `js/words.js`: vocabulary words. The word of the day on the home page comes from this list.
- `css/style.css`: the design. Brand colours are at the top.
- `assets/`: videos, audio stories, images and the Poppins font (SIL Open Font License)

To add a video, put `name.mp4` in `assets/video` and `poster-name.webp` in `assets/img`, then add a line in `js/data.js`.

## App

- `manifest.webmanifest` and `sw.js` make the site installable and keep pages available offline. Audio and video need internet. When you add a page or an image, add it to the list in `sw.js`.
- `sitemap.xml` lists the pages for search engines. When you add a page, add it there too.
- `android/` is the Google Play app: a Trusted Web Activity that opens the live site, so new lessons appear without an app update. Raise `versionCode` before each upload.
- `.well-known/assetlinks.json` links the app to the site. It must hold the SHA-256 of the Play app signing key.
- Never commit the signing key or its password.
