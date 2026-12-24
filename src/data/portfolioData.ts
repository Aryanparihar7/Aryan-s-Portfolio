import type { FlowerPaletteName } from '../utils/floralGenerator';
import type { ProjectDiscipline } from '../utils/portfolioLogic';

export interface CaseStudyMetric {
  label: string;
  value: string;
}

export interface CaseStudyItem {
  id: string;
  company: string;
  year: string;
  role: string;
  timeline: string;
  discipline: Exclude<ProjectDiscipline, 'All'>;
  title: string;
  summary: string;
  palette: FlowerPaletteName;
  frameBg: string;
  mockupType: 'presentation' | 'relay' | 'math' | 'cadence';
  metrics: CaseStudyMetric[];
  problem: string;
  approach: string;
  outcome: string;
  beforeLabel: string;
  afterLabel: string;
  beforePoints: string[];
  afterPoints: string[];
  highlights: string[];
}

export interface EssaySection {
  heading: string;
  paragraphs: string[];
}

export interface EssayItem {
  id: string;
  title: string;
  date: string;
  readTime: string;
  topic: string;
  excerpt: string;
  palette: FlowerPaletteName;
  paragraphs: string[];
  sections?: EssaySection[];
  showcaseImages?: {
    before: string;
    after: string;
  };
  showcaseVideo?: string;
}

export interface CareerEntry {
  company: string;
  role: string;
  period: string;
  focus: string;
}

export const DESIGNER_PROFILE = {
  name: 'Aryan Parihar',
  headlineLine1: 'Aryan Parihar,',
  headlineLine2: 'Product designer.',
  heroTagline: 'I make the effort look effortless.',
  email: 'aryanparihar712@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aryanparihar7/',
  tagline: 'Want to express something',
  location: 'San Francisco & Bengaluru',
};

