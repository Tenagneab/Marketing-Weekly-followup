import { Direction, WeeklyPlan } from '../types';

export const INITIAL_DIRECTIONS: Direction[] = [
  {
    id: 'dir_1',
    title: 'Brand Tone and Visual Standards - Q3',
    content: 'For all upcoming projects, we are adhering to a warmer, natural editorial color palette (Sand #EAE3D2, Terracotta #D06A4C, and Forest #2C513B). Avoid neon color combinations and ultra-high digital contrasts. Let the composition feel tactile and cinematic.',
    createdAt: '2026-06-18T10:00:00Z',
    division: 'branding',
    isImportant: true,
    supervisorName: 'Supervisor Alex'
  },
  {
    id: 'dir_2',
    title: 'Motion Animation Style Guidelines',
    content: 'All UI transitions, text reveal animations, and logo stingers should utilize natural elastic or expressive easing. Strictly avoid linear keyframes. Default to 24 frames or 48 frames at 60fps, utilizing standard sub-frame motion blur at 180 degrees where applicable.',
    createdAt: '2026-06-19T14:30:00Z',
    division: 'motion',
    isImportant: false,
    supervisorName: 'Supervisor Alex'
  },
  {
    id: 'dir_3',
    title: 'Post-Production Export & QC Protocol',
    content: 'CRITICAL: Before presenting any master drafts to clients, check audio levels (Loudness Integrated must hover around -14 LUFS, peak limit -1.0 dBTP). Export primary screeners as ProRes 422 HQ. For quick reviews, publish H.264 MP4s with a constant rate factor (CRF) of 20.',
    createdAt: '2026-06-20T09:15:00Z',
    division: 'video',
    isImportant: true,
    supervisorName: 'Supervisor Alex'
  },
  {
    id: 'dir_4',
    title: 'Joint Campaign Launch Instructions',
    content: 'We are unifying as a single marketing department for the Summer Solstice Collection campaign starting this week. Branding must supply graphic assets in raw Figma / AI formats by Tuesday. Motion team is compiling a 15-second intro segment. Video crew will capture live models on Thursday.',
    createdAt: '2026-06-21T08:00:00Z',
    division: 'marketing',
    isImportant: true,
    supervisorName: 'Supervisor Alex'
  }
];

export const INITIAL_WEEKLY_PLANS: WeeklyPlan[] = [
  {
    id: 'week_25',
    weekNumber: 25,
    year: 2026,
    title: 'Pre-production Alignments & Assets Prep',
    startDate: '2026-06-15',
    endDate: '2026-06-21',
    isCurrent: false,
    tasks: [
      {
        id: 't_25_1',
        title: 'Color Palette Drafting & Reference Boards',
        description: 'Establish draft lookbooks for the summer collection. Align with styling teams.',
        division: 'branding',
        status: 'completed',
        assignee: 'Marcus Johnson',
        deliverableUrl: 'https://figma.com/file/summer-colorways-draft',
        deliverableNote: 'Completed colors with active model combinations.',
        feedback: 'Fantastic work Marcus! The earthy terracotta is a beautiful core color.',
        updatedAt: '2026-06-17T16:00:00Z',
        dueDate: '2026-06-17'
      },
      {
        id: 't_25_2',
        title: 'Moodboard & Font Pairings',
        description: 'Approve primary font package for display typography and subtitle treatments.',
        division: 'branding',
        status: 'completed',
        assignee: 'Elena Rostova',
        deliverableUrl: 'https://brandfolder.com/summer-fonts',
        deliverableNote: 'Picked Playfair Display and Space Grotesk.',
        feedback: 'Approved. Space Grotesk adds brilliant modern balance.',
        updatedAt: '2026-06-18T11:20:00Z',
        dueDate: '2026-06-20'
      },
      {
        id: 't_25_3',
        title: 'Live Shooting Location Auditing',
        description: 'Scout locations for our upcoming outdoor photoshoot. Prepare permit drafts.',
        division: 'video',
        status: 'completed',
        assignee: 'David K.',
        deliverableUrl: 'Internal Document: Location Scouting PDF',
        deliverableNote: 'Audited Sunny Pines Park and Ocean Ridge. Chosen Sunny Pines.',
        feedback: 'Excellent location choice. Lighting will be optimal around 4pm golden hour.',
        updatedAt: '2026-06-19T17:45:00Z',
        dueDate: '2026-06-19'
      }
    ]
  },
  {
    id: 'week_26',
    weekNumber: 26,
    year: 2026,
    title: 'Active Asset Creation & Unification Campaign',
    startDate: '2026-06-22',
    endDate: '2026-06-28',
    isCurrent: true,
    tasks: [
      {
        id: 't_26_1',
        title: 'Summer Teaser Editing - Scene 1 & 2',
        description: 'Edit raw model footages into a fast-paced 15 seconds introduction clip. Render draft with camera lut.',
        division: 'video',
        status: 'review',
        assignee: 'Jin Woo',
        deliverableUrl: 'https://vimeo.com/9823489234/teaser-pass-1',
        deliverableNote: 'First rough assemble cut. The sound design is preliminary.',
        updatedAt: '2026-06-22T08:10:00Z',
        dueDate: '2026-06-24'
      },
      {
        id: 't_26_2',
        title: 'Standard Logo Lockups & Master Assets',
        description: 'Generate high-res horizontal and vertical logos in PNG, SVG, and clean EPS curves for downstream animation use.',
        division: 'branding',
        status: 'in_progress',
        assignee: 'Elena Rostova',
        updatedAt: '2026-06-22T06:00:00Z',
        dueDate: '2026-06-23'
      },
      {
        id: 't_26_3',
        title: 'Intro Transition Animation R&D',
        description: 'Render elastic pop transitions for logos. Expected draft length: 3 seconds, alpha kanal enabled.',
        division: 'motion',
        status: 'pending',
        assignee: 'Chloe Mercer',
        updatedAt: '2026-06-21T18:00:00Z',
        dueDate: '2026-06-25'
      },
      {
        id: 't_26_4',
        title: 'Pre-Roll Lower Thirds templates',
        description: 'Develop clean Motion Graphics Templates (.mogrt) for Adobe Premiere editors to customize names and scene titles easily.',
        division: 'motion',
        status: 'review',
        assignee: 'Chloe Mercer',
        deliverableUrl: 'Drive Link: /assets/mogrt/lower_third_v1.zip',
        deliverableNote: 'Includes parameters for fonts, font weight, background opacity, and color accents.',
        updatedAt: '2026-06-22T08:30:00Z',
        dueDate: '2026-06-25'
      },
      {
        id: 't_26_5',
        title: 'Joint Department Landing Page Graphics',
        description: 'Branding, Video, and Motion teams must compile background loops and cover illustrations to prepare for web presentation.',
        division: 'marketing',
        status: 'in_progress',
        assignee: 'Marketing Group',
        updatedAt: '2026-06-21T09:00:00Z',
        dueDate: '2026-06-28'
      }
    ]
  }
];
