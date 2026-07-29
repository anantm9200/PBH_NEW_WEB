import { defineField, defineType } from 'sanity'

const DEFAULT_STORY_CHAPTERS = [
  {
    _key: 'seed',
    _type: 'object',
    title: 'The Seed',
    description: 'Every brand begins as a single idea, planted deep.',
  },
  {
    _key: 'soil',
    _type: 'object',
    title: 'The Soil',
    description: 'Nurtured by heritage, grounded in meaning.',
  },
  {
    _key: 'first-light',
    _type: 'object',
    title: 'First Light',
    description: 'A visual language breaks through the surface.',
  },
  {
    _key: 'taking-root',
    _type: 'object',
    title: 'Taking Root',
    description: 'Identity spreads, steady and deliberate.',
  },
  {
    _key: 'bloom',
    _type: 'object',
    title: 'The Bloom',
    description: 'Form and feeling flourish into one.',
  },
  {
    _key: 'harvest',
    _type: 'object',
    title: 'The Harvest',
    description: 'A story ready to be shared with the world.',
  },
  {
    _key: 'full-circle',
    _type: 'object',
    title: 'Full Circle',
    description: 'Rooted in the past, reaching for tomorrow.',
  },
]

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  initialValue: {
    defaultStoryChapters: DEFAULT_STORY_CHAPTERS,
    journalPage: {
      header: 'The Journal.',
      subtext: 'Essays, frameworks, and perspectives on building brands that matter.',
      tabs: ['All Perspectives', 'Frameworks', 'Culture', 'Design Systems'],
      emptyState: 'No articles found in this category.',
      newsletter: {
        title: 'Get insights in your inbox.',
        subtext: 'Join innovators receiving our monthly digest on brand strategy, SciArt philosophy, and design thinking.',
        placeholder: 'Email Address',
        buttonText: 'Subscribe',
      },
      articlePage: {
        backToLabel: 'Back to Journal',
        byLabel: 'By',
        moreFromLabel: 'More from the Journal',
      }
    },
  },
  groups: [
    { name: 'home', title: 'Home Page' },
    { name: 'about', title: 'About Us Page' },
    { name: 'story', title: 'Our Story Page' },
    { name: 'team', title: 'Team Page' },
    { name: 'method', title: 'Method Page' },
    { name: 'services', title: 'Services Page' },
    { name: 'journal', title: 'Journal Page' },
    { name: 'work', title: 'Work Page' },
    { name: 'footer', title: 'Footer & Contact' },
    { name: 'caseStudies', title: 'Case Studies UI' },
    { name: 'assessment', title: 'Assessment UI' },
    { name: 'forms', title: 'Forms & Modals' },
    { name: 'navigation', title: 'Navigation & Misc' },
    { name: 'clients', title: 'Client Logos' },
    { name: 'copy', title: 'Global UI Copy' },
  ],
  fields: [
    // ── HOME PAGE ──
    defineField({ name: 'homeHeroTitle', title: 'Hero Title', type: 'string', group: 'home' }),
    defineField({ name: 'homeHeroSubtitle', title: 'Hero Subtitle', type: 'text', group: 'home' }),
    defineField({ name: 'homeExploreButton', title: 'Explore Button', type: 'string', group: 'home' }),
    defineField({ name: 'marqueeText', title: 'Marquee Text', type: 'string', group: 'home' }),
    defineField({ name: 'assessmentButton', title: 'Assessment Button', type: 'string', group: 'home' }),
    defineField({ name: 'homeSection3Subtitle', title: 'Section 3 Subtitle (Old vs New Way)', type: 'text', group: 'home' }),
    defineField({
      name: 'homePage',
      title: 'Home Page — Section Copy & Labels',
      type: 'object',
      group: 'home',
      description: 'All remaining editable text on the home page. Leave a field blank to use the built-in default.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'heroEyebrow', title: 'Hero — Eyebrow Badge', type: 'string' }),
        defineField({ name: 'problemTitle', title: 'Problem Section — Title', type: 'string' }),
        defineField({ name: 'problemTitleItalic', title: 'Problem Section — Title (italic part)', type: 'string' }),
        defineField({ name: 'problemBody', title: 'Problem Section — Body', type: 'text' }),
        defineField({ name: 'modelTitle', title: 'New Model Section — Title', type: 'string' }),
        defineField({ name: 'modelTitleItalic', title: 'New Model Section — Title (italic part)', type: 'string' }),
        defineField({ name: 'oldWayLabel', title: 'Old Way — Label', type: 'string' }),
        defineField({ name: 'pbhWayLabel', title: 'PBH Way — Label', type: 'string' }),
        defineField({ name: 'exploreRouteLabel', title: 'Service Card — Button Label', type: 'string' }),
        defineField({ name: 'howItWorksTitle', title: 'How It Works — Title', type: 'string' }),
        defineField({ name: 'howItWorksTitleItalic', title: 'How It Works — Title (italic part)', type: 'string' }),
        defineField({ name: 'selectedWorkTitle', title: 'Selected Work — Title', type: 'string' }),
        defineField({ name: 'selectedWorkTitleItalic', title: 'Selected Work — Title (italic part)', type: 'string' }),
        defineField({ name: 'selectedWorkCta', title: 'Selected Work — Link Label', type: 'string' }),
        defineField({ name: 'journalTitle', title: 'Journal Section — Title', type: 'string' }),
        defineField({ name: 'journalTitleItalic', title: 'Journal Section — Title (italic part)', type: 'string' }),
        defineField({ name: 'journalCta', title: 'Journal Section — Link Label', type: 'string' }),
        defineField({ name: 'finalCtaEyebrow', title: 'Final CTA — Eyebrow', type: 'string' }),
        defineField({ name: 'finalCtaTitle', title: 'Final CTA — Title', type: 'string' }),
        defineField({ name: 'finalCtaTitleItalic', title: 'Final CTA — Title (italic part)', type: 'string' }),
        defineField({ name: 'finalCtaButton', title: 'Final CTA — Button', type: 'string' }),
      ],
    }),
    defineField({ name: 'backToHomeLabel', title: 'Back-to-Home Button Label (all pages)', type: 'string', group: 'footer' }),
    // ── ABOUT US PAGE ──
    defineField({
      name: 'aboutPage',
      title: 'About Us Page Content',
      type: 'object',
      group: 'about',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'text' }),
        defineField({ name: 'visionLabel', title: 'Vision Label', type: 'string' }),
        defineField({ name: 'visionText', title: 'Vision Text', type: 'text' }),
        defineField({ name: 'missionLabel', title: 'Mission Label', type: 'string' }),
        defineField({ name: 'missionText', title: 'Mission Text', type: 'text' }),
        defineField({ name: 'purposeLabel', title: 'Purpose Label', type: 'string' }),
        defineField({ name: 'purposeText', title: 'Purpose Text', type: 'text' }),
        defineField({ name: 'philosophyLabel', title: 'Philosophy Label', type: 'string' }),
        defineField({ name: 'philosophyTitle', title: 'Philosophy Title', type: 'string' }),
        defineField({ name: 'philosophyText', title: 'Philosophy Text', type: 'text' }),
        defineField({ name: 'globalTitle', title: 'Global Section Title', type: 'text' }),
        defineField({ name: 'globalText', title: 'Global Section Text', type: 'text' }),
        defineField({ name: 'ctaButton', title: 'CTA Button Text', type: 'string' }),
      ],
    }),

    // ── OUR STORY PAGE ──
    defineField({
      name: 'storyPage',
      title: 'Our Story Page Content',
      type: 'object',
      group: 'story',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'string' }),
        defineField({ name: 'sparkPara1', title: 'Spark Paragraph 1 (lead)', type: 'text' }),
        defineField({ name: 'sparkPara2', title: 'Spark Paragraph 2', type: 'text' }),
        defineField({ name: 'sparkPara3', title: 'Spark Paragraph 3', type: 'text' }),
        defineField({ name: 'sparkPara4', title: 'Spark Paragraph 4', type: 'text' }),
        defineField({ name: 'nameSectionTitle', title: 'Name Section Title', type: 'string' }),
        defineField({
          name: 'nameSectionMedia',
          title: 'Name Section Media Carousel',
          type: 'array',
          description: 'IMPORTANT: The dimension of the box on the website is 460x345 pixels (4:3 aspect ratio). Please add the video/gif/image according to these dimensions to prevent cropping or distortion.',
          of: [
            {
              type: 'object',
              fields: [
                defineField({
                  name: 'mediaType',
                  title: 'Media Type',
                  type: 'string',
                  options: {
                    list: [
                      { title: 'Image / GIF', value: 'image' },
                      { title: 'Video', value: 'video' },
                    ],
                    layout: 'radio',
                  },
                }),
                defineField({
                  name: 'image',
                  title: 'Image or GIF',
                  type: 'image',
                  description: 'Recommended dimensions: 800x800px (or similar 1:1 ratio) for the story grid mosaic.',
                  options: { hotspot: true },
                  hidden: ({ parent }) => parent?.mediaType === 'video',
                }),
                defineField({
                  name: 'video',
                  title: 'Video File',
                  type: 'file',
                  options: { accept: 'video/*' },
                  hidden: ({ parent }) => parent?.mediaType !== 'video',
                }),
                defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
              ],
              preview: {
                select: {
                  title: 'alt',
                  media: 'image',
                  mediaType: 'mediaType'
                },
                prepare({ title, media, mediaType }) {
                  return {
                    title: title || (mediaType === 'video' ? 'Video Media' : 'Image Media'),
                    media: media
                  }
                }
              }
            }
          ]
        }),
        defineField({ name: 'purpleLabel', title: 'Purple Label (Bold Text)', type: 'string' }),
        defineField({ name: 'purpleDesc', title: 'Purple Description', type: 'text' }),
        defineField({ name: 'blueLabel', title: 'Blue Label (Bold Text)', type: 'string' }),
        defineField({ name: 'blueDesc', title: 'Blue Description', type: 'text' }),
        defineField({ name: 'houseLabel', title: 'House Label (Bold Text)', type: 'string' }),
        defineField({ name: 'houseDesc', title: 'House Description', type: 'text' }),
        defineField({ name: 'ecosystemHighlightsTitle', title: 'Ecosystem Highlights Title', type: 'string' }),
        defineField({
          name: 'ecosystemHighlights',
          title: 'Ecosystem Highlights Carousel (Images/Videos)',
          description: 'Add images or videos that will loop in the 3D ribbon carousel under the Our Story section.',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'desc', title: 'Description', type: 'text' }),
                defineField({
                  name: 'image',
                  title: 'Image / Cover',
                  type: 'image',
                  description: 'Recommended dimensions: 1200x800px (or similar 3:2 ratio) for the ecosystem carousel.',
                  options: { hotspot: true }
                })
              ],
              preview: {
                select: {
                  title: 'title',
                  media: 'image'
                }
              }
            }
          ]
        }),
        defineField({
          name: 'timeline',
          title: 'Our Journey Timeline',
          description: 'The milestones displayed in the Our Journey section.',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'year', title: 'Year / Label', type: 'string' }),
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'description', title: 'Description', type: 'text' })
              ],
              preview: {
                select: {
                  title: 'title',
                  subtitle: 'year'
                }
              }
            }
          ]
        }),
        defineField({ name: 'lookingAheadTitle', title: 'Looking Ahead Title', type: 'string' }),
        defineField({ name: 'lookingAheadText', title: 'Looking Ahead Text', type: 'text' }),
        defineField({ name: 'ctaButton', title: 'CTA Button Text', type: 'string' }),
      ],
    }),

    // ── TEAM PAGE ──
    defineField({
      name: 'teamPage',
      title: 'Team Page Content',
      type: 'object',
      group: 'team',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'string' }),
        defineField({ name: 'leadershipLabel', title: 'Leadership Section Title', type: 'string' }),
        defineField({ name: 'leadershipAboutTitle', title: 'Leadership Text Box Title', type: 'string' }),
        defineField({ name: 'leadershipDescription', title: 'Leadership Section Description', type: 'text' }),
        defineField({ name: 'coreHouseLabel', title: 'Core House Section Title', type: 'string' }),
        defineField({ name: 'cultureTitle', title: 'Culture Section Title', type: 'string' }),
        defineField({
          name: 'cultureItems',
          title: 'Culture Items',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'description', title: 'Description', type: 'text' }),
              ],
            },
          ],
        }),
        defineField({ name: 'joinTitle', title: 'Join CTA Title', type: 'string' }),
        defineField({ name: 'joinSubtext', title: 'Join CTA Subtext', type: 'string' }),
        defineField({ name: 'joinButton', title: 'Join Button Text', type: 'string' }),
      ],
    }),

    // ── METHOD PAGE ──
    defineField({
      name: 'methodPage',
      title: 'Method Page Content',
      type: 'object',
      group: 'method',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'text' }),
        defineField({
          name: 'traditionalModel',
          title: 'Traditional Model Bullet Points',
          type: 'array',
          of: [{ type: 'string' }],
        }),
        defineField({
          name: 'pbhMethod',
          title: 'PBH Method Bullet Points',
          type: 'array',
          of: [{ type: 'string' }],
        }),
        defineField({ name: 'appliedSciArtTitle', title: 'Applied SciArt Title', type: 'string' }),
        defineField({ name: 'appliedSciArtText', title: 'Applied SciArt Text', type: 'text' }),
        defineField({
          name: 'timelinePhases',
          title: 'Timeline Phases',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'phase', title: 'Phase', type: 'string' }),
                defineField({ name: 'focus', title: 'Focus', type: 'string' }),
              ],
            },
          ],
        }),
        defineField({ name: 'finalCTA', title: 'Final CTA Text', type: 'string' }),
        defineField({ name: 'ctaButton', title: 'CTA Button Text', type: 'string' }),
      ],
    }),

    // ── SERVICES PAGE ──
    defineField({ name: 'servicesHeader', title: 'Services Header', type: 'text', group: 'services' }),
    defineField({ name: 'servicesSubtext', title: 'Services Subtext', type: 'text', group: 'services' }),
    defineField({ name: 'servicesExploreButton', title: 'Services Explore Button', type: 'string', group: 'services' }),
    defineField({
      name: 'serviceFaqs',
      title: 'Service FAQs',
      type: 'array',
      group: 'services',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'question', title: 'Question', type: 'string' }),
            defineField({ name: 'answer', title: 'Answer', type: 'text' }),
          ],
        },
      ],
    }),

    // ── JOURNAL PAGE ──
    defineField({
      name: 'journalPage',
      title: 'Journal Page Content',
      type: 'object',
      group: 'journal',
      description: 'Manage the layout and copy of the Journal page exactly as it appears on the website.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'header', title: 'Page Header', type: 'string' }),
        defineField({ name: 'subtext', title: 'Page Subtext', type: 'text' }),
        defineField({ 
          name: 'featuredArticles', 
          title: 'Featured Articles', 
          type: 'array', 
          description: 'Select the articles you want to feature at the top of the Journal page. If left blank, the most recent article is featured.',
          of: [{ type: 'reference', to: [{ type: 'journalArticle' }] }] 
        }),
        defineField({
          name: 'tabs',
          title: 'Filter Tabs',
          type: 'array',
          description: 'Categories/tags to filter articles by (e.g., "All Perspectives", "Frameworks").',
          of: [{ type: 'string' }]
        }),
        defineField({ name: 'emptyState', title: 'Empty State Text', type: 'string', description: 'Text shown when no articles match a selected tab.' }),
        
        defineField({
          name: 'newsletter',
          title: 'Newsletter Section',
          type: 'object',
          options: { collapsible: true, collapsed: false },
          fields: [
            defineField({ name: 'title', title: 'Newsletter Title', type: 'string' }),
            defineField({ name: 'subtext', title: 'Newsletter Subtext', type: 'text' }),
            defineField({ name: 'placeholder', title: 'Email Placeholder', type: 'string' }),
            defineField({ name: 'buttonText', title: 'Subscribe Button', type: 'string' }),
          ]
        }),

        defineField({
          name: 'articlePage',
          title: 'Article Detail Page Settings',
          type: 'object',
          options: { collapsible: true, collapsed: false },
          fields: [
            defineField({ name: 'backToLabel', title: 'Back Button Label', type: 'string', description: 'e.g. "Back to Journal"' }),
            defineField({ name: 'byLabel', title: 'Author Prefix Label', type: 'string', description: 'e.g. "By"' }),
            defineField({ name: 'moreFromLabel', title: 'More Articles Header', type: 'string', description: 'e.g. "More from the Journal"' }),
          ]
        })
      ]
    }),


    // ── WORK PAGE ──
    defineField({ name: 'workPageHeader', title: 'Work Page Header', type: 'string', group: 'work' }),
    defineField({ name: 'workPageSubtext', title: 'Work Page Subtext', type: 'text', group: 'work' }),
    defineField({ name: 'allProjectsButton', title: 'All Projects Button', type: 'string', group: 'work' }),

    // ── FOOTER & CONTACT ──
    defineField({ name: 'footerTagline', title: 'Footer Tagline', type: 'text', group: 'footer' }),
    defineField({ name: 'footerCopyright', title: 'Footer Copyright', type: 'string', group: 'footer' }),
    defineField({ name: 'footerCTA', title: 'Footer CTA', type: 'string', group: 'footer' }),
    defineField({ name: 'contactEmail', title: 'Contact Email', type: 'string', group: 'footer' }),
    defineField({ name: 'contactPhone', title: 'Contact Phone', type: 'string', group: 'footer' }),
    defineField({ name: 'contactAddress', title: 'Contact Address (Legacy)', type: 'string', group: 'footer' }),
    defineField({ name: 'localAddress', title: 'Local Address', type: 'text', group: 'footer' }),
    defineField({ name: 'registeredAddress', title: 'Registered Address', type: 'text', group: 'footer' }),

    // ── GLOBAL UI COPY ──
    defineField({
      name: 'uiCopy',
      title: 'Global UI Copy',
      type: 'array',
      group: 'copy',
      description:
        'Editable source for visible website fallback copy, buttons, labels, placeholders, and helper text. Edit "Website Text"; keep "Original Text" unchanged so the site knows what to replace.',
      of: [
        {
          type: 'object',
          name: 'uiCopyEntry',
          title: 'UI Copy Entry',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'Human-friendly label used only inside Sanity.',
            }),
            defineField({
              name: 'source',
              title: 'Original Text',
              type: 'text',
              rows: 2,
              description: 'The exact original website text. Do not edit this unless you are adding a new custom entry.',
            }),
            defineField({
              name: 'value',
              title: 'Website Text',
              type: 'text',
              rows: 3,
              description: 'Edit this field to change the text shown on the website.',
            }),
            defineField({
              name: 'location',
              title: 'Source Location',
              type: 'string',
              readOnly: true,
            }),
            defineField({
              name: 'key',
              title: 'System Key',
              type: 'string',
              readOnly: true,
            }),
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'value',
            },
          },
        },
      ],
    }),

    // ── CASE STUDIES UI ──
    defineField({ name: 'csBackToWork', title: 'Back to Work Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csSeeMoreWork', title: 'See More Work Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csAllProjects', title: 'All Projects Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csScrollStory', title: 'Scroll Story Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csTheApproach', title: 'The Approach Text', type: 'string', group: 'caseStudies' }),
    
    // Global Fallbacks for Storytelling Chapters
    defineField({ 
      name: 'defaultStoryChapters', 
      title: 'Default Story Chapters (The Seed, The Soil, etc.)', 
      type: 'array', 
      group: 'caseStudies',
      description: 'These will be used automatically as the story text if a case study does not define its own custom story chapters.',
      initialValue: DEFAULT_STORY_CHAPTERS,
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'chapterLabel', title: 'Chapter Label (e.g. "Phase 1", Optional)', type: 'string' }),
          defineField({ name: 'title', title: 'Title (e.g. "The Seed")', type: 'string' }),
          defineField({ name: 'description', title: 'Description', type: 'text' }),
        ]
      }]
    }),
    
    // Global Fallbacks for Case Study Text
    defineField({ name: 'csCarouselFallbackTitle', title: 'Carousel Fallback Title (e.g. "The Unfolding Story")', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csCarouselFallbackSubtitle', title: 'Carousel Fallback Subtitle (e.g. "Scroll or drag to explore")', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csOurRole', title: '"Our Role" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csTheProcess', title: '"The Process" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csResults', title: '"Results" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csAboutTheBrand', title: '"About the Brand" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csTheProblem', title: '"The Problem" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csCreativeSolution', title: '"Creative Solution" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csEcosystemHighlights', title: '"Ecosystem Highlights" Label', type: 'string', group: 'caseStudies' }),

    // ── ASSESSMENT UI ──
    defineField({
      name: 'assessmentPage',
      title: 'Assessment Page Text',
      type: 'object',
      group: 'assessment',
      fields: [
        defineField({ name: 'phase1Label', title: 'Phase 1 Label', type: 'string' }),
        defineField({ name: 'welcomeTitle', title: 'Welcome Title', type: 'string' }),
        defineField({ name: 'welcomeText', title: 'Welcome Text', type: 'text' }),
        defineField({ name: 'companyInputLabel', title: 'Company Input Label', type: 'string' }),
        defineField({ name: 'industryInputLabel', title: 'Industry Input Label', type: 'string' }),
        defineField({ name: 'startBtn', title: 'Start Button', type: 'string' }),
        defineField({ name: 'multiSelectHint', title: 'Multi Select Hint', type: 'string' }),
        defineField({ name: 'singleSelectHint', title: 'Single Select Hint', type: 'string' }),
        defineField({ name: 'continueBtn', title: 'Continue Button', type: 'string' }),
        defineField({ name: 'selectAllBtn', title: 'Select All Button', type: 'string' }),
        defineField({ name: 'diagPhaseLabel', title: 'Diagnosis Phase Label', type: 'string' }),
        defineField({ name: 'diagTitle', title: 'Diagnosis Title', type: 'string' }),
        defineField({ name: 'diagPrefixText', title: 'Diagnosis Prefix Text', type: 'text' }),
        defineField({ name: 'readMoreBtn', title: 'Read More Button', type: 'string' }),
        defineField({ name: 'selectDeliverablesBtn', title: 'Select Deliverables Button', type: 'string' }),
        defineField({ name: 'detailsPhaseLabel', title: 'Details Phase Label', type: 'string' }),
        defineField({ name: 'buildScopeTitle', title: 'Build Scope Title', type: 'string' }),
        defineField({ name: 'buildScopeText', title: 'Build Scope Text', type: 'text' }),
        defineField({ name: 'nextProjectContextBtn', title: 'Next: Project Context Button', type: 'string' }),
        defineField({ name: 'execPhaseLabel', title: 'Execution Phase Label', type: 'string' }),
        defineField({ name: 'projectContextTitle', title: 'Project Context Title', type: 'string' }),
        defineField({ name: 'commencementLabel', title: 'Commencement Date Label', type: 'string' }),
        defineField({ name: 'finalizeBlueprintBtn', title: 'Finalize Blueprint Button', type: 'string' }),
        defineField({ name: 'finalStepLabel', title: 'Final Step Label', type: 'string' }),
        defineField({ name: 'leadTitle', title: 'Lead Title', type: 'string' }),
        defineField({ name: 'leadText', title: 'Lead Text', type: 'text' }),
        defineField({ name: 'generateReportBtn', title: 'Generate Report Button', type: 'string' }),
        defineField({ name: 'processingText', title: 'Processing Text', type: 'string' }),
        defineField({ name: 'scopeSnapshotLabel', title: 'Scope Snapshot Label', type: 'string' }),
      ],
    }),

    // ── FORMS & MODALS ──
    defineField({
      name: 'forms',
      title: 'Forms & Modals',
      type: 'object',
      group: 'forms',
      fields: [
        defineField({ name: 'careersModalTitle', title: 'Careers Modal Title', type: 'string' }),
        defineField({ name: 'careersModalText', title: 'Careers Modal Text', type: 'text' }),
        defineField({ name: 'namePlaceholder', title: 'Name Placeholder', type: 'string' }),
        defineField({ name: 'phonePlaceholder', title: 'Phone Placeholder', type: 'string' }),
        defineField({ name: 'emailPlaceholder', title: 'Email Placeholder', type: 'string' }),
        defineField({ name: 'linkedinPlaceholder', title: 'LinkedIn Placeholder', type: 'string' }),
        defineField({ name: 'summaryPlaceholder', title: 'Summary Placeholder', type: 'text' }),
        defineField({ name: 'sendProfileBtn', title: 'Send Profile Button', type: 'string' }),
        defineField({ name: 'sendingText', title: 'Sending Text', type: 'string' }),
        defineField({ name: 'contactFormTitle', title: 'Contact Form Title', type: 'string' }),
        defineField({ name: 'contactFormTitleItalic', title: 'Contact Form Title (Italic Part)', type: 'string' }),
        defineField({ name: 'contactFormText', title: 'Contact Form Subtitle', type: 'text' }),
        defineField({ name: 'directContactTitle', title: 'Direct Contact Card Title', type: 'string' }),
        defineField({ name: 'directContactText', title: 'Direct Contact Card Text', type: 'text' }),
        defineField({ name: 'directContactSectionTitle', title: 'Direct Contact Section Title', type: 'string' }),
        defineField({ name: 'scopeTitle', title: 'Scope Card Title', type: 'string' }),
        defineField({ name: 'scopeText', title: 'Scope Card Text', type: 'text' }),
        defineField({ name: 'messagePlaceholder', title: 'Message Placeholder', type: 'string' }),
        defineField({ name: 'successMessage', title: 'Success Message', type: 'string' }),
        defineField({ name: 'errorMessage', title: 'Error Message', type: 'string' }),
        defineField({ name: 'submitButtonText', title: 'Submit Button Text', type: 'string' }),
        defineField({ name: 'contactSubmitBtn', title: 'Contact Submit Button (Legacy)', type: 'string' }),
      ],
    }),

    // ── NAVIGATION & MISC ──
    defineField({
      name: 'navigation',
      title: 'Navigation & Misc',
      type: 'object',
      group: 'navigation',
      fields: [
        defineField({ name: 'navHome', title: 'Home Label', type: 'string' }),
        defineField({ name: 'navAbout', title: 'About Label', type: 'string' }),
        defineField({ name: 'navServices', title: 'Services Label', type: 'string' }),
        defineField({ name: 'navWork', title: 'Work Label', type: 'string' }),
        defineField({ name: 'navJournal', title: 'Journal Label', type: 'string' }),
        defineField({ name: 'navContact', title: 'Contact Label', type: 'string' }),
        defineField({ name: 'navCtaDesktop', title: 'Desktop CTA Label', type: 'string' }),
        defineField({ name: 'navCtaMobile', title: 'Mobile CTA Label', type: 'string' }),
        defineField({ name: 'error404Title', title: '404 Title', type: 'string' }),
        defineField({ name: 'error404Text', title: '404 Text', type: 'text' }),
        defineField({ name: 'error404Btn', title: '404 Button', type: 'string' }),
        defineField({ name: 'footerStudioLabel', title: 'Footer Studio Label', type: 'string' }),
        defineField({ name: 'footerServicesLabel', title: 'Footer Services Label', type: 'string' }),
        defineField({ name: 'footerConnectLabel', title: 'Footer Connect Label', type: 'string' }),
        defineField({ name: 'footerPrivacyPolicy', title: 'Footer Privacy Policy Label', type: 'string' }),
        defineField({ name: 'footerTerms', title: 'Footer Terms Label', type: 'string' }),
      ],
    }),

    // ── CLIENT LOGOS ──
    defineField({
      name: 'clientLogos',
      title: 'Client Logos',
      type: 'array',
      group: 'clients',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'name', title: 'Client Name', type: 'string' }),
            defineField({ name: 'image', title: 'Logo Image', type: 'image', description: 'Recommended dimensions: 600x400px (or similar ratio) with a transparent background (PNG or SVG).' }),
            defineField({ name: 'invert', title: 'Invert Logo Color', type: 'boolean', description: 'Check this if the logo is black and needs to be inverted to white.' }),
            defineField({ name: 'centerCrop', title: 'Center Crop', type: 'boolean', description: 'Center crop the logo.' }),
          ],
        },
      ],
    }),

    // ── PRESERVED EXISTING FIELDS ──
    defineField({ name: 'coreValuesHeader', title: 'Core Values Header', type: 'string', group: 'about' }),
    defineField({ name: 'frameworkHeader', title: 'Framework Header', type: 'string', group: 'method' }),
    defineField({ name: 'timelineHeader', title: 'Timeline Header', type: 'string', group: 'method' }),
    defineField({ name: 'ourJourneyHeader', title: 'Our Journey Header', type: 'string', group: 'story' }),
    defineField({ name: 'teamPageHeader', title: 'Team Page Header (legacy)', type: 'string', group: 'team' }),
    defineField({ name: 'teamPageSubtext', title: 'Team Page Subtext (legacy)', type: 'string', group: 'team' }),
    defineField({ name: 'methodPageHeader', title: 'Method Page Header (legacy)', type: 'string', group: 'method' }),
    defineField({ name: 'methodPageSubtext', title: 'Method Page Subtext (legacy)', type: 'string', group: 'method' }),
  ],
})