export const PROJECTS: CaseStudyItem[] = [
  {
    id: 'fieldnote-presentations',
    company: 'Fieldnote',
    year: '2026',
    role: 'Lead Product Designer',
    timeline: '10 weeks',
    discipline: 'Product',
    title: 'Boosting presentation publish rates by 8%',
    summary:
      'Adding interactive checkpoints inline so educators turn static slide decks into live lessons without leaving the canvas.',
    palette: 'peach',
    frameBg: '#F4DFD5',
    mockupType: 'presentation',
    metrics: [
      { label: 'Publish rate', value: '+8.2%' },
      { label: 'Time to first deck', value: '-34%' },
      { label: 'Weekly active creators', value: '142K' },
    ],
    problem:
      'Educators frequently abandoned decks halfway through editing because adding interactive questions forced them out of their slide flow into a separate rigid quiz modal.',
    approach:
      'We re-architected the authoring experience around inline contextual generation. A single ambient prompt suggests grade-aligned checkpoints matched to each slide visual, with instant one-click editing right in the stream.',
    outcome:
      'Within 6 weeks of launch, completed deck publications rose 8.2% while teachers spent 34% less time switching between slide formatting and assessment controls.',
    beforeLabel: 'Previous modal flow',
    afterLabel: 'Inline canvas authoring',
    beforePoints: [
      'Required exiting the slide deck to create each question',
      'Blank-slate forms slowed lesson prep between classes',
      'No visual link between question text and source slide',
    ],
    afterPoints: [
      'Suggested questions dock seamlessly beside every slide',
      'Source slide badges preserve immediate pedagogical context',
      'One-click reorder, tweak, and live preview before publishing',
    ],
    highlights: [
      'Live preview rail synchronized to active slide selection',
      'Inline keyboard-first option editing with soft spring reordering',
      'Zero modal fatigue during high-frequency teacher authoring',
    ],
  },
  {
    id: 'relay-context-layer',
    company: 'Relay',
    year: '2025',
    role: 'Staff Product Designer',
    timeline: '14 weeks',
    discipline: 'AI Tools',
    title: 'Context layer for AI agents',
    summary:
      'Relay gathers scattered signals across teams and surfaces what actually needs attention before work slips through.',
    palette: 'sage',
    frameBg: '#DCE8DE',
    mockupType: 'relay',
    metrics: [
      { label: 'Signal triage speed', value: '2.6x' },
      { label: 'False-positive noise', value: '-48%' },
      { label: 'Team adoption (90d)', value: '89%' },
    ],
    problem:
      'Product teams were drowning in disconnected AI summaries across Slack, Linear, and customer tickets. Every agent sounded confident, yet lacked shared grounding on real decisions.',
    approach:
      'Designed a calm editorial conversation canvas paired with transparent evidence cards. Each answer links directly back to live threads, docs, and changing priorities with zero cluttered chrome.',
    outcome:
      'Teams cut weekly status synthesis in half and adopted Relay as their morning briefing layer across engineering, design, and customer research.',
    beforeLabel: 'Fragmented feeds',
    afterLabel: 'Calm context layer',
    beforePoints: [
      'Separate bots repeating raw logs across four channels',
      'No clear citation showing why a signal mattered now',
      'Overwhelming alert fatigue triggered constant muting',
    ],
    afterPoints: [
      'Unified digest grouping related decisions by project momentum',
      'Direct expandable source trail on every suggested action',
      'Quiet visual hierarchy reserving contrast for real blockers',
    ],
    highlights: [
      'Interactive source graph highlighting cross-tool connections',
      'Conversational thread tuned for scannable briefing density',
      'Subtle motion feedback confirming when signals resolve',
    ],
  },
  {
    id: 'fieldnote-math',
    company: 'Fieldnote Math',
    year: '2025',
    role: 'Senior Product Designer',
    timeline: '6 weeks',
    discipline: 'Systems',
    title: 'Re-designing onboarding to boost activation by 5%',
    summary:
      'Turning a multi-step setup wall into a joyful single-screen welcome tailored to how math teachers plan their term.',
    palette: 'lavender',
    frameBg: '#E4E8F2',
    mockupType: 'math',
    metrics: [
      { label: 'Day-1 activation', value: '+5.4%' },
      { label: 'Drop-off on step 1', value: '-41%' },
      { label: 'Median setup time', value: '19 sec' },
    ],
    problem:
      'New sign-ups faced a dense questionnaire asking for grade levels, standards, school districts, and billing preferences before ever seeing a single piece of curriculum.',
    approach:
      'Replaced the form ladder with four expressive visual domain cards accompanied by a friendly guide whose gaze subtly follows the cursor. Every selection delivers immediate momentum into ready-to-teach units.',
    outcome:
      'Activation lifted 5.4% globally and first-session lesson creation hit an all-time high across middle and high school classrooms.',
    beforeLabel: '4-step form wizard',
    afterLabel: 'Visual domain picker',
    beforePoints: [
      'Required 11 dropdown inputs before revealing any content',
      'High anxiety over picking irreversible account settings',
      'Cold utility aesthetic disconnected from classroom joy',
    ],
    afterPoints: [
      'One playful question backed by custom domain iconography',
      'Explicit reassurance that other tracks remain one click away',
      'Cursor-reactive mascot adds quiet warmth without distraction',
    ],
    highlights: [
      'Tactile hover cards with bespoke geometric subject symbols',
      'Interactive mascot eye-tracking built with damped spring limits',
      'Instant handoff into curated unit packs per selected strand',
    ],
  },
  {
    id: 'cadence-critique',
    company: 'Cadence',
    year: '2024',
    role: 'Founding Designer',
    timeline: '12 weeks',
    discipline: 'Brand',
    title: 'Async critique studio for product teams',
    summary:
      'Audio-anchored design reviews pairing expressive motion identity with calm timeline markers and zero meeting overload.',
    palette: 'sand',
    frameBg: '#EFE3D4',
    mockupType: 'cadence',
    metrics: [
      { label: 'Review turnaround', value: '-52%' },
      { label: 'Designer retention', value: '94%' },
      { label: 'Avg feedback length', value: '1m 40s' },
    ],
    problem:
      'Distributed design teams lost hours coordinating timezone-heavy live critiques while written comment threads stripped away tone, nuance, and visual pacing.',
    approach:
      'Crafted a serene studio identity and synchronized voice-pin timeline. Moving the cursor across the waveform smoothly reveals pinned frame annotations so reviewers hear intent exactly as intended.',
    outcome:
      'Adopted by over 60 independent product studios as their daily critique ritual, dramatically shortening feedback cycles.',
    beforeLabel: 'Scattered comments',
    afterLabel: 'Synchronized voice pins',
    beforePoints: [
      'Long text threads missing vocal warmth and nuance',
      'Hard to tell which state or frame a comment referenced',
      'Meetings routinely slipped across continents',
    ],
    afterPoints: [
      'Voice markers pin directly to exact spatial coordinates',
      'Scrubbing the waveform highlights matching design callouts',
      'Editorial brand system brings calm focus to critique time',
    ],
    highlights: [
      'Bespoke visual identity spanning typography, web, and motion',
      'Smooth spring playhead scrubbing with live comment focus',
      'Keyboard shortcuts tuned for rapid studio playback',
    ],
  },
];

