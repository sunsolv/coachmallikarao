// The current mallikarao.com homepage, section by section. These become Sanity documents later.
import { base } from "./base";
import live from "./live.json";

export const { testimonials, iceberg, services: serviceImages, articles: articleImages } = live;
export const logos = [{ src: `${base}/logos/Disney_iddEtLt1OH_0.svg`, alt: "Disney" }, ...live.logos];

export const site = "https://mallikarao.com";

// Same paths as the current site, so existing links and search rankings carry over.
export const nav = [
  { label: "Home", href: "/" },
  { label: "Testimonials", href: "/success-stories/" },
  { label: "About", href: "/about/" },
  { label: "Articles", href: "/blog/" },
  { label: "Giving Back", href: "/giving-back/" },
];

// The service pages in pages.json are built but not linked here yet; add them back when they're needed.
export const footerLinks = [
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms and Conditions", href: "/terms-and-conditions/" },
];


export const situations = [
  { title: "Career Transition", points: ["Stepping into senior leadership", "Navigating workplace politics", "Struggling with new responsibilities"] },
  { title: "Personal Setbacks", points: ["Navigating a difficult divorce", "Balancing leadership and parenthood", "Struggling with work-life balance"] },
  { title: "Leadership Communication", points: ["Struggling to speak with confidence", "Wanting stronger executive presence", "Influencing people and stakeholders"] },
  { title: "Performing Under Pressure", points: ["Struggling with time management and delegation", "Wanting sharp decisions with calm clarity", "Feeling stressed, anxious and overwhelmed"] },
  { title: "Seeking Clarity & Direction", points: ["Feeling stuck and confused", "Struggling with uncertainty", "Feeling successful but unfulfilled"] },
  { title: "Unlocking Your Potential", points: ["Overcoming self-doubt and hesitation", "Breaking perfectionism and people-pleasing", "Building confidence and self-trust"] },
];

export const capacities = [
  ["Calm", "Nervous system regulation so that you respond and not react."],
  ["Clarity", "Declutter mental noise, sharp decision making and shifting identity."],
  ["Confidence", "Build unshakable self-trust and capacity to hold complexity and boundaries."],
  ["Communication", "Speak with grounded impact, candor, and executive presence."],
  ["Connection", "Build deep psychological safety and trust across teams and personal relationships that matter."],
  ["Creation", "Build high-performing habits, and systems that scale your impact without burnout."],
];

/** The place of a service on the new home page; the menu there links to it. */
export const serviceId = (title: string) => title.toLowerCase().replaceAll(" ", "-");

/** The new design's page for each service, in the order of `services`. */
export const servicePages = ["/inneredge-coaching/", "/speak-with-impact/", "/calm-in-chaos/"];

export const services = [
  { title: "InnerEdge Coaching", href: "/apply/inneredge/", text: "1:1 coaching for leaders navigating tough life or leadership transitions. Reclaim peace, presence, and purpose—and lead with calm, decisive clarity." },
  { title: "Speak with Impact", href: "/apply/speak-with-impact/", text: "A 90-day intensive to sharpen executive presence, command high-stakes rooms, and communicate with conviction so teams and stakeholders align and act." },
  { title: "Calm in Chaos", href: "#contact", text: "Mindfulness, meditation, and yogic practices for leaders facing anxiety and burnout. Find calm in the chaos and sustain peak performance." },
];

export const faqs: { q: string; a: string; list?: string[] }[] = [
  { q: "How is this different from traditional executive coaching?", a: "My work is with the person behind the role—using coaching, spirituality, and psychology as foundational pillars. After 16+ years of practicing mindfulness and 10,000+ hours of meditation practice, I believe that deep inner steadiness is the unfair advantage at leadership level. And it creates a ripple effect across all areas of life." },
  { q: "I’m already busy and carrying a lot. How much time does this actually take?", a: "Between leading teams, managing stakeholders, and showing up for your family, the last thing you need is more noise on your calendar. We meet for one focused 60-minute session a week (moving to bi-weekly in later phases), paired with simple 10–15 minute daily practices." },
  { q: "How quickly will I notice a difference?", a: "Some shifts happen in the very first conversation. Typically, leaders notice a clear drop in reactivity and mental fatigue within the first 3–4 weeks, with deeper shifts in presence, boundaries, and decision clarity compounding steadily over 3 to 6 months." },
  { q: "Who is this work really for? Do I need to be a CEO?", a: "Titles matter less than the weight you carry. My clients use this work across very real moments:", list: ["Stepping into a bigger leadership role or moving from doing to leading others", "Managing boards, difficult stakeholders, and complex workplace politics", "Staying steady and clear in high-stakes meetings and tough conversations", "Balancing a demanding career alongside parenting, marriage, or health wake-up calls", "Rebuilding your footing after a personal setback, separation, or loss"] },
  { q: "Can my company sponsor it?", a: "Yes, you can choose to cover this coaching through your leadership development or executive budget—I’m happy to provide formal invoices and outlines suitable for HR or board approval." },
  { q: "Do we meet online or in person?", a: "Most private coaching happens live on Zoom across global time zones (North America, Europe, the UK, and Asia-Pacific). In-person sessions, leadership offsites, and keynotes are available by arrangement." },
  { q: "Is everything confidential?", a: "Completely. Whether you are navigating sensitive board dynamics, an exit, or a personal crossroads—nothing leaves the room." },
];

export const articles = [
  { title: "Year-End Reflection: What to Stop, Continue and Start", slug: "year-end-reflection-what-to-stop-continue-and-start" },
  { title: "Navigating Life Transitions: Move Beyond Constant Fire-Fighting", slug: "navigating-life-transitions-move-beyond-constant-fire-fighting" },
  { title: "When Your Life No Longer Fits: Understanding a Quiet Transition", slug: "when-your-life-no-longer-fits-quiet-transition" },
];

export const socials = [
  ["Facebook", "https://www.facebook.com/coachmallikarao/"],
  ["X", "https://twitter.com/coachmallika"],
  ["Instagram", "https://www.instagram.com/coachmallikarao/"],
  ["YouTube", "https://www.youtube.com/channel/UCYMQMOO4XPqiTRj86zY6Izg/"],
  ["LinkedIn", "https://www.linkedin.com/in/coachmallikarao"],
];

/** A service name with its trademark sign, for the new design. */
export const withTm = (title: string) => title.replace(/InnerEdge|Speak with Impact|Calm in Chaos/, "$&™");
