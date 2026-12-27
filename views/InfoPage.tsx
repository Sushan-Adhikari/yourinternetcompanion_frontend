import type { ReactNode } from 'react';
import { Plain } from '../components/Plain';
import { address } from '../lib/app';
import { isLocal } from '../services/client';

const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="mt-8 space-y-3 leading-relaxed"><h2 className="text-xl font-bold">{title}</h2>{children}</section>;
const A = ({ href, children }: { href: string; children: ReactNode }) => <a className="link" href={href}>{children}</a>;
const PAGES = {
  about: () => <>
    <h1 className="text-4xl font-extrabold tracking-tight">Small circles beat loud feeds</h1>
    <Part title="Where it comes from"><p>YourInternetCompanion began as a semester project idea at Kathmandu University: match people by their hobbies and give them a place to talk. Sushan Adhikari made the first version of this app in December 2025, with placeholder data and Google AI Studio, and later added the matching, the server and everything behind the buttons.</p></Part>
    <Part title="How people are matched"><p>The matching was learned from the <A href="https://www.kaggle.com/datasets/miroslavsabo/young-people-survey">Young People Survey</A>, in which 1,010 people aged 15 to 30 in Slovakia rated their interests in 2013. It learned which hobbies tend to go together, and compares people by that. No outside AI service is used.</p><p>In a test on 169 people it had not seen, each showed five hobbies and got five suggestions. They really liked 60.9% of them. Always naming the most popular hobbies got 57.0%, and random ones 28.7%. So it helps, but only a little.</p><p><A href={address('how')}>Try the calculation with your own hobbies</A></p></Part>
    <Part title="Source code"><p>The <A href="https://github.com/Sushan-Adhikari/yourinternetcompanion_frontend">app</A> and the <A href="https://github.com/Sushan-Adhikari/yourinternetcompanion_backend">server</A> are open, with the tests and the evaluation.</p></Part>
    <Part title="Pictures"><p>The sample photos are from Unsplash, by Galymzhan Abdugalimov, Tim de Groot, Alejandro Escamilla, Webvilla, Greg Rakozy and Anders Jildén.</p></Part></>,
  privacy: () => <>
    <h1 className="text-4xl font-extrabold tracking-tight">Privacy</h1>
    {isLocal() && <Part title="This demo"><p>Nothing you write here leaves your browser. No server is running behind this page, so other people cannot see it, and clearing your browser data removes it. The rest of this page is about the site when it has a server.</p></Part>}
    <Part title="What is kept"><p>Your username, name, profile, posts, comments, messages, connections, event replies and notifications. Pictures you add are made smaller in your browser first, which also removes the place and camera details inside them.</p><p>There is no email address, phone number, advert or tracking.</p></Part>
    <Part title="Your password"><p>Your browser turns the password into a key before sending it, and the server stores only a fingerprint of that key. Nobody can read your password there.</p><p>When you make an account, Cloudflare Turnstile may check that you are a person. It looks at your browser and connection for that.</p></Part>
    <Part title="Who can read what"><p>Your profile and posts can be read by everybody who has an account. Messages are shown only to the two people in the conversation. They are not end-to-end encrypted, so whoever runs the server could technically read them.</p></Part>
    <Part title="How long"><p>Stories disappear after 24 hours. An account nobody uses for 60 days is removed. If you delete your account, everything you wrote is removed at once.</p></Part>
    <Part title="In your browser"><p>The app stores your session and your choice of colours. It sets no cookies.</p></Part></>,
  terms: () => <>
    <h1 className="text-4xl font-extrabold tracking-tight">Terms</h1>
    <Part title="Be decent"><p>Do not harass or threaten people. Do not post hateful, violent or sexual content, spam, or anything illegal. Do not pretend to be somebody else.</p></Part>
    <Part title="Meeting in person"><p>Meet in a public place and tell somebody where you are going. The people who run this site do not check who hosts an event.</p></Part>
    <Part title="What happens otherwise"><p>Posts can be removed, and accounts can be warned, suspended or deleted. You can report a post or a person from its menu.</p></Part>
    <Part title="No promises"><p>This is a student project, offered for free and as it is. It may be changed or switched off, so do not keep anything here that you cannot lose.</p></Part></>,
};
export const InfoPage = ({ type }: { type: keyof typeof PAGES }) => <Plain>{PAGES[type]()}</Plain>;