export const ESSAYS: EssayItem[] = [
  {
    id: 'android-lock-screen-experience',
    title: 'Rethinking the Android Lock Screen Experience',
    date: 'November 2026',
    readTime: '3 min read',
    topic: 'UI Exploration',
    excerpt:
      'The Android lock screen often struggles to balance notification accessibility, essential controls and wallpaper visibility, creating a visually crowded experience.',
    palette: 'sage',
    paragraphs: [],
    showcaseImages: {
      before: '/assets/aistudio/lock_screen_opt.jpg',
      after: '/assets/aistudio/afterscreen_opt.jpg',
    },
    sections: [
      {
        heading: 'Problem Statement',
        paragraphs: [
          'The Android lock screen often struggles to balance notification accessibility, essential controls and wallpaper visibility, creating a visually crowded experience.',
        ],
      },
      {
        heading: 'Proposed Solution',
        paragraphs: [
          'A cleaner lock-screen experience with improved visual hierarchy, translucent elements, better space utilization and compact notifications that expand on interaction.',
        ],
      },
      {
        heading: 'What, Why & Impact?',
        paragraphs: [
          "While exploring Nothing OS's minimalist design language, I noticed how notifications, media controls and other elements compete for attention. I experimented with a redesigned layout, introducing translucent controls, better positioning of interface elements, an improved media player and compact notifications that expand when tapped.",
          'The goal was to create a cleaner, more wallpaper-focused experience without compromising functionality. The proposed changes aim to reduce visual clutter, improve information accessibility and make better use of screen space.',
          "This exploration taught me that good design isn't just about making things look beautiful; it's about identifying everyday friction and finding thoughtful ways to improve user experiences. The next step is to validate these ideas through usability testing.",
        ],
      },
    ],
  },
  {
    id: 'interchangeable-laptop-batteries',
    title: 'Interchangeable Laptop Batteries',
    date: 'December 2026',
    readTime: '3 min read',
    topic: 'Hardware Concept',
    excerpt:
      'Laptop batteries are often model-specific, making replacements expensive, difficult to source and limiting repairability, even when the laptop itself is still functional.',
    palette: 'peach',
    paragraphs: [],
    showcaseVideo: '/assets/aistudio/openpack_v2_web.mp4',
    sections: [
      {
        heading: 'Problem Statement',
        paragraphs: [
          'Laptop batteries are often model-specific, making replacements expensive, difficult to source and limiting repairability, even when the laptop itself is still functional.',
        ],
      },
      {
        heading: 'Proposed Solution',
        paragraphs: [
          'Introduce an open, interchangeable battery system that allows compatible laptops from different manufacturers to share standardized battery packs.',
          'Develop a removable battery cartridge with secure connections, built-in safety mechanisms and USB-C charging, with wireless charging explored as a separate feature.',
        ],
      },
      {
        heading: 'What, Why & Impact?',
        paragraphs: [
          'OpenPack explores the possibility of making laptop batteries interchangeable across different manufacturers. The concept proposes a removable battery cartridge that fits into a dedicated laptop bay, with secure locking, compatible electrical connections and battery health monitoring. It also explores USB-C recharging and a separate wireless laptop top-up concept.',
          'The goal is to reduce dependency on model-specific replacement batteries, make repairs easier and extend laptop lifespans. Before introducing any standard, the concept proposes a feasibility pilot involving two independent laptop manufacturers, supported by safety testing, compatibility checks and real-world usability evaluations.',
          'The intended impact is better repairability, improved replacement availability, reduced electronic waste and greater flexibility for laptop owners. These benefits remain hypotheses until validated through engineering and independent testing.',
        ],
      },
    ],
  },
];

export const CAREER_TIMELINE: CareerEntry[] = [
  {
    company: 'Lumina',
    role: 'Staff Product Designer',
    period: '2025 — Present',
    focus: 'Leading consumer product experience, brand craft, and motion systems across web and mobile.',
  },
  {
    company: 'Fieldnote',
    role: 'Senior Product Designer',
    period: '2022 — 2025',
    focus: 'Owned interactive presentation tools, onboarding activation, and design systems serving educators worldwide.',
  },
  {
    company: 'Studio Koma',
    role: 'Product Designer',
    period: '2020 — 2022',
    focus: 'Partnered with early-stage founders to ship flagship interfaces, visual identities, and interactive websites.',
  },
];
