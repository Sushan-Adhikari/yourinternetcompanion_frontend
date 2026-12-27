<img src="public/logo.svg" width="64" alt="">

# YourInternetCompanion

Pick a few hobbies, see who you match with, and talk to them.

**[Open the app](https://sushan-adhikari.github.io/yourinternetcompanion_frontend/)**. The server is in [yourinternetcompanion_backend](https://github.com/Sushan-Adhikari/yourinternetcompanion_backend).

![The front page: a honeycomb of hobbies, and three people who match the chosen ones](docs/landing.webp)

## How to use it

1. Pick what you like on the front page. The three people change as you do.
2. Press **Join with these hobbies** and make an account. You need a username and a password, no email address. Write down the recovery code.
3. **Discover** shows one person at a time, best match first. Press **Connect** or **Pass**, use the arrow keys, or swipe.
4. **Messages** is live chat, with typing and seen marks. The star button suggests something to say.
5. **Home** has the feed: posts, polls, pictures and stories. **Circles** are groups around a topic, and **Events** can be joined, hosted and added to your calendar.

| | |
|---|---|
| ![Chat](docs/chat.webp) | ![Home](docs/home.webp) |
| ![Discover](docs/discover.webp) | ![Event calendar](docs/calendar.webp) |

### Try it with two people

Press **Invite a friend** on your profile and send the link. Your friend signs up, lands on your profile, and you chat from two devices. To try it alone, open the link in another browser or a private window and make a second account.

People marked **Sample** are invented. They accept every request, and a program writes their replies, which are labelled as automatic.

## What changed since the first version

The idea is from my third-semester project at Kathmandu University. I made this app in December 2025 with Google AI Studio, as a design with placeholder data. That version is kept under the tag [`original-2025-12`](https://github.com/Sushan-Adhikari/yourinternetcompanion_frontend/tree/original-2025-12). The pages and their layout come from it.

| December 2025 | Now |
|---|---|
| Any password signed you in | Real accounts, with a recovery code |
| Match percentages were typed in by hand | Learned from a survey of 1,010 people, and [tested](https://github.com/Sushan-Adhikari/yourinternetcompanion_backend#matching) |
| Everybody answered “That's awesome!” | Live chat between people |
| Likes, joins and settings were lost on reload | Kept, and shown to others at once |
| Calls, map, job forms and coin payments were pictures of features | Removed, or replaced by something that works, like the calendar |
| Asked for a photo of a government ID | A short note to the people who run the site |
| Suggestions needed a Gemini key | Made from shared hobbies, without an outside service |
| No tests | The browser tests below |

## How it works

The [page in the app](https://sushan-adhikari.github.io/yourinternetcompanion_frontend/#/how) explains the matching with your own hobbies, the math behind it, the way of a message, and the limits.

```mermaid
flowchart TD
  views[views/ and components/] --> services[services/*.service.ts<br>one function per request]
  services --> client[services/client.ts]
  client -- "address in server.json" --> server[(Backend over HTTP and WebSocket)]
  client -- "no address" --> local[services/local.ts<br>the same backend code in the page]
  local --> storage[(localStorage)]
  local <-- BroadcastChannel --> tabs[Other tabs]
```

The backend is a normal dependency, pinned to a commit. Its rules do not know where they run, so the page can use them directly when there is no server. The app cannot tell the difference, and the same tests run on both.

Built with React 19, TypeScript, Vite and Tailwind CSS.

## Run it

You need Node 22.19 or newer.

```sh
git clone https://github.com/Sushan-Adhikari/yourinternetcompanion_frontend
cd yourinternetcompanion_frontend
npm ci
npm run dev        # http://localhost:3000
```

`public/server.json` holds the address of the server, and it points to the public one. Change it for your own copy:

- `{ "url": null }` keeps everything in your browser. Other devices cannot reach you then, but you can play both sides of a chat: open **Messages** and follow **play the second person in a new tab**.
- `{ "url": "http://localhost:8787" }` uses the [backend](https://github.com/Sushan-Adhikari/yourinternetcompanion_backend#run-it) on your computer.

## Test it

```sh
npm test           # needs Google Chrome
```

Eleven scenarios run in a real browser: the front page, signing in and the recovery code, two people chatting, a post with a poll and a picture, events, a report reaching the admin, deleting an account, every page at phone width, the second tab, an invited friend, and the check for new people. If the backend is cloned next to this folder with its packages installed, all but the second-tab one run against the real server. The last two need it.

## Limits

- Only the home page, dates and times are translated (Spanish, French, Hindi, Nepali).
- Messages are not end-to-end encrypted.
- Without a server, the browser holds about 5 MB, so a few dozen pictures fill it.

## Licence

[MIT](LICENSE). The sample photos are from Unsplash, credited in [`public/samples/credits.json`](public/samples/credits.json). The typeface is [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans).
